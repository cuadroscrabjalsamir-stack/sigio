package com.sedapal.sigio.negocio.dto;

import jakarta.validation.constraints.*;
import lombok.Data;

@Data
public class TecnicoDTO {
    private Long id;

    @NotBlank(message = "El documento es obligatorio")
    @Size(max = 20)
    private String documento;

    @NotBlank(message = "Los nombres son obligatorios")
    @Size(max = 100)
    private String nombres;

    @Size(max = 100)
    private String apellidos;

    @Size(max = 100)
    private String especialidad;

    @Size(max = 50)
    private String telefono;

    private Long cuadrillaId;

    private Boolean activo = true;
}
