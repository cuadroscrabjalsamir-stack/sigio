package com.sedapal.sigio.negocio.dto;

import jakarta.validation.constraints.*;
import lombok.Data;
import java.math.BigDecimal;

@Data
public class MaterialDTO {
    private Long id;

    @NotBlank(message = "El codigo es obligatorio")
    @Size(max = 50)
    private String codigo;

    @NotBlank(message = "El nombre es obligatorio")
    @Size(max = 100)
    private String nombre;

    @NotBlank(message = "La unidad de medida es obligatoria")
    @Size(max = 50)
    private String unidadMedida;

    @Min(0)
    private Integer stockActual = 0;

    @Min(0)
    private Integer stockMinimo = 0;

    private BigDecimal costoUnitario;

    private Boolean activo = true;
}
