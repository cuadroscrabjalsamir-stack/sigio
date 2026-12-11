package com.sedapal.sigio.negocio.servicio;

import com.sedapal.sigio.negocio.dto.*;
import com.sedapal.sigio.negocio.modelo.EstadoIncidencia;
import com.sedapal.sigio.negocio.modelo.PrioridadIncidencia;
import com.sedapal.sigio.persistencia.entidad.Ciudadano;
import com.sedapal.sigio.persistencia.entidad.Incidencia;
import com.sedapal.sigio.persistencia.entidad.Usuario;
import com.sedapal.sigio.persistencia.entidad.Zona;
import com.sedapal.sigio.persistencia.repositorio.*;
import com.sedapal.sigio.seguridad.AuditoriaAspect;
import jakarta.persistence.EntityNotFoundException;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;
import java.util.List;
import java.util.Optional;

@Service
@RequiredArgsConstructor
public class IncidenciaService {

    private final IncidenciaRepository incidenciaRepository;
    private final CiudadanoRepository ciudadanoRepository;
    private final ZonaRepository zonaRepository;
    private final UsuarioRepository usuarioRepository;
    private final HistorialEstadoRepository historialRepository;
    private final NotificacionService notificacionService;

    @Transactional
    public IncidenciaDTO registrar(RegistrarIncidenciaRequest request, String username) {
        Ciudadano ciudadano = ciudadanoRepository.findById(request.getCiudadanoId())
            .orElseThrow(() -> new EntityNotFoundException("Ciudadano no encontrado"));
        Zona zona = zonaRepository.findById(request.getZonaId())
            .orElseThrow(() -> new EntityNotFoundException("Zona no encontrada"));

        Usuario usuario = usuarioRepository.findByUsername(username).orElse(null);

        String codigoTicket = generarCodigoTicket();
        String prioridad = calcularPrioridad(request.getTipo(), zona);

        Incidencia incidencia = new Incidencia();
        incidencia.setCodigoTicket(codigoTicket);
        incidencia.setCiudadano(ciudadano);
        incidencia.setZona(zona);
        incidencia.setTipo(request.getTipo());
        incidencia.setDescripcion(request.getDescripcion());
        incidencia.setLatitud(request.getLatitud());
        incidencia.setLongitud(request.getLongitud());
        incidencia.setPrioridad(prioridad);
        incidencia.setEstado(EstadoIncidencia.REGISTRADA.name());
        incidencia.setFechaRegistro(LocalDateTime.now());
        incidencia.setFechaLimiteSla(LocalDateTime.now().plusHours(
            PrioridadIncidencia.valueOf(prioridad).getSlaHoras()));
        incidencia.setCreadoPor(usuario);

        incidencia = incidenciaRepository.save(incidencia);

        registrarHistorial(incidencia, null, EstadoIncidencia.REGISTRADA.name(), "Registro de incidencia", usuario);

        notificacionService.crearNotificacion(
            incidencia.getId(), "CIUDADANO", String.valueOf(ciudadano.getId()),
            ciudadano.getTelefono(), "APP", "RECEPCION",
            "Su incidencia " + codigoTicket + " ha sido registrada con prioridad " + prioridad);

        return toDTO(incidencia);
    }

    @Transactional(readOnly = true)
    public IncidenciaDTO consultarPorCodigo(String codigoTicket) {
        Incidencia incidencia = incidenciaRepository.findByCodigoTicket(codigoTicket)
            .orElseThrow(() -> new EntityNotFoundException("Incidencia no encontrada: " + codigoTicket));
        return toDTO(incidencia);
    }

    @Transactional(readOnly = true)
    public Page<IncidenciaDTO> listar(String estado, Pageable pageable) {
        if (estado != null && !estado.isBlank()) {
            return incidenciaRepository.findByEstado(estado, pageable).map(this::toDTO);
        }
        return incidenciaRepository.findAll(pageable).map(this::toDTO);
    }

    /**
     * Lista unicamente las incidencias reportadas por el ciudadano autenticado.
     */
    @Transactional(readOnly = true)
    public Page<IncidenciaDTO> listarPorUsuario(String username, Pageable pageable) {
        Usuario usuario = usuarioRepository.findByUsername(username)
            .orElseThrow(() -> new EntityNotFoundException("Usuario autenticado no encontrado"));

        Optional<Ciudadano> ciudadano = ciudadanoRepository.findByUsuarioId(usuario.getId());
        if (ciudadano.isEmpty() && usuario.getEmail() != null && !usuario.getEmail().isBlank()) {
            ciudadano = ciudadanoRepository.findFirstByEmailIgnoreCase(usuario.getEmail());
        }

        Long ciudadanoId = ciudadano
            .orElseThrow(() -> new EntityNotFoundException(
                "No existe un ciudadano vinculado a la cuenta " + username))
            .getId();

        return incidenciaRepository.findByCiudadanoId(ciudadanoId, pageable).map(this::toDTO);
    }

    @Transactional(readOnly = true)
    public List<HistorialEstadoDTO> listarHistorial(Long incidenciaId) {
        return obtenerHistorial(incidenciaId);
    }

