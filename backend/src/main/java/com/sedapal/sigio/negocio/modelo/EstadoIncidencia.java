package com.sedapal.sigio.negocio.modelo;

/**
 * Estados canonicos de la incidencia, unificados segun el plan de implementacion SIGIO.
 */
public enum EstadoIncidencia {
    REGISTRADA,
    ASIGNADA,
    EN_PROCESO,
    EN_REVISION,
    CERRADA,
    VENCIDA
}
