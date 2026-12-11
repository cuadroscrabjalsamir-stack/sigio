package com.sedapal.sigio.persistencia.repositorio;

import com.sedapal.sigio.persistencia.entidad.Cuadrilla;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;
import java.util.List;
import java.util.Optional;

@Repository
public interface CuadrillaRepository extends JpaRepository<Cuadrilla, Long> {

    Optional<Cuadrilla> findByCodigo(String codigo);

    List<Cuadrilla> findByZonaIdAndActivoTrue(Long zonaId);

    List<Cuadrilla> findByActivoTrue();
}
