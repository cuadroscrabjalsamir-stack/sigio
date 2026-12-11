package com.sedapal.sigio.negocio.servicio;

import com.sedapal.sigio.negocio.dto.*;
import com.sedapal.sigio.negocio.modelo.EstadoActa;
import com.sedapal.sigio.negocio.modelo.EstadoIncidencia;
import com.sedapal.sigio.negocio.modelo.EstadoOrden;
import com.sedapal.sigio.persistencia.entidad.*;
import com.sedapal.sigio.persistencia.repositorio.*;
import jakarta.persistence.EntityNotFoundException;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;
import java.util.List;
import java.util.Optional;

@Service
@RequiredArgsConstructor
public class OrdenTrabajoService {

    private final OrdenTrabajoRepository ordenRepository;
    private final IncidenciaRepository incidenciaRepository;
    private final CuadrillaRepository cuadrillaRepository;
    private final HistorialEstadoRepository historialRepository;
    private final ActaCierreRepository actaRepository;
    private final DetalleMaterialRepository detalleRepository;
    private final MaterialRepository materialRepository;
    private final UsuarioRepository usuarioRepository;
    private final NotificacionService notificacionService;

    @Transactional
    public OrdenTrabajoDTO asignarCuadrilla(AsignarCuadrillaRequest request, String username) {
        Incidencia incidencia = incidenciaRepository.findById(request.getIncidenciaId())
            .orElseThrow(() -> new EntityNotFoundException("Incidencia no encontrada"));
        Cuadrilla cuadrilla = cuadrillaRepository.findById(request.getCuadrillaId())
            .orElseThrow(() -> new EntityNotFoundException("Cuadrilla no encontrada"));

        if (!EstadoIncidencia.REGISTRADA.name().equals(incidencia.getEstado())
            && !EstadoIncidencia.ASIGNADA.name().equals(incidencia.getEstado())) {
            throw new IllegalStateException("La incidencia no esta en estado asignable");
        }

        OrdenTrabajo orden = ordenRepository.findByIncidenciaId(incidencia.getId()).orElse(null);

        if (orden == null) {
            orden = new OrdenTrabajo();
            orden.setNumeroOrden(generarNumeroOrden());
            orden.setIncidencia(incidencia);
            orden.setEstado(EstadoOrden.ASIGNADA.name());
            orden.setPorcentajeAvance(0);
            orden.setFechaCreacion(LocalDateTime.now());
        } else if (EstadoOrden.CERRADA.name().equals(orden.getEstado())) {
            throw new IllegalStateException("La orden de la incidencia ya fue cerrada");
        }
        orden.setCuadrilla(cuadrilla);
        orden = ordenRepository.save(orden);

        String estadoAnterior = incidencia.getEstado();
        incidencia.setEstado(EstadoIncidencia.ASIGNADA.name());
        incidenciaRepository.save(incidencia);

        registrarHistorial(incidencia, estadoAnterior,
            EstadoIncidencia.ASIGNADA.name(), "Asignacion a cuadrilla " + cuadrilla.getCodigo(),
            usuarioPorUsername(username));

        notificacionService.crearNotificacion(
            incidencia.getId(), "JEFE_CUADRILLA", String.valueOf(cuadrilla.getId()),
            null, "APP", "ASIGNACION",
            "Se le ha asignado la orden " + orden.getNumeroOrden() + " para la incidencia " + incidencia.getCodigoTicket());

        return toDTO(orden);
    }

    @Transactional(readOnly = true)
    public Page<OrdenTrabajoDTO> listar(String estado, Pageable pageable) {
        if (estado != null && !estado.isBlank()) {
            return ordenRepository.findByEstado(estado, pageable).map(this::toDTO);
        }
        return ordenRepository.findAll(pageable).map(this::toDTO);
    }

    @Transactional(readOnly = true)
    public OrdenTrabajoDTO obtenerPorId(Long id) {
        OrdenTrabajo orden = ordenRepository.findById(id)
            .orElseThrow(() -> new EntityNotFoundException("Orden de trabajo no encontrada"));
        return toDTO(orden);
    }

