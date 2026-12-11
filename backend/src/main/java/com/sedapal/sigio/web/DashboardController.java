package com.sedapal.sigio.web;

import com.sedapal.sigio.negocio.dto.IndicadorDTO;
import com.sedapal.sigio.negocio.servicio.ReporteService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;
import java.util.List;

@RestController
@RequestMapping("/dashboard")
@RequiredArgsConstructor
@Tag(name = "Dashboard", description = "Panel operativo CU-08")
@CrossOrigin(origins = "*")
public class DashboardController {

    private final ReporteService reporteService;

    @GetMapping("/kpis")
    @Operation(summary = "KPIs del panel operativo")
    @PreAuthorize("hasAnyRole('GERENCIA','COORDINADOR','ADMIN','OPERADOR')")
    public ResponseEntity<List<IndicadorDTO>> kpis() {
        return ResponseEntity.ok(reporteService.indicadoresGenerales());
    }
}
