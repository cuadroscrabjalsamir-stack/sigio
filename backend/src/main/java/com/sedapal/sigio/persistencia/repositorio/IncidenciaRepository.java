package com.sedapal.sigio.persistencia.repositorio;

import com.sedapal.sigio.persistencia.entidad.Incidencia;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;
import java.util.List;
import java.util.Optional;

@Repository
public interface IncidenciaRepository extends JpaRepository<Incidencia, Long> {

    Optional<Incidencia> findByCodigoTicket(String codigoTicket);

    List<Incidencia> findByEstado(String estado);

    List<Incidencia> findByZonaIdAndEstado(Long zonaId, String estado);

    @Query("SELECT i FROM Incidencia i WHERE i.estado = :estado AND i.fechaLimiteSla < :ahora")
    List<Incidencia> findVencidas(@Param("estado") String estado, @Param("ahora") java.time.LocalDateTime ahora);

    Page<Incidencia> findByEstado(String estado, Pageable pageable);

    Page<Incidencia> findByZonaId(Long zonaId, Pageable pageable);

    Page<Incidencia> findByCiudadanoId(Long ciudadanoId, Pageable pageable);

    boolean existsByCodigoTicket(String codigoTicket);

    Long countByCodigoTicketStartingWith(String prefix);

    long countByEstado(String estado);
}
