package com.sedapal.sigio.web;

import com.sedapal.sigio.negocio.dto.AuthRequest;
import com.sedapal.sigio.negocio.dto.AuthResponse;
import com.sedapal.sigio.negocio.dto.RegistroCiudadanoDTO;
import com.sedapal.sigio.negocio.servicio.AuthService;
import com.sedapal.sigio.negocio.servicio.UsuarioService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/auth")
@RequiredArgsConstructor
@CrossOrigin(origins = "*")
public class AuthController {

    private final AuthService authService;
    private final UsuarioService usuarioService;

    @PostMapping("/login")
    public ResponseEntity<AuthResponse> login(@Valid @RequestBody AuthRequest request) {
        return ResponseEntity.ok(authService.login(request));
    }

    @PostMapping("/registro-ciudadano")
    public ResponseEntity<AuthResponse> registrarCiudadano(@Valid @RequestBody RegistroCiudadanoDTO request) {
        usuarioService.registrarCiudadano(request);
        // Autenticar automaticamente al ciudadano tras el registro
        AuthRequest authRequest = new AuthRequest();
        authRequest.setUsername(request.getUsername());
        authRequest.setPassword(request.getPassword());
        AuthResponse response = authService.login(authRequest);
        return ResponseEntity.ok(response);
    }
}
