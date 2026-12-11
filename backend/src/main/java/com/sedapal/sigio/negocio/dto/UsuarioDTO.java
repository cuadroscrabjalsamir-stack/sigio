package com.sedapal.sigio.negocio.dto;

import jakarta.validation.constraints.*;
import lombok.Data;

@Data
public class UsuarioDTO {
    private Long id;

    @NotBlank(message = "El username es obligatorio")
    @Size(max = 100)
    private String username;

    @NotBlank(message = "El email es obligatorio")
    @Email
    @Size(max = 255)
    private String email;

    @Size(max = 255)
    private String password;

    @Size(max = 100)
    private String nombres;

    @Size(max = 100)
    private String apellidos;

    @Size(max = 50)
    private String telefono;

    @Size(max = 20)
    private String numDocumento;

    private Boolean activo = true;

    /** Codigo del rol a asignar (ADMIN, OPERADOR, COORDINADOR, JEFE_CUADRILLA, CIUDADANO, GERENCIA). */
    private String rol;
}
