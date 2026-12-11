package com.sedapal.sigio.negocio.dto;

import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;
import lombok.Data;

@Data
public class AprobarCierreRequest {
    @NotNull(message = "La aprobacion es obligatoria")
    private Boolean aprobada;

    @Size(max = 1000)
    private String observaciones;
}
