package com.sedapal.sigio.negocio.dto;

import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.time.LocalDateTime;

@Data
@NoArgsConstructor
@AllArgsConstructor
public class HistorialEstadoDTO {
    private Long id;
    private Long incidenciaId;
    private String estadoAnterior;
    private String estadoNuevo;
    private String motivo;
    private Long usuarioId;
    private String usuarioNombre;
    private LocalDateTime fechaHora;
}
