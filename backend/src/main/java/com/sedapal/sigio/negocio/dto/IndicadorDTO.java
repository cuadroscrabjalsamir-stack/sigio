package com.sedapal.sigio.negocio.dto;

import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@NoArgsConstructor
@AllArgsConstructor
public class IndicadorDTO {
    private String metrica;
    private Double valor;
    private String unidad;
}
