package com.sedapal.sigio.negocio.dto;

import jakarta.validation.constraints.*;
import lombok.Data;

@Data
public class RegistroAvanceRequest {
    @NotNull(message = "El porcentaje de avance es obligatorio")
    @Min(0) @Max(100)
    private Integer porcentajeAvance;

    @NotBlank(message = "Las actividades ejecutadas son obligatorias")
    @Size(max = 2000)
    private String actividadesEjecutadas;

    @NotBlank(message = "La descripcion de la solucion es obligatoria")
    @Size(max = 2000)
    private String descripcionSolucion;
}
