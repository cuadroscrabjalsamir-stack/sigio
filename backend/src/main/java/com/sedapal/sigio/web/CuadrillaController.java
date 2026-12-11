package com.sedapal.sigio.web;

import com.sedapal.sigio.negocio.dto.CuadrillaDTO;
import com.sedapal.sigio.negocio.servicio.CuadrillaService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;
import java.util.List;

@RestController
@RequestMapping("/cuadrillas")
@RequiredArgsConstructor
@Tag(name = "Cuadrillas", description = "CU-06")
@CrossOrigin(origins = "*")
public class CuadrillaController {

    private final CuadrillaService cuadrillaService;

    @GetMapping
    @Operation(summary = "Listar cuadrillas")
    public ResponseEntity<List<CuadrillaDTO>> listar() {
        return ResponseEntity.ok(cuadrillaService.listar());
    }

    @GetMapping("/{id}")
    @Operation(summary = "Obtener cuadrilla por ID")
    public ResponseEntity<CuadrillaDTO> obtener(@PathVariable Long id) {
        return ResponseEntity.ok(cuadrillaService.obtener(id));
    }

    @GetMapping("/disponibles")
    @Operation(summary = "Listar cuadrillas disponibles por zona")
    public ResponseEntity<List<CuadrillaDTO>> disponibles(@RequestParam Long zonaId) {
        return ResponseEntity.ok(cuadrillaService.listarDisponiblesPorZona(zonaId));
    }

    @PostMapping
    @Operation(summary = "Crear cuadrilla")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<CuadrillaDTO> crear(@Valid @RequestBody CuadrillaDTO dto) {
        return ResponseEntity.ok(cuadrillaService.crear(dto));
    }

    @PutMapping("/{id}")
    @Operation(summary = "Actualizar cuadrilla")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<CuadrillaDTO> actualizar(@PathVariable Long id, @Valid @RequestBody CuadrillaDTO dto) {
        return ResponseEntity.ok(cuadrillaService.actualizar(id, dto));
    }

    @DeleteMapping("/{id}")
    @Operation(summary = "Eliminar cuadrilla")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<Void> eliminar(@PathVariable Long id) {
        cuadrillaService.eliminar(id);
        return ResponseEntity.noContent().build();
    }
}
