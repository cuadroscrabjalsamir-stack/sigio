package com.sedapal.sigio.negocio.dto;

import jakarta.validation.constraints.*;
import lombok.Data;
import java.time.LocalDateTime;

@Data
public class IncidenciaDTO {
    private Long id;
    private String codigoTicket;
    private Long ciudadanoId;
    private Long zonaId;
    private String tipo;
    @NotBlank(message = "La descripcion es obligatoria")
    @Size(max = 2000, message = "La descripcion no puede exceder 2000 caracteres")
    private String descripcion;
    private Double latitud;
    private Double longitud;
    private String prioridad;
    private String estado;
    private LocalDateTime fechaRegistro;
    private LocalDateTime fechaLimiteSla;
    private LocalDateTime fechaCierre;
    private String creadoPor;
}
