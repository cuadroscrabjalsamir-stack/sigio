package com.sedapal.sigio.persistencia.entidad;

import jakarta.persistence.*;
import lombok.Getter;
import lombok.Setter;
import lombok.EqualsAndHashCode;
import java.time.LocalDateTime;

@Entity
@Table(name = "detalle_material")
@Getter @Setter
@EqualsAndHashCode(onlyExplicitlyIncluded = true)
public class DetalleMaterial {

    @EmbeddedId
    @EqualsAndHashCode.Include
    private DetalleMaterialId id;

    @Column(nullable = false)
    private Integer cantidad;

    @Column(name = "fecha_registro", nullable = false)
    private LocalDateTime fechaRegistro;

    @ManyToOne(fetch = FetchType.LAZY)
    @MapsId("ordenId")
    @JoinColumn(name = "orden_id")
    private OrdenTrabajo orden;

    @ManyToOne(fetch = FetchType.LAZY)
    @MapsId("materialId")
    @JoinColumn(name = "material_id")
    private Material material;
}
