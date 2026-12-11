package com.sedapal.sigio.persistencia.entidad;

import jakarta.persistence.Embeddable;
import lombok.EqualsAndHashCode;
import lombok.Getter;
import lombok.Setter;
import java.io.Serializable;

@Embeddable
@Getter @Setter
@EqualsAndHashCode
public class DetalleMaterialId implements Serializable {

    private Long ordenId;
    private Long materialId;
}
