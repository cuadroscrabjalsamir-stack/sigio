package com.sedapal.sigio.seguridad;

import com.sedapal.sigio.negocio.dto.ErrorDTO;
import jakarta.validation.ConstraintViolationException;
import lombok.extern.slf4j.Slf4j;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.AccessDeniedException;
import org.springframework.security.authentication.BadCredentialsException;
import org.springframework.validation.FieldError;
import org.springframework.web.bind.MethodArgumentNotValidException;
import org.springframework.web.bind.annotation.ExceptionHandler;
import org.springframework.web.bind.annotation.RestControllerAdvice;
import org.springframework.web.server.ResponseStatusException;

import java.time.LocalDateTime;
import java.util.List;
import java.util.UUID;
import java.util.stream.Collectors;

@RestControllerAdvice
@Slf4j
public class GlobalExceptionHandler {

    @ExceptionHandler(MethodArgumentNotValidException.class)
    public ResponseEntity<ErrorDTO> manejarValidacion(MethodArgumentNotValidException ex) {
        List<String> detalles = ex.getBindingResult().getFieldErrors().stream()
            .map(FieldError::getDefaultMessage)
            .collect(Collectors.toList());
        return responder("VALIDATION_ERROR", "Error de validacion", HttpStatus.BAD_REQUEST, detalles);
    }

    @ExceptionHandler(ConstraintViolationException.class)
    public ResponseEntity<ErrorDTO> manejarConstraint(ConstraintViolationException ex) {
        List<String> detalles = ex.getConstraintViolations().stream()
            .map(v -> v.getPropertyPath() + ": " + v.getMessage())
            .collect(Collectors.toList());
        return responder("VALIDATION_ERROR", "Error de validacion", HttpStatus.BAD_REQUEST, detalles);
    }

    @ExceptionHandler(BadCredentialsException.class)
    public ResponseEntity<ErrorDTO> manejarCredenciales(BadCredentialsException ex) {
        return responder("INVALID_CREDENTIALS", "Credenciales invalidas", HttpStatus.UNAUTHORIZED, null);
    }

    @ExceptionHandler(AccessDeniedException.class)
    public ResponseEntity<ErrorDTO> manejarAccesoDenegado(AccessDeniedException ex) {
        return responder("ACCESS_DENIED", "No tiene permisos para esta accion", HttpStatus.FORBIDDEN, null);
    }

    @ExceptionHandler(ResponseStatusException.class)
    public ResponseEntity<ErrorDTO> manejarResponseStatus(ResponseStatusException ex) {
        String mensaje = ex.getReason() != null ? ex.getReason() : "Error de la peticion";
        return responder("REQUEST_ERROR", mensaje, ex.getStatusCode(), null);
    }

    @ExceptionHandler(jakarta.persistence.EntityNotFoundException.class)
    public ResponseEntity<ErrorDTO> manejarNoEncontrado(jakarta.persistence.EntityNotFoundException ex) {
        return responder("NOT_FOUND", ex.getMessage(), HttpStatus.NOT_FOUND, null);
    }

    @ExceptionHandler(IllegalArgumentException.class)
    public ResponseEntity<ErrorDTO> manejarArgumentoInvalido(IllegalArgumentException ex) {
        return responder("BAD_REQUEST", ex.getMessage(), HttpStatus.BAD_REQUEST, null);
    }

    @ExceptionHandler(IllegalStateException.class)
    public ResponseEntity<ErrorDTO> manejarEstadoInvalido(IllegalStateException ex) {
        return responder("CONFLICT", ex.getMessage(), HttpStatus.CONFLICT, null);
    }

    @ExceptionHandler(org.springframework.web.servlet.resource.NoResourceFoundException.class)
    public ResponseEntity<ErrorDTO> manejarRecursoNoEncontrado(
            org.springframework.web.servlet.resource.NoResourceFoundException ex) {
        return responder("NOT_FOUND", "Recurso no encontrado", HttpStatus.NOT_FOUND, null);
    }

    @ExceptionHandler(org.springframework.dao.DataIntegrityViolationException.class)
    public ResponseEntity<ErrorDTO> manejarIntegridad(
            org.springframework.dao.DataIntegrityViolationException ex) {
        log.warn("Violacion de integridad de datos", ex);
        return responder("CONFLICT",
            "No se puede completar la operacion porque el registro tiene datos asociados",
            HttpStatus.CONFLICT, null);
    }

    @ExceptionHandler(org.springframework.orm.ObjectOptimisticLockingFailureException.class)
    public ResponseEntity<ErrorDTO> manejarBloqueoOptimista(
            org.springframework.orm.ObjectOptimisticLockingFailureException ex) {
        return responder("CONFLICT",
            "El registro fue modificado por otra operacion. Vuelva a intentarlo",
            HttpStatus.CONFLICT, null);
    }

    @ExceptionHandler(RuntimeException.class)
    public ResponseEntity<ErrorDTO> manejarRuntime(RuntimeException ex) {
        log.error("Error en tiempo de ejecucion", ex);
        return responder("INTERNAL_ERROR", ex.getMessage(), HttpStatus.INTERNAL_SERVER_ERROR, null);
    }

    @ExceptionHandler(Exception.class)
    public ResponseEntity<ErrorDTO> manejarGenerico(Exception ex) {
        log.error("Error no controlado", ex);
        return responder("INTERNAL_ERROR", "Error interno del servidor", HttpStatus.INTERNAL_SERVER_ERROR, null);
    }

    private ResponseEntity<ErrorDTO> responder(String code, String message,
                                               org.springframework.http.HttpStatusCode status,
                                               List<String> detalles) {
        ErrorDTO error = new ErrorDTO();
        error.setCode(code);
        error.setMessage(message);
        error.setTraceId(UUID.randomUUID().toString());
        error.setTimestamp(LocalDateTime.now());
        error.setDetails(detalles);
        return ResponseEntity.status(status).body(error);
    }
}
