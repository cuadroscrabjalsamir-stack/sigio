package com.sedapal.sigio.negocio.dto;

import jakarta.validation.constraints.*;
import lombok.Data;

@Data
public class RegistrarIncidenciaRequest {
    @NotNull(message = "El ciudadano es obligatorio")
    private Long ciudadanoId;

    @NotNull(message = "La zona es obligatoria")
    private Long zonaId;

    @NotBlank(message = "El tipo de incidencia es obligatorio")
    @Size(max = 100)
    private String tipo;

    @NotBlank(message = "La descripcion es obligatoria")
    @Size(max = 2000)
    private String descripcion;

    private Double latitud;
    private Double longitud;
}
