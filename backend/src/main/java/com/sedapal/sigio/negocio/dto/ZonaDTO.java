package com.sedapal.sigio.negocio.dto;

import jakarta.validation.constraints.*;
import lombok.Data;

@Data
public class ZonaDTO {
    private Long id;

    @NotBlank(message = "El codigo es obligatorio")
    @Size(max = 50)
    private String codigo;

    @NotBlank(message = "El nombre es obligatorio")
    @Size(max = 100)
    private String nombre;

    @Size(max = 100)
    private String sector;

    @Size(max = 100)
    private String distrito;

    private Double latitud;
    private Double longitud;

    private Boolean esCritica = false;
    private Boolean activo = true;
}
