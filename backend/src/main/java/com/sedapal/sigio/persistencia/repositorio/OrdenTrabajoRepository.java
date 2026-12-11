package com.sedapal.sigio.persistencia.repositorio;

import com.sedapal.sigio.persistencia.entidad.OrdenTrabajo;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;
import java.util.List;
import java.util.Optional;

@Repository
public interface OrdenTrabajoRepository extends JpaRepository<OrdenTrabajo, Long> {

    Optional<OrdenTrabajo> findByNumeroOrden(String numeroOrden);

    Optional<OrdenTrabajo> findByIncidenciaId(Long incidenciaId);

    List<OrdenTrabajo> findByEstado(String estado);

    List<OrdenTrabajo> findByCuadrillaId(Long cuadrillaId);

    @Query("SELECT o FROM OrdenTrabajo o WHERE o.cuadrilla IS NULL AND o.estado = 'PENDIENTE'")
    List<OrdenTrabajo> findSinCuadrillaPendientes();

    Page<OrdenTrabajo> findByEstado(String estado, Pageable pageable);

    Long countByNumeroOrdenStartingWith(String prefix);
}
