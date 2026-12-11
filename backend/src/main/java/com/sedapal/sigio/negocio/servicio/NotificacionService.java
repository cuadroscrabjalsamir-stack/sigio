package com.sedapal.sigio.negocio.servicio;

import com.sedapal.sigio.persistencia.entidad.Incidencia;
import com.sedapal.sigio.persistencia.entidad.Notificacion;
import com.sedapal.sigio.persistencia.repositorio.HistorialEstadoRepository;
import com.sedapal.sigio.persistencia.repositorio.IncidenciaRepository;
import com.sedapal.sigio.persistencia.repositorio.NotificacionRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.scheduling.annotation.Scheduled;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;
import java.util.List;

@Service
@RequiredArgsConstructor
@Slf4j
public class NotificacionService {

    private final NotificacionRepository notificacionRepository;
    private final IncidenciaRepository incidenciaRepository;
    private final HistorialEstadoRepository historialRepository;
    private final EmailService emailService;
    private final SmsService smsService;

    @Transactional
    public void crearNotificacion(Long incidenciaId, String destinatarioTipo,
                                  String destinatarioId, String destinatarioContacto,
                                  String canal, String evento, String mensaje) {
        Notificacion n = new Notificacion();
        if (incidenciaId != null) {
            Incidencia incidencia = incidenciaRepository.findById(incidenciaId).orElse(null);
            n.setIncidencia(incidencia);
        }
        n.setDestinatarioTipo(destinatarioTipo);
        n.setDestinatarioId(destinatarioId != null ? Long.valueOf(destinatarioId) : null);
        n.setDestinatarioContacto(destinatarioContacto);
        n.setCanal(canal);
        n.setEvento(evento);
        n.setMensaje(mensaje);
        n.setEstado("PENDIENTE");
        n.setFechaCreacion(LocalDateTime.now());
        notificacionRepository.save(n);
        enviarAhora(n);
    }

    private void enviarAhora(Notificacion n) {
        try {
            switch (n.getCanal()) {
                case "EMAIL" -> {
                    if (n.getDestinatarioContacto() != null) {
                        emailService.enviar(n.getDestinatarioContacto(),
                            "SIGIO - " + n.getEvento(), n.getMensaje());
                    }
                }
                case "SMS" -> {
                    if (n.getDestinatarioContacto() != null) {
                        smsService.enviar(n.getDestinatarioContacto(), n.getMensaje());
                    }
                }
                case "APP" -> log.info("[PUSH SIMULADO] {} -> {}", n.getDestinatarioContacto(), n.getMensaje());
            }
            n.setEstado("ENVIADO");
            n.setFechaEnvio(LocalDateTime.now());
        } catch (Exception e) {
            n.setIntentos(n.getIntentos() + 1);
            n.setError(e.getMessage());
            n.setEstado("FALLIDO");
            log.error("Error enviando notificacion {}: {}", n.getId(), e.getMessage());
        }
        notificacionRepository.save(n);
    }

    @Transactional
    public void reintentarNotificacion(Long id) {
        Notificacion n = notificacionRepository.findById(id)
            .orElseThrow(() -> new RuntimeException("Notificacion no encontrada"));
        n.setEstado("PENDIENTE");
        n.setError(null);
        notificacionRepository.save(n);
        enviarAhora(n);
    }

    @Transactional(readOnly = true)
    public List<Notificacion> listarPendientes() {
        return notificacionRepository.findByEstado("PENDIENTE");
    }

    @Transactional(readOnly = true)
    public List<Notificacion> listarFallidas() {
        return notificacionRepository.findByEstado("FALLIDO");
    }

    @Scheduled(fixedDelayString = "${sla.job.interval-ms:300000}")
    @Transactional
    public void verificarSLAVencidas() {
        LocalDateTime ahora = LocalDateTime.now();
        List<com.sedapal.sigio.persistencia.entidad.Incidencia> vencidas =
            incidenciaRepository.findVencidas("REGISTRADA", ahora);

        for (com.sedapal.sigio.persistencia.entidad.Incidencia inc : vencidas) {
            inc.setEstado("VENCIDA");
            incidenciaRepository.save(inc);

            registrarHistorial(inc, "REGISTRADA", "VENCIDA",
                "SLA vencido sin atencion", null);

            this.crearNotificacion(
                inc.getId(), "COORDINADOR", null, null, "APP", "SLA_VENCIDO",
                "SLA vencido para la incidencia " + inc.getCodigoTicket()
                + " en zona " + inc.getZona().getNombre());
        }
    }

    private void registrarHistorial(com.sedapal.sigio.persistencia.entidad.Incidencia incidencia,
                                    String estadoAnterior, String estadoNuevo, String motivo, Object usuario) {
        com.sedapal.sigio.persistencia.entidad.HistorialEstado he =
            new com.sedapal.sigio.persistencia.entidad.HistorialEstado();
        he.setIncidencia(incidencia);
        he.setEstadoAnterior(estadoAnterior);
        he.setEstadoNuevo(estadoNuevo);
        he.setMotivo(motivo);
        he.setFechaHora(LocalDateTime.now());
        historialRepository.save(he);
    }

}
