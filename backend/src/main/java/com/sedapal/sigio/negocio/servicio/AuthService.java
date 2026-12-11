package com.sedapal.sigio.negocio.servicio;

import com.sedapal.sigio.negocio.dto.AuthRequest;
import com.sedapal.sigio.negocio.dto.AuthResponse;
import com.sedapal.sigio.persistencia.entidad.Usuario;
import com.sedapal.sigio.persistencia.repositorio.UsuarioRepository;
import com.sedapal.sigio.seguridad.CustomUserDetailsService;
import com.sedapal.sigio.seguridad.JwtService;
import lombok.RequiredArgsConstructor;
import org.springframework.security.authentication.AuthenticationManager;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
@RequiredArgsConstructor
public class AuthService {

    private final AuthenticationManager authenticationManager;
    private final UsuarioRepository usuarioRepository;
    private final JwtService jwtService;
    private final CustomUserDetailsService userDetailsService;

    @Transactional
    public AuthResponse login(AuthRequest request) {
        authenticationManager.authenticate(
            new UsernamePasswordAuthenticationToken(request.getUsername(), request.getPassword())
        );

        final UserDetails userDetails = userDetailsService.loadUserByUsername(request.getUsername());
        final Usuario usuario = usuarioRepository.findByUsername(request.getUsername())
            .orElseThrow(() -> new RuntimeException("Usuario no encontrado"));

        usuario.setFechaUltimoAcceso(java.time.LocalDateTime.now());
        usuarioRepository.save(usuario);

        String token = jwtService.generateToken(userDetails);
        String refreshToken = jwtService.generateRefreshToken(userDetails);

        String rol = usuario.getRoles().stream()
            .findFirst()
            .map(r -> r.getCodigo())
            .orElse("CIUDADANO");

        AuthResponse response = new AuthResponse();
        response.setToken(token);
        response.setRefreshToken(refreshToken);
        response.setUsername(usuario.getUsername());
        response.setRol(rol);
        return response;
    }
}
