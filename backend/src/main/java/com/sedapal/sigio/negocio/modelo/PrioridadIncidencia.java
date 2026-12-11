package com.sedapal.sigio.negocio.modelo;

/**
 * Niveles de prioridad con su SLA en horas.
 */
public enum PrioridadIncidencia {
    ALTA(4),   // rotura de matriz / aniego
    MEDIA(12), // falta de agua sectorial
    BAJA(24);  // otros

    private final int slaHoras;

    PrioridadIncidencia(int slaHoras) {
        this.slaHoras = slaHoras;
    }

    public int getSlaHoras() {
        return slaHoras;
    }
}
