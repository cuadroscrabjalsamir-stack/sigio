package com.sedapal.sigio.web;

import com.sedapal.sigio.negocio.dto.ActaCierreDTO;
import com.sedapal.sigio.negocio.dto.AprobarCierreRequest;
import com.sedapal.sigio.negocio.servicio.OrdenTrabajoService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;
import java.security.Principal;
import java.util.List;

@RestController
@RequestMapping("/cierres")
@RequiredArgsConstructor
@Tag(name = "Cierres", description = "CU-11")
@CrossOrigin(origins = "*")
public class CierreController {

    private final OrdenTrabajoService ordenTrabajoService;

    @GetMapping("/pendientes")
    @Operation(summary = "Listar cierres pendientes de aprobacion")
    @PreAuthorize("hasAnyRole('COORDINADOR','ADMIN','GERENCIA')")
    public ResponseEntity<List<ActaCierreDTO>> listarPendientes() {
        return ResponseEntity.ok(ordenTrabajoService.listarCierresPendientes());
    }

    @PostMapping("/{ordenId}/aprobar")
    @Operation(summary = "Aprobar o rechazar cierre (CU-11)")
    @PreAuthorize("hasAnyRole('COORDINADOR','ADMIN','GERENCIA')")
    public ResponseEntity<ActaCierreDTO> aprobarCierre(
            @PathVariable Long ordenId,
            @Valid @RequestBody AprobarCierreRequest request,
            Principal principal) {
        return ResponseEntity.ok(ordenTrabajoService.aprobarCierre(ordenId, request, principal.getName()));
    }
}
