package com.sedapal.sigio.web;

import com.sedapal.sigio.negocio.dto.DetalleMaterialDTO;
import com.sedapal.sigio.negocio.dto.MaterialDTO;
import com.sedapal.sigio.negocio.servicio.MaterialService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;
import java.util.List;

@RestController
@RequestMapping("/materiales")
@RequiredArgsConstructor
@Tag(name = "Materiales", description = "CU-06 / CU-04")
@CrossOrigin(origins = "*")
public class MaterialController {

    private final MaterialService materialService;

    @GetMapping
    @Operation(summary = "Listar materiales")
    public ResponseEntity<List<MaterialDTO>> listar() {
        return ResponseEntity.ok(materialService.listar());
    }

    @GetMapping("/{id}")
    @Operation(summary = "Obtener material por ID")
    public ResponseEntity<MaterialDTO> obtener(@PathVariable Long id) {
        return ResponseEntity.ok(materialService.obtener(id));
    }

    @GetMapping("/stock-bajo")
    @Operation(summary = "Listar materiales con stock bajo")
    public ResponseEntity<List<MaterialDTO>> stockBajo() {
        return ResponseEntity.ok(materialService.listarStockBajo());
    }

    @PostMapping
    @Operation(summary = "Crear material")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<MaterialDTO> crear(@Valid @RequestBody MaterialDTO dto) {
        return ResponseEntity.ok(materialService.crear(dto));
    }

    @PutMapping("/{id}")
    @Operation(summary = "Actualizar material")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<MaterialDTO> actualizar(@PathVariable Long id, @Valid @RequestBody MaterialDTO dto) {
        return ResponseEntity.ok(materialService.actualizar(id, dto));
    }

    @DeleteMapping("/{id}")
    @Operation(summary = "Eliminar material")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<Void> eliminar(@PathVariable Long id) {
        materialService.eliminar(id);
        return ResponseEntity.noContent().build();
    }

    @PostMapping("/ordenes/{ordenId}/detalle")
    @Operation(summary = "Registrar material en una orden de trabajo")
    @PreAuthorize("hasAnyRole('JEFE_CUADRILLA','ADMIN','COORDINADOR')")
    public ResponseEntity<Void> registrarDetalle(
            @PathVariable Long ordenId,
            @Valid @RequestBody DetalleMaterialDTO dto) {
        materialService.registrarMaterialEnOrden(ordenId, dto);
        return ResponseEntity.noContent().build();
    }
}
