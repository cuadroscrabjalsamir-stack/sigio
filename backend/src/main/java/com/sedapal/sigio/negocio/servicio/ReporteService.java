package com.sedapal.sigio.negocio.servicio;

import com.lowagie.text.Document;
import com.lowagie.text.Element;
import com.lowagie.text.Font;
import com.lowagie.text.FontFactory;
import com.lowagie.text.PageSize;
import com.lowagie.text.Paragraph;
import com.lowagie.text.Phrase;
import com.lowagie.text.pdf.PdfPCell;
import com.lowagie.text.pdf.PdfPTable;
import com.lowagie.text.pdf.PdfWriter;
import com.sedapal.sigio.negocio.dto.IndicadorDTO;
import com.sedapal.sigio.persistencia.repositorio.IncidenciaRepository;
import com.sedapal.sigio.persistencia.repositorio.OrdenTrabajoRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.io.ByteArrayOutputStream;
import java.time.LocalDateTime;
import java.time.format.DateTimeFormatter;
import java.util.ArrayList;
import java.util.List;

@Service
@RequiredArgsConstructor
@Transactional(readOnly = true)
public class ReporteService {

    private final IncidenciaRepository incidenciaRepository;
    private final OrdenTrabajoRepository ordenTrabajoRepository;

    public List<IndicadorDTO> indicadoresGenerales() {
        List<IndicadorDTO> indicadores = new ArrayList<>();

        long total = incidenciaRepository.count();
        indicadores.add(new IndicadorDTO("Total de incidencias", (double) total, "cantidad"));

        long cerradas = incidenciaRepository.countByEstado("CERRADA");
        indicadores.add(new IndicadorDTO("Incidencias cerradas", (double) cerradas, "cantidad"));

        long vencidas = incidenciaRepository.countByEstado("VENCIDA");
        indicadores.add(new IndicadorDTO("Incidencias vencidas (SLA)", (double) vencidas, "cantidad"));

        double cumplimientoSla = total > 0
            ? Math.round(((double) (total - vencidas) / total) * 100.0 * 100.0) / 100.0
            : 100.0;
        indicadores.add(new IndicadorDTO("Cumplimiento SLA", cumplimientoSla, "porcentaje"));

        long ordenes = ordenTrabajoRepository.count();
        indicadores.add(new IndicadorDTO("Ordenes de trabajo", (double) ordenes, "cantidad"));

        return indicadores;
    }

    public byte[] exportarReportePDF(String tipo, String periodo) {
        try (ByteArrayOutputStream salida = new ByteArrayOutputStream()) {
            Document documento = new Document(PageSize.A4, 36, 36, 54, 36);
            PdfWriter.getInstance(documento, salida);
            documento.open();

            Font titulo = FontFactory.getFont(FontFactory.HELVETICA_BOLD, 18);
            Font subtitulo = FontFactory.getFont(FontFactory.HELVETICA, 11);
            Font encabezado = FontFactory.getFont(FontFactory.HELVETICA_BOLD, 10, java.awt.Color.WHITE);

            Paragraph pTitulo = new Paragraph("SIGIO - Reporte de " + tipo, titulo);
            pTitulo.setAlignment(Element.ALIGN_CENTER);
            documento.add(pTitulo);

            Paragraph pMeta = new Paragraph(
                "Periodo: " + (periodo == null || periodo.isBlank() ? "Todos" : periodo)
                    + "   |   Generado: "
                    + LocalDateTime.now().format(DateTimeFormatter.ofPattern("dd/MM/yyyy HH:mm")),
                subtitulo);
            pMeta.setAlignment(Element.ALIGN_CENTER);
            pMeta.setSpacingAfter(18);
            documento.add(pMeta);

            PdfPTable tabla = new PdfPTable(3);
            tabla.setWidthPercentage(100);
            tabla.setWidths(new float[]{4f, 2f, 2f});

            for (String columna : new String[]{"Metrica", "Valor", "Unidad"}) {
                PdfPCell celda = new PdfPCell(new Phrase(columna, encabezado));
                celda.setBackgroundColor(new java.awt.Color(15, 98, 254));
                celda.setHorizontalAlignment(Element.ALIGN_CENTER);
                celda.setPadding(6);
                tabla.addCell(celda);
            }

            for (IndicadorDTO indicador : indicadoresGenerales()) {
                tabla.addCell(celda(indicador.getMetrica(), Element.ALIGN_LEFT));
                tabla.addCell(celda(String.valueOf(indicador.getValor()), Element.ALIGN_RIGHT));
                tabla.addCell(celda(indicador.getUnidad(), Element.ALIGN_CENTER));
            }

            documento.add(tabla);
            documento.add(new Paragraph(
                "\nDocumento generado automaticamente por el sistema SIGIO - SEDAPAL.",
                subtitulo));

            documento.close();
            return salida.toByteArray();
        } catch (Exception e) {
            throw new IllegalStateException("No se pudo generar el reporte PDF", e);
        }
    }

    private PdfPCell celda(String texto, int alineacion) {
        PdfPCell celda = new PdfPCell(new Phrase(texto,
            FontFactory.getFont(FontFactory.HELVETICA, 10)));
        celda.setHorizontalAlignment(alineacion);
        celda.setPadding(6);
        return celda;
    }
}
