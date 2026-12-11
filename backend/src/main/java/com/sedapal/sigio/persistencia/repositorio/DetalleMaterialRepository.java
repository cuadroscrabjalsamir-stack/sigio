package com.sedapal.sigio.persistencia.repositorio;

import com.sedapal.sigio.persistencia.entidad.DetalleMaterial;
import com.sedapal.sigio.persistencia.entidad.DetalleMaterialId;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;
import java.util.List;

@Repository
public interface DetalleMaterialRepository extends JpaRepository<DetalleMaterial, DetalleMaterialId> {

    List<DetalleMaterial> findByOrdenId(Long ordenId);
}
