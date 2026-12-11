package com.sedapal.sigio.negocio.dto;

import jakarta.validation.constraints.NotNull;
import lombok.Data;

@Data
public class AsignarCuadrillaRequest {
    @NotNull(message = "La incidencia es obligatoria")
    private Long incidenciaId;

    @NotNull(message = "La cuadrilla es obligatoria")
    private Long cuadrillaId;
}