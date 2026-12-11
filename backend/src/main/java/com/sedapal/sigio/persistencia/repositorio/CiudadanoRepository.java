package com.sedapal.sigio.persistencia.repositorio;

import com.sedapal.sigio.persistencia.entidad.Ciudadano;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;
import java.util.Optional;

@Repository
public interface CiudadanoRepository extends JpaRepository<Ciudadano, Long> {
    Optional<Ciudadano> findByNumDocumento(String numDocumento);
    Optional<Ciudadano> findByUsuarioId(Long usuarioId);
    Optional<Ciudadano> findFirstByEmailIgnoreCase(String email);
}
