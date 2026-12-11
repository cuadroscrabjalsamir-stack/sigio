package com.sedapal.sigio.negocio.servicio;

import com.sedapal.sigio.negocio.dto.RegistroCiudadanoDTO;
import com.sedapal.sigio.negocio.dto.UsuarioDTO;
import com.sedapal.sigio.persistencia.entidad.Ciudadano;
import com.sedapal.sigio.persistencia.entidad.Rol;
import com.sedapal.sigio.persistencia.entidad.Usuario;
import com.sedapal.sigio.persistencia.repositorio.CiudadanoRepository;
import com.sedapal.sigio.persistencia.repositorio.RolRepository;
import com.sedapal.sigio.persistencia.repositorio.UsuarioRepository;
import com.sedapal.sigio.seguridad.PasswordEncoderUtil;
import jakarta.persistence.EntityNotFoundException;
import lombok.RequiredArgsConstructor;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import java.time.LocalDateTime;
import java.util.List;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
@Transactional(readOnly = true)
public class UsuarioService {

    private final UsuarioRepository usuarioRepository;
    private final CiudadanoRepository ciudadanoRepository;
    private final RolRepository rolRepository;
    private final PasswordEncoder passwordEncoder;

    public List<UsuarioDTO> listar() {
        return usuarioRepository.findAll().stream().map(this::toDTO).collect(Collectors.toList());
    }

    public UsuarioDTO obtener(Long id) {
        Usuario u = usuarioRepository.findById(id).orElseThrow(() -> new EntityNotFoundException("Usuario no encontrado"));
        return toDTO(u);
    }

    @Transactional
    public UsuarioDTO crear(UsuarioDTO dto) {
        if (usuarioRepository.existsByUsername(dto.getUsername())) {
            throw new IllegalArgumentException("El username ya existe");
        }
        if (usuarioRepository.existsByEmail(dto.getEmail())) {
            throw new IllegalArgumentException("El email ya existe");
        }
        if (dto.getNumDocumento() != null && !dto.getNumDocumento().trim().isEmpty()
            && ciudadanoRepository.findByNumDocumento(dto.getNumDocumento().trim()).isPresent()) {
            throw new IllegalArgumentException("El numero de documento ya esta registrado en el padron de ciudadanos");
        }
        Usuario u = new Usuario();
        u.setUsername(dto.getUsername());
        u.setEmail(dto.getEmail());
        u.setPasswordHash(passwordEncoder.encode(dto.getPassword()));
        u.setNombres(dto.getNombres());
        u.setApellidos(dto.getApellidos());
        u.setTelefono(dto.getTelefono());
        u.setActivo(dto.getActivo() != null && dto.getActivo());
        u.setFechaCreacion(LocalDateTime.now());
        asignarRol(u, dto.getRol(), true);
        Usuario saved = usuarioRepository.save(u);

        // Si el rol es CIUDADANO, crear automaticamente el registro en el padron de ciudadanos
        if ("CIUDADANO".equalsIgnoreCase(u.getRoles().stream().findFirst().map(Rol::getCodigo).orElse(null))) {
            Ciudadano c = new Ciudadano();
            c.setNumDocumento(dto.getNumDocumento() != null ? dto.getNumDocumento().trim() : "");
            c.setNombres(dto.getNombres());
            c.setApellidos(dto.getApellidos());
            c.setTelefono(dto.getTelefono());
            c.setEmail(dto.getEmail());
            c.setFechaRegistro(LocalDateTime.now());
            c.setUsuario(u);
            ciudadanoRepository.save(c);
        }

        return toDTO(saved);
    }

    @Transactional
    public UsuarioDTO registrarCiudadano(RegistroCiudadanoDTO dto) {
        if (usuarioRepository.existsByUsername(dto.getUsername())) {
            throw new IllegalArgumentException("El usuario ya existe");
        }
        if (usuarioRepository.existsByEmail(dto.getEmail())) {
            throw new IllegalArgumentException("El email ya existe");
        }
        if (ciudadanoRepository.findByNumDocumento(dto.getNumDocumento().trim()).isPresent()) {
            throw new IllegalArgumentException("El numero de documento ya esta registrado en el padron de ciudadanos");
        }
        UsuarioDTO usuarioDto = new UsuarioDTO();
        usuarioDto.setUsername(dto.getUsername());
        usuarioDto.setEmail(dto.getEmail());
        usuarioDto.setPassword(dto.getPassword());
        usuarioDto.setNombres(dto.getNombres());
        usuarioDto.setApellidos(dto.getApellidos());
        usuarioDto.setTelefono(dto.getTelefono());
        usuarioDto.setNumDocumento(dto.getNumDocumento());
        usuarioDto.setRol("CIUDADANO");
        usuarioDto.setActivo(true);
        return crear(usuarioDto);
    }

    @Transactional
    public UsuarioDTO actualizar(Long id, UsuarioDTO dto) {
        Usuario u = usuarioRepository.findById(id).orElseThrow(() -> new EntityNotFoundException("Usuario no encontrado"));
        u.setEmail(dto.getEmail());
        u.setNombres(dto.getNombres());
        u.setApellidos(dto.getApellidos());
        u.setTelefono(dto.getTelefono());
        u.setActivo(dto.getActivo() != null && dto.getActivo());
        asignarRol(u, dto.getRol(), false);
        if (dto.getPassword() != null && !dto.getPassword().isBlank()) {
            u.setPasswordHash(passwordEncoder.encode(dto.getPassword()));
        }
        return toDTO(usuarioRepository.save(u));
    }

    @Transactional
    public void eliminar(Long id) {
        usuarioRepository.deleteById(id);
    }

    private void asignarRol(Usuario u, String rolCodigo, boolean porDefecto) {
        String codigo = (rolCodigo == null || rolCodigo.isBlank())
            ? (porDefecto ? "CIUDADANO" : null)
            : rolCodigo.trim().toUpperCase();
        if (codigo == null) {
            return;
        }
        Rol rol = rolRepository.findByCodigo(codigo)
            .orElseThrow(() -> new IllegalArgumentException("Rol no encontrado: " + codigo));
        u.getRoles().clear();
        u.getRoles().add(rol);
    }

    private UsuarioDTO toDTO(Usuario u) {
        UsuarioDTO dto = new UsuarioDTO();
        dto.setId(u.getId());
        dto.setUsername(u.getUsername());
        dto.setEmail(u.getEmail());
        dto.setNombres(u.getNombres());
        dto.setApellidos(u.getApellidos());
        dto.setTelefono(u.getTelefono());
        dto.setActivo(u.getActivo());
        dto.setRol(u.getRoles().stream().findFirst().map(Rol::getCodigo).orElse(null));
        return dto;
    }
}
