package com.sedapal.sigio.negocio.dto;

import jakarta.validation.constraints.*;
import lombok.Data;

@Data
public class CuadrillaDTO {
    private Long id;

    @NotBlank(message = "El codigo es obligatorio")
    @Size(max = 50)
    private String codigo;

    @NotBlank(message = "El nombre es obligatorio")
    @Size(max = 100)
    private String nombre;

    @NotBlank(message = "El turno es obligatorio")
    @Size(max = 50)
    private String turno;

    @NotNull(message = "La zona es obligatoria")
    private Long zonaId;

    @Size(max = 100)
    private String especialidad;

    @Min(1)
    private Integer capacidadMaxima = 1;

    private Boolean activo = true;
}
