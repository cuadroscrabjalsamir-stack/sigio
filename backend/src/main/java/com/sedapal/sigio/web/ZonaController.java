package com.sedapal.sigio.web;

import com.sedapal.sigio.negocio.dto.ZonaDTO;
import com.sedapal.sigio.negocio.servicio.ZonaService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;
import java.util.List;

@RestController
@RequestMapping("/zonas")
@RequiredArgsConstructor
@Tag(name = "Zonas", description = "CU-07")
@CrossOrigin(origins = "*")
public class ZonaController {

    private final ZonaService zonaService;

    @GetMapping
    @Operation(summary = "Listar zonas")
    public ResponseEntity<List<ZonaDTO>> listar() {
        return ResponseEntity.ok(zonaService.listar());
    }

    @GetMapping("/{id}")
    @Operation(summary = "Obtener zona por ID")
    public ResponseEntity<ZonaDTO> obtener(@PathVariable Long id) {
        return ResponseEntity.ok(zonaService.obtener(id));
    }

    @PostMapping
    @Operation(summary = "Crear zona")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<ZonaDTO> crear(@Valid @RequestBody ZonaDTO dto) {
        return ResponseEntity.ok(zonaService.crear(dto));
    }

    @PutMapping("/{id}")
    @Operation(summary = "Actualizar zona")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<ZonaDTO> actualizar(@PathVariable Long id, @Valid @RequestBody ZonaDTO dto) {
        return ResponseEntity.ok(zonaService.actualizar(id, dto));
    }

    @DeleteMapping("/{id}")
    @Operation(summary = "Eliminar zona")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<Void> eliminar(@PathVariable Long id) {
        zonaService.eliminar(id);
        return ResponseEntity.noContent().build();
    }
}
