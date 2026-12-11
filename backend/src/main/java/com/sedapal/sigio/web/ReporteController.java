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
@RequestMapping("/reportes")
@RequiredArgsConstructor
@Tag(name = "Reportes", description = "CU-08")
@CrossOrigin(origins = "*")
public class ReporteController {

    private final ReporteService reporteService;

    @GetMapping("/indicadores")
    @Operation(summary = "Obtener indicadores de gestion (CU-08)")
    @PreAuthorize("hasAnyRole('GERENCIA','COORDINADOR','ADMIN','OPERADOR')")
    public ResponseEntity<List<IndicadorDTO>> indicadores() {
        return ResponseEntity.ok(reporteService.indicadoresGenerales());
    }

    @GetMapping("/export/pdf")
    @Operation(summary = "Exportar reporte en PDF")
    @PreAuthorize("hasAnyRole('GERENCIA','COORDINADOR','ADMIN')")
    public ResponseEntity<byte[]> exportarPDF(
            @RequestParam String tipo,
            @RequestParam String periodo) {
        byte[] pdf = reporteService.exportarReportePDF(tipo, periodo);
        return ResponseEntity.ok()
            .header("Content-Type", "application/pdf")
            .header("Content-Disposition", "attachment; filename=reporte_" + tipo + "_" + periodo + ".pdf")
            .body(pdf);
    }
}
