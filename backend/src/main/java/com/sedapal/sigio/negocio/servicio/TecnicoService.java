package com.sedapal.sigio.negocio.servicio;

import com.sedapal.sigio.negocio.dto.TecnicoDTO;
import com.sedapal.sigio.persistencia.entidad.Tecnico;
import com.sedapal.sigio.persistencia.repositorio.CuadrillaRepository;
import com.sedapal.sigio.persistencia.repositorio.TecnicoRepository;
import jakarta.persistence.EntityNotFoundException;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import java.util.List;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
@Transactional(readOnly = true)
public class TecnicoService {

    private final TecnicoRepository tecnicoRepository;
    private final CuadrillaRepository cuadrillaRepository;

    public List<TecnicoDTO> listar() {
        return tecnicoRepository.findAll().stream().map(this::toDTO).collect(Collectors.toList());
    }

    public TecnicoDTO obtener(Long id) {
        Tecnico t = tecnicoRepository.findById(id).orElseThrow(() -> new EntityNotFoundException("Tecnico no encontrado"));
        return toDTO(t);
    }

    @Transactional
    public TecnicoDTO crear(TecnicoDTO dto) {
        Tecnico t = new Tecnico();
        t.setDocumento(dto.getDocumento());
        t.setNombres(dto.getNombres());
        t.setApellidos(dto.getApellidos());
        t.setEspecialidad(dto.getEspecialidad());
        t.setTelefono(dto.getTelefono());
        if (dto.getCuadrillaId() != null) {
            t.setCuadrilla(cuadrillaRepository.findById(dto.getCuadrillaId())
                .orElseThrow(() -> new EntityNotFoundException("Cuadrilla no encontrada")));
        }
        t.setActivo(dto.getActivo() != null && dto.getActivo());
        t.setFechaRegistro(java.time.LocalDateTime.now());
        return toDTO(tecnicoRepository.save(t));
    }

    @Transactional
    public TecnicoDTO actualizar(Long id, TecnicoDTO dto) {
        Tecnico t = tecnicoRepository.findById(id).orElseThrow(() -> new EntityNotFoundException("Tecnico no encontrado"));
        t.setNombres(dto.getNombres());
        t.setApellidos(dto.getApellidos());
        t.setEspecialidad(dto.getEspecialidad());
        t.setTelefono(dto.getTelefono());
        if (dto.getCuadrillaId() != null) {
            t.setCuadrilla(cuadrillaRepository.findById(dto.getCuadrillaId())
                .orElseThrow(() -> new EntityNotFoundException("Cuadrilla no encontrada")));
        } else {
            t.setCuadrilla(null);
        }
        t.setActivo(dto.getActivo() != null && dto.getActivo());
        return toDTO(tecnicoRepository.save(t));
    }

    @Transactional
    public void eliminar(Long id) {
        tecnicoRepository.deleteById(id);
    }

    private TecnicoDTO toDTO(Tecnico t) {
        TecnicoDTO dto = new TecnicoDTO();
        dto.setId(t.getId());
        dto.setDocumento(t.getDocumento());
        dto.setNombres(t.getNombres());
        dto.setApellidos(t.getApellidos());
        dto.setEspecialidad(t.getEspecialidad());
        dto.setTelefono(t.getTelefono());
        dto.setCuadrillaId(t.getCuadrilla() != null ? t.getCuadrilla().getId() : null);
        dto.setActivo(t.getActivo());
        return dto;
    }
}
