package com.sedapal.sigio.negocio.dto;

import jakarta.validation.constraints.*;
import lombok.Data;

@Data
public class RegistroCiudadanoDTO {
    @NotBlank(message = "El numero de documento es obligatorio")
    @Size(max = 20)
    private String numDocumento;

    @NotBlank(message = "Los nombres son obligatorios")
    @Size(max = 100)
    private String nombres;

    @Size(max = 100)
    private String apellidos;

    @NotBlank(message = "El usuario es obligatorio")
    @Size(max = 100)
    private String username;

    @NotBlank(message = "El email es obligatorio")
    @Email
    @Size(max = 255)
    private String email;

    @Size(max = 50)
    private String telefono;

    @NotBlank(message = "La contrasena es obligatoria")
    @Size(max = 255)
    private String password;
}
