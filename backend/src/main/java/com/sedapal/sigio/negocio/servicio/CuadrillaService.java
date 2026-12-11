package com.sedapal.sigio.negocio.servicio;

import com.sedapal.sigio.negocio.dto.CuadrillaDTO;
import com.sedapal.sigio.persistencia.entidad.Cuadrilla;
import com.sedapal.sigio.persistencia.repositorio.CuadrillaRepository;
import com.sedapal.sigio.persistencia.repositorio.ZonaRepository;
import jakarta.persistence.EntityNotFoundException;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import java.util.List;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
@Transactional(readOnly = true)
public class CuadrillaService {

    private final CuadrillaRepository cuadrillaRepository;
    private final ZonaRepository zonaRepository;

    public List<CuadrillaDTO> listar() {
        return cuadrillaRepository.findAll().stream().map(this::toDTO).collect(Collectors.toList());
    }

    public CuadrillaDTO obtener(Long id) {
        Cuadrilla c = cuadrillaRepository.findById(id).orElseThrow(() -> new EntityNotFoundException("Cuadrilla no encontrada"));
        return toDTO(c);
    }

    public List<CuadrillaDTO> listarDisponiblesPorZona(Long zonaId) {
        return cuadrillaRepository.findByZonaIdAndActivoTrue(zonaId).stream()
            .map(this::toDTO).collect(Collectors.toList());
    }

    @Transactional
    public CuadrillaDTO crear(CuadrillaDTO dto) {
        Cuadrilla c = new Cuadrilla();
        c.setCodigo(dto.getCodigo());
        c.setNombre(dto.getNombre());
        c.setTurno(dto.getTurno());
        if (dto.getZonaId() != null) {
            c.setZona(zonaRepository.findById(dto.getZonaId())
                .orElseThrow(() -> new EntityNotFoundException("Zona no encontrada")));
        }
        c.setEspecialidad(dto.getEspecialidad());
        c.setCapacidadMaxima(dto.getCapacidadMaxima() != null ? dto.getCapacidadMaxima() : 1);
        c.setActivo(dto.getActivo() != null && dto.getActivo());
        c.setFechaCreacion(java.time.LocalDateTime.now());
        return toDTO(cuadrillaRepository.save(c));
    }

    @Transactional
    public CuadrillaDTO actualizar(Long id, CuadrillaDTO dto) {
        Cuadrilla c = cuadrillaRepository.findById(id).orElseThrow(() -> new EntityNotFoundException("Cuadrilla no encontrada"));
        c.setNombre(dto.getNombre());
        c.setTurno(dto.getTurno());
        if (dto.getZonaId() != null) {
            c.setZona(zonaRepository.findById(dto.getZonaId())
                .orElseThrow(() -> new EntityNotFoundException("Zona no encontrada")));
        } else {
            c.setZona(null);
        }
        c.setEspecialidad(dto.getEspecialidad());
        c.setCapacidadMaxima(dto.getCapacidadMaxima() != null ? dto.getCapacidadMaxima() : 1);
        c.setActivo(dto.getActivo() != null && dto.getActivo());
        return toDTO(cuadrillaRepository.save(c));
    }

    @Transactional
    public void eliminar(Long id) {
        cuadrillaRepository.deleteById(id);
    }

    private CuadrillaDTO toDTO(Cuadrilla c) {
        CuadrillaDTO dto = new CuadrillaDTO();
        dto.setId(c.getId());
        dto.setCodigo(c.getCodigo());
        dto.setNombre(c.getNombre());
        dto.setTurno(c.getTurno());
        dto.setZonaId(c.getZona() != null ? c.getZona().getId() : null);
        dto.setEspecialidad(c.getEspecialidad());
        dto.setCapacidadMaxima(c.getCapacidadMaxima());
        dto.setActivo(c.getActivo());
        return dto;
    }
}
