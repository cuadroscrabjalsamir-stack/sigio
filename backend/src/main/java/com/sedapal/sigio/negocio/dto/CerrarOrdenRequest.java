package com.sedapal.sigio.negocio.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;
import lombok.Data;

@Data
public class CerrarOrdenRequest {
    @NotBlank(message = "La descripcion de la solucion es obligatoria")
    @Size(max = 2000)
    private String descripcionSolucion;

    @Size(max = 1000)
    private String observaciones;

    private String firmaDigitalBase64;
    private String nombreFirmante;
    private String documentoFirmante;
    private Boolean conformidad = false;
}