    @Transactional
    public OrdenTrabajoDTO registrarAvance(Long ordenId, RegistroAvanceRequest request, String username) {
        OrdenTrabajo orden = ordenRepository.findById(ordenId)
            .orElseThrow(() -> new EntityNotFoundException("Orden de trabajo no encontrada"));

        if (!EstadoOrden.ASIGNADA.name().equals(orden.getEstado())
            && !EstadoOrden.EN_EJECUCION.name().equals(orden.getEstado())) {
            throw new IllegalStateException("La orden no esta en ejecucion");
        }

        orden.setPorcentajeAvance(request.getPorcentajeAvance());
        if (orden.getPorcentajeAvance() >= 100) {
            // El trabajo de campo termino; la orden queda lista para el acta de cierre.
            orden.setEstado(EstadoOrden.EN_EJECUCION.name());
        } else {
            orden.setEstado(EstadoOrden.EN_EJECUCION.name());
            if (orden.getFechaInicio() == null) {
                orden.setFechaInicio(LocalDateTime.now());
            }
        }
        orden.setObservaciones(request.getDescripcionSolucion());
        orden = ordenRepository.save(orden);

        Incidencia incidencia = orden.getIncidencia();
        String estadoAnterior = incidencia.getEstado();
        String nuevoEstado = EstadoIncidencia.EN_PROCESO.name();
        incidencia.setEstado(nuevoEstado);
        incidenciaRepository.save(incidencia);

        registrarHistorial(incidencia, estadoAnterior, nuevoEstado,
            "Avance de orden al " + orden.getPorcentajeAvance() + "%: " + request.getActividadesEjecutadas(),
            usuarioPorUsername(username));

        return toDTO(orden);
    }

    @Transactional
    public ActaCierreDTO cerrarOrden(Long ordenId, CerrarOrdenRequest request, String username) {
        OrdenTrabajo orden = ordenRepository.findById(ordenId)
            .orElseThrow(() -> new EntityNotFoundException("Orden de trabajo no encontrada"));

        if (orden.getPorcentajeAvance() < 100) {
            throw new IllegalStateException("No se puede cerrar: avance menor al 100%");
        }
        if (actaRepository.findByOrdenId(ordenId).isPresent()) {
            throw new IllegalStateException("La orden ya tiene un acta de cierre registrada");
        }

        orden.setSolucionAplicada(request.getDescripcionSolucion());
        orden.setObservaciones(request.getObservaciones());
        orden.setEstado(EstadoOrden.CERRADA.name());
        orden.setFechaFin(LocalDateTime.now());
        ordenRepository.save(orden);

        Incidencia incidencia = orden.getIncidencia();
        String estadoAnterior = incidencia.getEstado();
        incidencia.setEstado(EstadoIncidencia.EN_REVISION.name());
        incidenciaRepository.save(incidencia);

        ActaCierre acta = new ActaCierre();
        acta.setOrden(orden);
        acta.setDescripcionSolucion(request.getDescripcionSolucion());
        acta.setObservaciones(request.getObservaciones());
        acta.setFirmaDigitalBase64(request.getFirmaDigitalBase64());
        acta.setNombreFirmante(request.getNombreFirmante());
        acta.setDocumentoFirmante(request.getDocumentoFirmante());
        acta.setConformidad(request.getConformidad() != null && request.getConformidad());
        acta.setEstado(EstadoActa.PENDIENTE.name());
        acta.setFechaCreacion(LocalDateTime.now());
        acta = actaRepository.save(acta);

        registrarHistorial(incidencia, estadoAnterior, EstadoIncidencia.EN_REVISION.name(),
            "Cierre de orden " + orden.getNumeroOrden() + " enviado a revision",
            usuarioPorUsername(username));

        notificacionService.crearNotificacion(
            incidencia.getId(), "CIUDADANO", String.valueOf(incidencia.getCiudadano().getId()),
            incidencia.getCiudadano().getTelefono(), "APP", "CIERRE",
            "Su incidencia " + incidencia.getCodigoTicket() + " fue atendida y esta en revision.");

        return toActaDTO(acta);
    }

    @Transactional(readOnly = true)
    public List<ActaCierreDTO> listarCierresPendientes() {
        return actaRepository.findByEstado(EstadoActa.PENDIENTE.name()).stream()
            .map(this::toActaDTO).toList();
    }

    @Transactional
    public ActaCierreDTO aprobarCierre(Long ordenId, AprobarCierreRequest request, String username) {
        ActaCierre acta = actaRepository.findByOrdenId(ordenId)
            .orElseThrow(() -> new EntityNotFoundException("Acta de cierre no encontrada"));

        OrdenTrabajo orden = ordenRepository.findById(ordenId)
            .orElseThrow(() -> new EntityNotFoundException("Orden de trabajo no encontrada"));
        Incidencia incidencia = orden.getIncidencia();

        String estadoAnterior = incidencia.getEstado();
        String nuevoEstado;

        if (request.getAprobada()) {
            acta.setEstado(EstadoActa.APROBADA.name());
            nuevoEstado = EstadoIncidencia.CERRADA.name();
            incidencia.setEstado(nuevoEstado);
            incidencia.setFechaCierre(LocalDateTime.now());
        } else {
            acta.setEstado(EstadoActa.RECHAZADA.name());
            nuevoEstado = EstadoIncidencia.EN_PROCESO.name();
            incidencia.setEstado(nuevoEstado);
            incidencia.setFechaCierre(null);
            orden.setEstado(EstadoOrden.EN_EJECUCION.name());
            ordenRepository.save(orden);
        }
        acta.setObservaciones(request.getObservaciones());
        acta.setAprobadaPor(usuarioPorUsername(username));
        acta.setFechaAprobacion(LocalDateTime.now());
        actaRepository.save(acta);

        incidenciaRepository.save(incidencia);
        registrarHistorial(incidencia, estadoAnterior, nuevoEstado,
            "Aprobacion de cierre: " + (request.getAprobada() ? "APROBADO" : "RECHAZADO"),
            usuarioPorUsername(username));

        return toActaDTO(acta);
    }

