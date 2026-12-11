package com.sedapal.sigio.negocio.dto;

import jakarta.validation.constraints.*;
import lombok.Data;
import java.time.LocalDateTime;

@Data
public class OrdenTrabajoDTO {
    private Long id;
    private String numeroOrden;
    private Long incidenciaId;
    private Long cuadrillaId;
    private String estado;
    private Integer porcentajeAvance;
    private String solucionAplicada;
    private String observaciones;
    private LocalDateTime fechaCreacion;
    private LocalDateTime fechaInicio;
    private LocalDateTime fechaFin;
}
