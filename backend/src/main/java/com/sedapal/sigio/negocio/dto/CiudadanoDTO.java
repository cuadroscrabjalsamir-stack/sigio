package com.sedapal.sigio.negocio.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;
import lombok.Data;

@Data
public class CiudadanoDTO {
    private Long id;

    @NotBlank(message = "El numero de documento es obligatorio")
    @Size(max = 20)
    private String numDocumento;

    @NotBlank(message = "Los nombres son obligatorios")
    @Size(max = 100)
    private String nombres;

    @Size(max = 100)
    private String apellidos;

    @Size(max = 50)
    private String telefono;

    @Size(max = 255)
    private String email;

    private String direccion;
}
