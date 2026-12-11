package com.sedapal.sigio.negocio.servicio;

import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Service;

/**
 * Envio de SMS. El documento del proyecto define el SMS como simulado,
 * por lo que solo se registra en el log en lugar de usar un gateway real.
 */
@Service
@Slf4j
public class SmsService {

    public void enviar(String telefono, String mensaje) {
        if (telefono == null || telefono.isBlank()) {
            log.warn("SMS sin numero de destino, se omite el envio");
            return;
        }
        log.info("[SMS SIMULADO] Para {}: {}", telefono, mensaje);
    }
}
