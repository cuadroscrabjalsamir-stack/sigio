package com.sedapal.sigio.negocio.dto;

import lombok.Data;
import java.time.LocalDateTime;
import java.util.List;

@Data
public class ErrorDTO {
    private String code;
    private String message;
    private String traceId;
    private LocalDateTime timestamp;
    private List<String> details;
}
