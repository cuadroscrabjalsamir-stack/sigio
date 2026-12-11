package com.sedapal.sigio.negocio.dto;

import lombok.Data;

@Data
public class PaginaDTO<T> {
    private Long total;
    private Integer pagina;
    private Integer tamaño;
    private Integer totalPaginas;
    private T contenido;
}
