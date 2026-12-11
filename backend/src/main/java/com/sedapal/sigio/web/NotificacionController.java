package com.sedapal.sigio.web;

import com.sedapal.sigio.persistencia.entidad.Notificacion;
import com.sedapal.sigio.negocio.dto.NotificacionPruebaRequest;
import com.sedapal.sigio.negocio.servicio.NotificacionService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;
import java.util.List;

@RestController
@RequestMapping("/notificaciones")
@RequiredArgsConstructor
@Tag(name = "Notificaciones", description = "CU-09")
@CrossOrigin(origins = "*")
public class NotificacionController {

    private final NotificacionService notificacionService;

    @GetMapping("/pendientes")
    @Operation(summary = "Listar notificaciones pendientes")
    @PreAuthorize("hasAnyRole('OPERADOR','COORDINADOR','ADMIN')")
    public ResponseEntity<List<Notificacion>> listarPendientes() {
        return ResponseEntity.ok(notificacionService.listarPendientes());
    }

    @GetMapping("/fallidas")
    @Operation(summary = "Listar notificaciones fallidas")
    @PreAuthorize("hasAnyRole('OPERADOR','COORDINADOR','ADMIN')")
    public ResponseEntity<List<Notificacion>> listarFallidas() {
        return ResponseEntity.ok(notificacionService.listarFallidas());
    }

    @PostMapping("/{id}/reintentar")
    @Operation(summary = "Reintentar envio de notificacion fallida")
    @PreAuthorize("hasAnyRole('OPERADOR','COORDINADOR','ADMIN')")
    public ResponseEntity<Void> reintentar(@PathVariable Long id) {
        notificacionService.reintentarNotificacion(id);
        return ResponseEntity.noContent().build();
    }

    @PostMapping("/test")
    @Operation(summary = "Enviar notificacion de prueba")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<Void> test(@jakarta.validation.Valid @RequestBody NotificacionPruebaRequest request) {
        notificacionService.crearNotificacion(null, "ADMIN", null, request.getContacto(),
            request.getCanal(), request.getEvento(), request.getMensaje());
        return ResponseEntity.noContent().build();
    }
}
