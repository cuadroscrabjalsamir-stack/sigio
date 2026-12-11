package com.sedapal.sigio.persistencia.repositorio;

import com.sedapal.sigio.persistencia.entidad.Rol;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;
import java.util.Optional;

@Repository
public interface RolRepository extends JpaRepository<Rol, Long> {
    Optional<Rol> findByCodigo(String codigo);
    boolean existsByCodigo(String codigo);
}
