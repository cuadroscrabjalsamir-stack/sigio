package com.sedapal.sigio.negocio.dto;

import lombok.Data;
import java.time.LocalDateTime;

@Data
public class ActaCierreDTO {
    private Long id;
    private Long ordenId;
    private Long incidenciaId;
    private String descripcionSolucion;
    private String observaciones;
    private String firmaDigitalBase64;
    private String nombreFirmante;
    private String documentoFirmante;
    private Boolean conformidad;
    private String estado;
    private String aprobadaPor;
    private LocalDateTime fechaAprobacion;
    private LocalDateTime fechaCreacion;
}
