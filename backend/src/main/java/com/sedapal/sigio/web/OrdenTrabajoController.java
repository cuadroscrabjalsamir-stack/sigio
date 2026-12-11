package com.sedapal.sigio.web;

import com.sedapal.sigio.negocio.dto.*;
import com.sedapal.sigio.negocio.servicio.OrdenTrabajoService;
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
@RequestMapping("/ordenes")
@RequiredArgsConstructor
@Tag(name = "Ordenes de Trabajo", description = "CU-03, CU-04, CU-05")
@CrossOrigin(origins = "*")
public class OrdenTrabajoController {

    private final OrdenTrabajoService ordenTrabajoService;

    @PostMapping("/asignar")
    @Operation(summary = "Asignar cuadrilla y generar orden (CU-03)")
    public ResponseEntity<OrdenTrabajoDTO> asignarCuadrilla(
            @Valid @RequestBody AsignarCuadrillaRequest request,
            Principal principal) {
        return ResponseEntity.ok(ordenTrabajoService.asignarCuadrilla(request, principal.getName()));
    }

    @GetMapping
    @Operation(summary = "Listar ordenes de trabajo")
    public ResponseEntity<Page<OrdenTrabajoDTO>> listar(
            @RequestParam(required = false) String estado,
            @PageableDefault(page = 0, size = 20) Pageable pageable) {
        return ResponseEntity.ok(ordenTrabajoService.listar(estado, pageable));
    }

    @GetMapping("/{id}")
    @Operation(summary = "Obtener orden por ID")
    public ResponseEntity<OrdenTrabajoDTO> obtener(@PathVariable Long id) {
        return ResponseEntity.ok(ordenTrabajoService.obtenerPorId(id));
    }

    @PatchMapping("/{id}/avance")
    @Operation(summary = "Registrar avance de la orden (CU-04)")
    public ResponseEntity<OrdenTrabajoDTO> registrarAvance(
            @PathVariable Long id,
            @Valid @RequestBody RegistroAvanceRequest request,
            Principal principal) {
        return ResponseEntity.ok(ordenTrabajoService.registrarAvance(id, request, principal.getName()));
    }

    @PostMapping("/{id}/cerrar")
    @Operation(summary = "Cerrar orden de trabajo (CU-05)")
    public ResponseEntity<ActaCierreDTO> cerrarOrden(
            @PathVariable Long id,
            @Valid @RequestBody CerrarOrdenRequest request,
            Principal principal) {
        return ResponseEntity.ok(ordenTrabajoService.cerrarOrden(id, request, principal.getName()));
    }

    @PostMapping("/{id}/materiales")
    @Operation(summary = "Registrar materiales utilizados en la orden")
    public ResponseEntity<Void> agregarMaterial(
            @PathVariable Long id,
            @Valid @RequestBody DetalleMaterialDTO request) {
        ordenTrabajoService.agregarDetalleMaterial(id, request);
        return ResponseEntity.noContent().build();
    }
}