    @Transactional
    public void agregarDetalleMaterial(Long ordenId, DetalleMaterialDTO request) {
        OrdenTrabajo orden = ordenRepository.findById(ordenId)
            .orElseThrow(() -> new EntityNotFoundException("Orden de trabajo no encontrada"));
        Material material = materialRepository.findById(request.getMaterialId())
            .orElseThrow(() -> new EntityNotFoundException("Material no encontrado"));

        DetalleMaterial detalle = new DetalleMaterial();
        DetalleMaterialId id = new DetalleMaterialId();
        id.setOrdenId(ordenId);
        id.setMaterialId(request.getMaterialId());
        detalle.setId(id);
        detalle.setCantidad(request.getCantidad());
        detalle.setFechaRegistro(LocalDateTime.now());
        detalle.setOrden(orden);
        detalle.setMaterial(material);
        detalleRepository.save(detalle);

        material.setStockActual(material.getStockActual() - request.getCantidad());
        materialRepository.save(material);
    }

    private Usuario usuarioPorUsername(String username) {
        if (username == null || username.isBlank()) {
            return null;
        }
        return usuarioRepository.findByUsername(username).orElse(null);
    }

    private String generarNumeroOrden() {
        String fecha = java.time.LocalDateTime.now()
            .format(java.time.format.DateTimeFormatter.ofPattern("yyyyMMdd"));
        Long secuencia = ordenRepository.countByNumeroOrdenStartingWith("OT-" + fecha);
        return String.format("OT-%s-%05d", fecha, secuencia + 1);
    }

    private void registrarHistorial(Incidencia incidencia, String estadoAnterior,
                                    String estadoNuevo, String motivo, Usuario usuario) {
        com.sedapal.sigio.persistencia.entidad.HistorialEstado he =
            new com.sedapal.sigio.persistencia.entidad.HistorialEstado();
        he.setIncidencia(incidencia);
        he.setEstadoAnterior(estadoAnterior);
        he.setEstadoNuevo(estadoNuevo);
        he.setMotivo(motivo);
        he.setUsuario(usuario);
        he.setFechaHora(LocalDateTime.now());
        historialRepository.save(he);
    }

    private OrdenTrabajoDTO toDTO(OrdenTrabajo orden) {
        OrdenTrabajoDTO dto = new OrdenTrabajoDTO();
        dto.setId(orden.getId());
        dto.setNumeroOrden(orden.getNumeroOrden());
        dto.setIncidenciaId(orden.getIncidencia() != null ? orden.getIncidencia().getId() : null);
        dto.setCuadrillaId(orden.getCuadrilla() != null ? orden.getCuadrilla().getId() : null);
        dto.setEstado(orden.getEstado());
        dto.setPorcentajeAvance(orden.getPorcentajeAvance());
        dto.setSolucionAplicada(orden.getSolucionAplicada());
        dto.setObservaciones(orden.getObservaciones());
        dto.setFechaCreacion(orden.getFechaCreacion());
        dto.setFechaInicio(orden.getFechaInicio());
        dto.setFechaFin(orden.getFechaFin());
        return dto;
    }

    private ActaCierreDTO toActaDTO(ActaCierre acta) {
        ActaCierreDTO dto = new ActaCierreDTO();
        dto.setId(acta.getId());
        dto.setOrdenId(acta.getOrden() != null ? acta.getOrden().getId() : null);
        dto.setIncidenciaId(acta.getOrden() != null && acta.getOrden().getIncidencia() != null
            ? acta.getOrden().getIncidencia().getId() : null);
        dto.setDescripcionSolucion(acta.getDescripcionSolucion());
        dto.setObservaciones(acta.getObservaciones());
        dto.setFirmaDigitalBase64(acta.getFirmaDigitalBase64());
        dto.setNombreFirmante(acta.getNombreFirmante());
        dto.setDocumentoFirmante(acta.getDocumentoFirmante());
        dto.setConformidad(acta.getConformidad());
        dto.setEstado(acta.getEstado());
        dto.setAprobadaPor(acta.getAprobadaPor() != null
            ? acta.getAprobadaPor().getUsername() : null);
        dto.setFechaAprobacion(acta.getFechaAprobacion());
        dto.setFechaCreacion(acta.getFechaCreacion());
        return dto;
    }
}
