package com.sedapal.sigio.negocio.servicio;

import com.sedapal.sigio.negocio.dto.CiudadanoDTO;
import com.sedapal.sigio.persistencia.entidad.Ciudadano;
import com.sedapal.sigio.persistencia.entidad.Usuario;
import com.sedapal.sigio.persistencia.repositorio.CiudadanoRepository;
import com.sedapal.sigio.persistencia.repositorio.UsuarioRepository;
import jakarta.persistence.EntityNotFoundException;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;
import java.util.List;
import java.util.Optional;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
@Transactional(readOnly = true)
public class CiudadanoService {

    private final CiudadanoRepository ciudadanoRepository;
    private final UsuarioRepository usuarioRepository;

    public List<CiudadanoDTO> listar() {
        return ciudadanoRepository.findAll().stream().map(this::toDTO).collect(Collectors.toList());
    }

    public CiudadanoDTO obtener(Long id) {
        return toDTO(ciudadanoRepository.findById(id)
            .orElseThrow(() -> new EntityNotFoundException("Ciudadano no encontrado")));
    }

    public CiudadanoDTO buscarPorDocumento(String numDocumento) {
        return toDTO(ciudadanoRepository.findByNumDocumento(numDocumento)
            .orElseThrow(() -> new EntityNotFoundException("Ciudadano no encontrado")));
    }

    /**
     * Devuelve el ciudadano vinculado a la cuenta autenticada. Si el vinculo aun no
     * existe se intenta recuperar por correo electronico y se persiste para futuras
     * consultas.
     */
    @Transactional
    public CiudadanoDTO obtenerDelUsuario(String username) {
        Usuario usuario = usuarioRepository.findByUsername(username)
            .orElseThrow(() -> new EntityNotFoundException("Usuario autenticado no encontrado"));

        Optional<Ciudadano> encontrado = ciudadanoRepository.findByUsuarioId(usuario.getId());
        if (encontrado.isEmpty() && usuario.getEmail() != null && !usuario.getEmail().isBlank()) {
            encontrado = ciudadanoRepository.findFirstByEmailIgnoreCase(usuario.getEmail());
        }

        Ciudadano ciudadano = encontrado
            .orElseThrow(() -> new EntityNotFoundException(
                "No existe un ciudadano vinculado a la cuenta " + username));

        if (ciudadano.getUsuario() == null) {
            ciudadano.setUsuario(usuario);
            ciudadano = ciudadanoRepository.save(ciudadano);
        }
        return toDTO(ciudadano);
    }

    @Transactional
    public CiudadanoDTO crear(CiudadanoDTO dto) {
        ciudadanoRepository.findByNumDocumento(dto.getNumDocumento()).ifPresent(c -> {
            throw new IllegalStateException("Ya existe un ciudadano con ese documento");
        });
        Ciudadano c = new Ciudadano();
        aplicar(c, dto);
        c.setFechaRegistro(LocalDateTime.now());
        return toDTO(ciudadanoRepository.save(c));
    }

    @Transactional
    public CiudadanoDTO actualizar(Long id, CiudadanoDTO dto) {
        Ciudadano c = ciudadanoRepository.findById(id)
            .orElseThrow(() -> new EntityNotFoundException("Ciudadano no encontrado"));
        aplicar(c, dto);
        return toDTO(ciudadanoRepository.save(c));
    }

    @Transactional
    public void eliminar(Long id) {
        if (!ciudadanoRepository.existsById(id)) {
            throw new EntityNotFoundException("Ciudadano no encontrado");
        }
        ciudadanoRepository.deleteById(id);
    }

    private void aplicar(Ciudadano c, CiudadanoDTO dto) {
        c.setNumDocumento(dto.getNumDocumento());
        c.setNombres(dto.getNombres());
        c.setApellidos(dto.getApellidos());
        c.setTelefono(dto.getTelefono());
        c.setEmail(dto.getEmail());
        c.setDireccion(dto.getDireccion());
    }

    private CiudadanoDTO toDTO(Ciudadano c) {
        CiudadanoDTO dto = new CiudadanoDTO();
        dto.setId(c.getId());
        dto.setNumDocumento(c.getNumDocumento());
        dto.setNombres(c.getNombres());
        dto.setApellidos(c.getApellidos());
        dto.setTelefono(c.getTelefono());
        dto.setEmail(c.getEmail());
        dto.setDireccion(c.getDireccion());
        return dto;
    }
}
