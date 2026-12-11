package com.sedapal.sigio.persistencia.entidad;

import jakarta.persistence.*;
import lombok.Getter;
import lombok.Setter;
import lombok.EqualsAndHashCode;
import java.time.LocalDateTime;

@Entity
@Table(name = "acta_cierre")
@Getter @Setter
@EqualsAndHashCode(onlyExplicitlyIncluded = true)
public class ActaCierre {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    @EqualsAndHashCode.Include
    private Long id;

    @OneToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "orden_id", nullable = false, unique = true)
    private OrdenTrabajo orden;

    @Column(columnDefinition = "TEXT")
    private String descripcionSolucion;

    @Column(columnDefinition = "TEXT")
    private String observaciones;

    @Column(name = "firma_digital_base64", columnDefinition = "TEXT")
    private String firmaDigitalBase64;

    @Column(name = "nombre_firmante", length = 200)
    private String nombreFirmante;

    @Column(name = "documento_firmante", length = 50)
    private String documentoFirmante;

    @Column(name = "conformidad", nullable = false)
    private Boolean conformidad = false;

    @Column(nullable = false, length = 30)
    private String estado = "PENDIENTE";

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "aprobada_por")
    private Usuario aprobadaPor;

    @Column(name = "fecha_aprobacion")
    private LocalDateTime fechaAprobacion;

    @Column(name = "fecha_creacion", nullable = false)
    private LocalDateTime fechaCreacion;
}
