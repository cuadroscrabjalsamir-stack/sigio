package com.sedapal.sigio.negocio.servicio;

import com.sedapal.sigio.negocio.dto.ZonaDTO;
import com.sedapal.sigio.persistencia.entidad.Zona;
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
public class ZonaService {

    private final ZonaRepository zonaRepository;

    public List<ZonaDTO> listar() {
        return zonaRepository.findAll().stream().map(this::toDTO).collect(Collectors.toList());
    }

    public ZonaDTO obtener(Long id) {
        Zona z = zonaRepository.findById(id).orElseThrow(() -> new EntityNotFoundException("Zona no encontrada"));
        return toDTO(z);
    }

    @Transactional
    public ZonaDTO crear(ZonaDTO dto) {
        Zona z = new Zona();
        z.setCodigo(dto.getCodigo());
        z.setNombre(dto.getNombre());
        z.setSector(dto.getSector());
        z.setDistrito(dto.getDistrito());
        z.setLatitud(dto.getLatitud());
        z.setLongitud(dto.getLongitud());
        z.setEsCritica(dto.getEsCritica() != null && dto.getEsCritica());
        z.setActivo(dto.getActivo() != null && dto.getActivo());
        z.setFechaCreacion(java.time.LocalDateTime.now());
        return toDTO(zonaRepository.save(z));
    }

    @Transactional
    public ZonaDTO actualizar(Long id, ZonaDTO dto) {
        Zona z = zonaRepository.findById(id).orElseThrow(() -> new EntityNotFoundException("Zona no encontrada"));
        z.setNombre(dto.getNombre());
        z.setSector(dto.getSector());
        z.setDistrito(dto.getDistrito());
        z.setLatitud(dto.getLatitud());
        z.setLongitud(dto.getLongitud());
        z.setEsCritica(dto.getEsCritica() != null && dto.getEsCritica());
        z.setActivo(dto.getActivo() != null && dto.getActivo());
        return toDTO(zonaRepository.save(z));
    }

    @Transactional
    public void eliminar(Long id) {
        zonaRepository.deleteById(id);
    }

    private ZonaDTO toDTO(Zona z) {
        ZonaDTO dto = new ZonaDTO();
        dto.setId(z.getId());
        dto.setCodigo(z.getCodigo());
        dto.setNombre(z.getNombre());
        dto.setSector(z.getSector());
        dto.setDistrito(z.getDistrito());
        dto.setLatitud(z.getLatitud());
        dto.setLongitud(z.getLongitud());
        dto.setEsCritica(z.getEsCritica());
        dto.setActivo(z.getActivo());
        return dto;
    }
}
