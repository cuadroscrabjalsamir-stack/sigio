package com.sedapal.sigio.negocio.dto;

import jakarta.validation.constraints.NotBlank;
import lombok.Data;

@Data
public class NotificacionPruebaRequest {

    @NotBlank(message = "El contacto es obligatorio")
    private String contacto;

    private String canal = "APP";

    private String evento = "PRUEBA";

    private String mensaje = "Notificacion de prueba SIGIO";
}
