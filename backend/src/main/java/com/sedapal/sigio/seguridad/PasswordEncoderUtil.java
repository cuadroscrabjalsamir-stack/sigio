package com.sedapal.sigio.seguridad;

import org.springframework.security.crypto.password.PasswordEncoder;

/**
 * Utilitario para exponer el PasswordEncoder como bean estatico cuando se requiere
 * fuera del contexto de Spring (por ejemplo, en pruebas o scripts de seed).
 */
public final class PasswordEncoderUtil {

    private PasswordEncoderUtil() {}

    public static PasswordEncoder encoder() {
        return new org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder();
    }
}
