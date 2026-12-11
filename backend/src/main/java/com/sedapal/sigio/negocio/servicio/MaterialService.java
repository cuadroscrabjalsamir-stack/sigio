package com.sedapal.sigio.negocio.servicio;

import com.sedapal.sigio.negocio.dto.DetalleMaterialDTO;
import com.sedapal.sigio.negocio.dto.MaterialDTO;
import com.sedapal.sigio.persistencia.entidad.DetalleMaterial;
import com.sedapal.sigio.persistencia.entidad.DetalleMaterialId;
import com.sedapal.sigio.persistencia.entidad.Material;
import com.sedapal.sigio.persistencia.entidad.OrdenTrabajo;
import com.sedapal.sigio.persistencia.repositorio.DetalleMaterialRepository;
import com.sedapal.sigio.persistencia.repositorio.MaterialRepository;
import com.sedapal.sigio.persistencia.repositorio.OrdenTrabajoRepository;
import jakarta.persistence.EntityNotFoundException;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import java.time.LocalDateTime;
import java.util.List;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
@Transactional(readOnly = true)
public class MaterialService {

    private final MaterialRepository materialRepository;
    private final OrdenTrabajoRepository ordenTrabajoRepository;
    private final DetalleMaterialRepository detalleMaterialRepository;

    public List<MaterialDTO> listar() {
        return materialRepository.findAll().stream().map(this::toDTO).collect(Collectors.toList());
    }

    public MaterialDTO obtener(Long id) {
        Material m = materialRepository.findById(id).orElseThrow(() -> new EntityNotFoundException("Material no encontrado"));
        return toDTO(m);
    }

    @Transactional
    public MaterialDTO crear(MaterialDTO dto) {
        Material m = new Material();
        m.setCodigo(dto.getCodigo());
        m.setNombre(dto.getNombre());
        m.setUnidadMedida(dto.getUnidadMedida());
        m.setStockActual(dto.getStockActual() != null ? dto.getStockActual() : 0);
        m.setStockMinimo(dto.getStockMinimo() != null ? dto.getStockMinimo() : 0);
        m.setCostoUnitario(dto.getCostoUnitario());
        m.setActivo(dto.getActivo() != null && dto.getActivo());
        m.setFechaCreacion(LocalDateTime.now());
        return toDTO(materialRepository.save(m));
    }

    @Transactional
    public MaterialDTO actualizar(Long id, MaterialDTO dto) {
        Material m = materialRepository.findById(id).orElseThrow(() -> new EntityNotFoundException("Material no encontrado"));
        m.setNombre(dto.getNombre());
        m.setUnidadMedida(dto.getUnidadMedida());
        m.setStockActual(dto.getStockActual() != null ? dto.getStockActual() : 0);
        m.setStockMinimo(dto.getStockMinimo() != null ? dto.getStockMinimo() : 0);
        m.setCostoUnitario(dto.getCostoUnitario());
        m.setActivo(dto.getActivo() != null && dto.getActivo());
        return toDTO(materialRepository.save(m));
    }

    @Transactional
    public void eliminar(Long id) {
        materialRepository.deleteById(id);
    }

    public List<MaterialDTO> listarStockBajo() {
        return materialRepository.findStockBajo().stream()
            .map(this::toDTO).collect(Collectors.toList());
    }

    @Transactional
    public void registrarMaterialEnOrden(Long ordenId, DetalleMaterialDTO dto) {
        OrdenTrabajo orden = ordenTrabajoRepository.findById(ordenId)
            .orElseThrow(() -> new EntityNotFoundException("Orden de trabajo no encontrada"));
        Material material = materialRepository.findById(dto.getMaterialId())
            .orElseThrow(() -> new EntityNotFoundException("Material no encontrado"));

        int cantidad = dto.getCantidad() != null ? dto.getCantidad() : 1;
        int stock = material.getStockActual() != null ? material.getStockActual() : 0;
        if (stock < cantidad) {
            throw new IllegalArgumentException(
                "Stock insuficiente para el material " + material.getCodigo()
                + " (disponible: " + stock + ", solicitado: " + cantidad + ")");
        }
        material.setStockActual(stock - cantidad);
        materialRepository.save(material);

        DetalleMaterial detalle = new DetalleMaterial();
        DetalleMaterialId id = new DetalleMaterialId();
        id.setOrdenId(ordenId);
        id.setMaterialId(material.getId());
        detalle.setId(id);
        detalle.setOrden(orden);
        detalle.setMaterial(material);
        detalle.setCantidad(cantidad);
        detalle.setFechaRegistro(LocalDateTime.now());
        detalleMaterialRepository.save(detalle);
    }

    private MaterialDTO toDTO(Material m) {
        MaterialDTO dto = new MaterialDTO();
        dto.setId(m.getId());
        dto.setCodigo(m.getCodigo());
        dto.setNombre(m.getNombre());
        dto.setUnidadMedida(m.getUnidadMedida());
        dto.setStockActual(m.getStockActual());
        dto.setStockMinimo(m.getStockMinimo());
        dto.setCostoUnitario(m.getCostoUnitario());
        dto.setActivo(m.getActivo());
        return dto;
    }
}
