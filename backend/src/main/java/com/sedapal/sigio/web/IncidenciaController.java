package com.sedapal.sigio.web;

import com.sedapal.sigio.negocio.dto.HistorialEstadoDTO;
import com.sedapal.sigio.negocio.dto.IncidenciaDTO;
import com.sedapal.sigio.negocio.dto.RegistrarIncidenciaRequest;
import com.sedapal.sigio.negocio.servicio.IncidenciaService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.web.PageableDefault;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.web.bind.annotation.*;

import java.security.Principal;

@RestController
@RequestMapping("/incidencias")
@RequiredArgsConstructor
@Tag(name = "Incidencias", description = "CU-01, CU-02, CU-10")
@CrossOrigin(origins = "*")
public class IncidenciaController {

    private final IncidenciaService incidenciaService;

    @PostMapping
    @Operation(summary = "Registrar incidencia (CU-01)")
    public ResponseEntity<IncidenciaDTO> registrar(
            @Valid @RequestBody RegistrarIncidenciaRequest request,
            Principal principal) {
        return ResponseEntity.ok(incidenciaService.registrar(request, principal.getName()));
    }

    @GetMapping("/codigo/{ticket}")
    @Operation(summary = "Consultar estado por codigo de ticket (CU-02)")
    public ResponseEntity<IncidenciaDTO> consultarPorCodigo(@PathVariable String ticket) {
        return ResponseEntity.ok(incidenciaService.consultarPorCodigo(ticket));
    }

    @GetMapping
    @Operation(summary = "Listar incidencias con filtros")
    public ResponseEntity<Page<IncidenciaDTO>> listar(
            @RequestParam(required = false) String estado,
            @PageableDefault(page = 0, size = 20) Pageable pageable) {
        return ResponseEntity.ok(incidenciaService.listar(estado, pageable));
    }

    @GetMapping("/mias")
    @Operation(summary = "Listar las incidencias reportadas por el ciudadano autenticado")
    public ResponseEntity<Page<IncidenciaDTO>> listarMias(
            @PageableDefault(page = 0, size = 20) Pageable pageable,
            Principal principal) {
        return ResponseEntity.ok(incidenciaService.listarPorUsuario(principal.getName(), pageable));
    }

    @GetMapping("/{id}/historial")
    @Operation(summary = "Obtener historial de estados de una incidencia (CU-10)")
    public ResponseEntity<java.util.List<HistorialEstadoDTO>> historial(@PathVariable Long id) {
        return ResponseEntity.ok(incidenciaService.obtenerHistorial(id));
    }

    @PatchMapping("/{id}/prioridad")
    @Operation(summary = "Actualizar prioridad de una incidencia")
    public ResponseEntity<Void> actualizarPrioridad(
            @PathVariable Long id,
            @RequestParam String prioridad,
            Principal principal) {
        incidenciaService.actualizarPrioridad(id, prioridad, principal.getName());
        return ResponseEntity.noContent().build();
    }

    @PatchMapping("/{id}/estado")
    @Operation(summary = "Cambiar estado de una incidencia")
    public ResponseEntity<Void> cambiarEstado(
            @PathVariable Long id,
            @RequestParam String estado,
            @RequestParam(required = false) String motivo,
            Principal principal) {
        incidenciaService.cambiarEstado(id, estado, motivo != null ? motivo : "", principal.getName());
        return ResponseEntity.noContent().build();
    }
}
