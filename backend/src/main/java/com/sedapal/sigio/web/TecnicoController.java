package com.sedapal.sigio.web;

import com.sedapal.sigio.negocio.dto.TecnicoDTO;
import com.sedapal.sigio.negocio.servicio.TecnicoService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;
import java.util.List;

@RestController
@RequestMapping("/tecnicos")
@RequiredArgsConstructor
@Tag(name = "Tecnicos", description = "CU-06")
@CrossOrigin(origins = "*")
public class TecnicoController {

    private final TecnicoService tecnicoService;

    @GetMapping
    @Operation(summary = "Listar tecnicos")
    public ResponseEntity<List<TecnicoDTO>> listar() {
        return ResponseEntity.ok(tecnicoService.listar());
    }

    @GetMapping("/{id}")
    @Operation(summary = "Obtener tecnico por ID")
    public ResponseEntity<TecnicoDTO> obtener(@PathVariable Long id) {
        return ResponseEntity.ok(tecnicoService.obtener(id));
    }

    @PostMapping
    @Operation(summary = "Crear tecnico")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<TecnicoDTO> crear(@Valid @RequestBody TecnicoDTO dto) {
        return ResponseEntity.ok(tecnicoService.crear(dto));
    }

    @PutMapping("/{id}")
    @Operation(summary = "Actualizar tecnico")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<TecnicoDTO> actualizar(@PathVariable Long id, @Valid @RequestBody TecnicoDTO dto) {
        return ResponseEntity.ok(tecnicoService.actualizar(id, dto));
    }

    @DeleteMapping("/{id}")
    @Operation(summary = "Eliminar tecnico")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<Void> eliminar(@PathVariable Long id) {
        tecnicoService.eliminar(id);
        return ResponseEntity.noContent().build();
    }
}