    @Transactional
    public void actualizarPrioridad(Long id, String nuevaPrioridad, String username) {
        PrioridadIncidencia prioridad = PrioridadIncidencia.valueOf(nuevaPrioridad.trim().toUpperCase());
        Incidencia incidencia = incidenciaRepository.findById(id)
            .orElseThrow(() -> new EntityNotFoundException("Incidencia no encontrada"));
        String anterior = incidencia.getPrioridad();
        incidencia.setPrioridad(prioridad.name());
        incidencia.setFechaLimiteSla(LocalDateTime.now().plusHours(prioridad.getSlaHoras()));
        incidenciaRepository.save(incidencia);
        Usuario usuario = usuarioRepository.findByUsername(username).orElse(null);
        registrarHistorial(incidencia, anterior, incidencia.getEstado(),
            "Cambio de prioridad de " + anterior + " a " + prioridad.name(), usuario);
    }

    @Transactional
    public void cambiarEstado(Long id, String nuevoEstado, String motivo, String username) {
        EstadoIncidencia estado = EstadoIncidencia.valueOf(nuevoEstado.trim().toUpperCase());
        Incidencia incidencia = incidenciaRepository.findById(id)
            .orElseThrow(() -> new EntityNotFoundException("Incidencia no encontrada"));
        String anterior = incidencia.getEstado();
        incidencia.setEstado(estado.name());
        if (EstadoIncidencia.CERRADA.equals(estado)) {
            incidencia.setFechaCierre(LocalDateTime.now());
        }
        incidenciaRepository.save(incidencia);
        Usuario usuario = usuarioRepository.findByUsername(username).orElse(null);
        registrarHistorial(incidencia, anterior, estado.name(), motivo, usuario);
    }

    private String generarCodigoTicket() {
        String fecha = java.time.LocalDateTime.now()
            .format(java.time.format.DateTimeFormatter.ofPattern("yyyyMMdd"));
        String prefix = "INC-" + fecha;
        Long secuencia = incidenciaRepository.countByCodigoTicketStartingWith(prefix);
        return String.format("%s-%05d", prefix, secuencia + 1);
    }

    private String calcularPrioridad(String tipo, Zona zona) {
        String t = tipo.toUpperCase();
        if (t.contains("MATRIZ") || t.contains("ANIEGO") || t.contains("ROTURA")) {
            return zona.getEsCritica() != null && zona.getEsCritica()
                ? PrioridadIncidencia.ALTA.name() : PrioridadIncidencia.MEDIA.name();
        }
        if (t.contains("FALTA")) {
            return PrioridadIncidencia.MEDIA.name();
        }
        return PrioridadIncidencia.BAJA.name();
    }

    private void registrarHistorial(Incidencia incidencia, String estadoAnterior,
                                    String estadoNuevo, String motivo, Usuario usuario) {
        com.sedapal.sigio.persistencia.entidad.HistorialEstado he = new com.sedapal.sigio.persistencia.entidad.HistorialEstado();
        he.setIncidencia(incidencia);
        he.setEstadoAnterior(estadoAnterior);
        he.setEstadoNuevo(estadoNuevo);
        he.setMotivo(motivo);
        he.setUsuario(usuario);
        he.setFechaHora(LocalDateTime.now());
        historialRepository.save(he);
    }

    @Transactional(readOnly = true)
    public List<HistorialEstadoDTO> obtenerHistorial(Long incidenciaId) {
        return historialRepository.findByIncidenciaIdOrderByFechaHoraAsc(incidenciaId).stream()
            .map(he -> new HistorialEstadoDTO(
                he.getId(),
                he.getIncidencia() != null ? he.getIncidencia().getId() : null,
                he.getEstadoAnterior(),
                he.getEstadoNuevo(),
                he.getMotivo(),
                he.getUsuario() != null ? he.getUsuario().getId() : null,
                he.getUsuario() != null ? he.getUsuario().getUsername() : null,
                he.getFechaHora()))
            .collect(java.util.stream.Collectors.toList());
    }

    private IncidenciaDTO toDTO(Incidencia incidencia) {
        IncidenciaDTO dto = new IncidenciaDTO();
        dto.setId(incidencia.getId());
        dto.setCodigoTicket(incidencia.getCodigoTicket());
        dto.setCiudadanoId(incidencia.getCiudadano() != null ? incidencia.getCiudadano().getId() : null);
        dto.setZonaId(incidencia.getZona() != null ? incidencia.getZona().getId() : null);
        dto.setTipo(incidencia.getTipo());
        dto.setDescripcion(incidencia.getDescripcion());
        dto.setLatitud(incidencia.getLatitud());
        dto.setLongitud(incidencia.getLongitud());
        dto.setPrioridad(incidencia.getPrioridad());
        dto.setEstado(incidencia.getEstado());
        dto.setFechaRegistro(incidencia.getFechaRegistro());
        dto.setFechaLimiteSla(incidencia.getFechaLimiteSla());
        dto.setFechaCierre(incidencia.getFechaCierre());
        dto.setCreadoPor(incidencia.getCreadoPor() != null ? incidencia.getCreadoPor().getUsername() : null);
        return dto;
    }
}
