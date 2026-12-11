package com.sedapal.sigio.persistencia.repositorio;

import com.sedapal.sigio.persistencia.entidad.ActaCierre;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;
import java.util.List;
import java.util.Optional;

@Repository
public interface ActaCierreRepository extends JpaRepository<ActaCierre, Long> {

    Optional<ActaCierre> findByOrdenId(Long ordenId);

    List<ActaCierre> findByEstado(String estado);
}
