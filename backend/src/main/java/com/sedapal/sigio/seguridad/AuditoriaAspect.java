package com.sedapal.sigio.seguridad;

import com.fasterxml.jackson.databind.ObjectMapper;
import com.sedapal.sigio.persistencia.entidad.Auditoria;
import com.sedapal.sigio.persistencia.repositorio.AuditoriaRepository;
import com.sedapal.sigio.persistencia.repositorio.UsuarioRepository;
import jakarta.servlet.http.HttpServletRequest;
import org.aspectj.lang.ProceedingJoinPoint;
import org.aspectj.lang.annotation.Around;
import org.aspectj.lang.annotation.Aspect;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.stereotype.Component;
import org.springframework.web.context.request.RequestContextHolder;
import org.springframework.web.context.request.ServletRequestAttributes;

import java.time.LocalDateTime;

@Aspect
@Component
public class AuditoriaAspect {

    private final AuditoriaRepository auditoriaRepository;
    private final UsuarioRepository usuarioRepository;
    private final ObjectMapper objectMapper;
    private final HttpServletRequest request;

    public AuditoriaAspect(AuditoriaRepository auditoriaRepository,
                           UsuarioRepository usuarioRepository,
                           ObjectMapper objectMapper,
                           HttpServletRequest request) {
        this.auditoriaRepository = auditoriaRepository;
        this.usuarioRepository = usuarioRepository;
        this.objectMapper = objectMapper;
        this.request = request;
    }

    @Around("execution(* com.sedapal.sigio.web.*.*(..))")
    public Object auditarControladores(ProceedingJoinPoint joinPoint) throws Throwable {
        String clase = joinPoint.getSignature().getDeclaringType().getSimpleName();
        String nombreMetodo = joinPoint.getSignature().getName();
        String metodoHttp = request != null ? request.getMethod() : null;

        // No auditar autenticacion (evita almacenar credenciales) ni lecturas.
        boolean esLogin = clase.equals("AuthController") || nombreMetodo.toLowerCase().contains("login");
        boolean esLectura = "GET".equalsIgnoreCase(metodoHttp);
        if (esLogin || esLectura) {
            return joinPoint.proceed();
        }

        String metodo = joinPoint.getSignature().getDeclaringTypeName() + "." + nombreMetodo;
        Object[] args = joinPoint.getArgs();

        String valoresAntes = null;
        try {
            if (args.length > 0) {
                valoresAntes = truncar(objectMapper.writeValueAsString(args[0]));
            }
        } catch (Exception ignored) {}

        long inicio = System.currentTimeMillis();
        Object resultado = null;
        try {
            resultado = joinPoint.proceed();
            return resultado;
        } finally {
            final Object resultadoFinal = resultado;
            String valoresDespues = null;
            try {
                if (resultado != null) {
                    valoresDespues = truncar(objectMapper.writeValueAsString(resultado));
                }
            } catch (Exception ignored) {}

            Auditoria auditoria = new Auditoria();
            auditoria.setAccion(metodo);
            auditoria.setEntidad(joinPoint.getSignature().getDeclaringType().getSimpleName());
            auditoria.setValoresAntes(valoresAntes);
            auditoria.setValoresDespues(valoresDespues);
            auditoria.setDireccionIp(request != null ? request.getRemoteAddr() : null);
            auditoria.setFecha(java.time.LocalDateTime.now());

            Authentication auth = SecurityContextHolder.getContext().getAuthentication();
            if (auth != null && auth.isAuthenticated() && !"anonymousUser".equals(auth.getName())) {
                usuarioRepository.findByUsername(auth.getName()).ifPresent(u -> {
                    auditoria.setUsuario(u);
                    auditoria.setEntidadId(extraerId(resultadoFinal));
                });
            }

            try {
                auditoriaRepository.save(auditoria);
            } catch (Exception ignored) {}
        }
    }

    private String truncar(String valor) {
        if (valor == null) {
            return null;
        }
        int limite = 8000;
        return valor.length() > limite ? valor.substring(0, limite) : valor;
    }

    private Long extraerId(Object resultado) {
        if (resultado == null) return null;
        try {
            java.lang.reflect.Method m = resultado.getClass().getMethod("getId");
            Object id = m.invoke(resultado);
            if (id instanceof Long) return (Long) id;
        } catch (Exception ignored) {}
        return null;
    }
}
