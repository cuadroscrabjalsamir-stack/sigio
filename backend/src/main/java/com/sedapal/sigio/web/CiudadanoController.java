package com.sedapal.sigio.web;

import com.sedapal.sigio.negocio.dto.CiudadanoDTO;
import com.sedapal.sigio.negocio.servicio.CiudadanoService;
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
@RequestMapping("/ciudadanos")
@RequiredArgsConstructor
@Tag(name = "Ciudadanos", description = "Padron de ciudadanos para el registro de incidencias (CU-01)")
@CrossOrigin(origins = "*")
public class CiudadanoController {

    private final CiudadanoService ciudadanoService;

    @GetMapping
    @Operation(summary = "Listar ciudadanos")
    public ResponseEntity<List<CiudadanoDTO>> listar() {
        return ResponseEntity.ok(ciudadanoService.listar());
    }

    @GetMapping("/{id}")
    @Operation(summary = "Obtener ciudadano por ID")
    public ResponseEntity<CiudadanoDTO> obtener(@PathVariable Long id) {
        return ResponseEntity.ok(ciudadanoService.obtener(id));
    }

    @GetMapping("/documento/{numDocumento}")
    @Operation(summary = "Buscar ciudadano por numero de documento")
    public ResponseEntity<CiudadanoDTO> buscarPorDocumento(@PathVariable String numDocumento) {
        return ResponseEntity.ok(ciudadanoService.buscarPorDocumento(numDocumento));
    }

    @GetMapping("/me")
    @Operation(summary = "Obtener el ciudadano vinculado a la cuenta autenticada")
    public ResponseEntity<CiudadanoDTO> obtenerActual(Principal principal) {
        return ResponseEntity.ok(ciudadanoService.obtenerDelUsuario(principal.getName()));
    }

    @PostMapping
    @Operation(summary = "Registrar ciudadano")
    @PreAuthorize("hasAnyRole('ADMIN','OPERADOR','CIUDADANO')")
    public ResponseEntity<CiudadanoDTO> crear(@Valid @RequestBody CiudadanoDTO dto) {
        return ResponseEntity.ok(ciudadanoService.crear(dto));
    }

    @PutMapping("/{id}")
    @Operation(summary = "Actualizar ciudadano")
    @PreAuthorize("hasAnyRole('ADMIN','OPERADOR')")
    public ResponseEntity<CiudadanoDTO> actualizar(@PathVariable Long id, @Valid @RequestBody CiudadanoDTO dto) {
        return ResponseEntity.ok(ciudadanoService.actualizar(id, dto));
    }

    @DeleteMapping("/{id}")
    @Operation(summary = "Eliminar ciudadano")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<Void> eliminar(@PathVariable Long id) {
        ciudadanoService.eliminar(id);
        return ResponseEntity.noContent().build();
    }
}
