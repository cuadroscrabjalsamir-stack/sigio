package com.sedapal.sigio.persistencia.entidad;

import jakarta.persistence.*;
import lombok.Getter;
import lombok.Setter;
import lombok.EqualsAndHashCode;
import java.time.LocalDateTime;

@Entity
@Table(name = "orden_trabajo")
@Getter @Setter
@EqualsAndHashCode(onlyExplicitlyIncluded = true)
public class OrdenTrabajo {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    @EqualsAndHashCode.Include
    private Long id;

    @Column(name = "numero_orden", unique = true, nullable = false, length = 30)
    private String numeroOrden;

    @OneToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "incidencia_id", nullable = false, unique = true)
    private Incidencia incidencia;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "cuadrilla_id")
    private Cuadrilla cuadrilla;

    @Column(nullable = false, length = 30)
    private String estado = "PENDIENTE";

    @Column(name = "porcentaje_avance", nullable = false)
    private Integer porcentajeAvance = 0;

    @Column(columnDefinition = "TEXT")
    private String solucionAplicada;

    @Column(columnDefinition = "TEXT")
    private String observaciones;

    @Column(name = "fecha_creacion", nullable = false)
    private LocalDateTime fechaCreacion;

    @Column(name = "fecha_inicio")
    private LocalDateTime fechaInicio;

    @Column(name = "fecha_fin")
    private LocalDateTime fechaFin;

    @Version
    @Column(nullable = false)
    private Long version;
}
