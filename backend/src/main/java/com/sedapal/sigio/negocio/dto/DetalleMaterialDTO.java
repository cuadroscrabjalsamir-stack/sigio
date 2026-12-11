package com.sedapal.sigio.negocio.dto;

import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotNull;
import lombok.Data;

@Data
public class DetalleMaterialDTO {
    @NotNull(message = "El material es obligatorio")
    private Long materialId;

    @NotNull(message = "La cantidad es obligatoria")
    @Min(1)
    private Integer cantidad;
}
