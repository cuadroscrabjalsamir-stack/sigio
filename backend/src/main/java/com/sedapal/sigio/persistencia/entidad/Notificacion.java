package com.sedapal.sigio.persistencia.entidad;

import jakarta.persistence.*;
import lombok.Getter;
import lombok.Setter;
import lombok.EqualsAndHashCode;
import java.time.LocalDateTime;

@Entity
@Table(name = "notificacion")
@Getter @Setter
@EqualsAndHashCode(onlyExplicitlyIncluded = true)
public class Notificacion {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    @EqualsAndHashCode.Include
    private Long id;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "incidencia_id")
    private Incidencia incidencia;

    @Column(name = "destinatario_tipo", nullable = false, length = 30)
    private String destinatarioTipo;

    @Column(name = "destinatario_id")
    private Long destinatarioId;

    @Column(name = "destinatario_contacto", length = 255)
    private String destinatarioContacto;

    @Column(nullable = false, length = 20)
    private String canal;

    @Column(nullable = false, length = 50)
    private String evento;

    @Column(nullable = false, columnDefinition = "TEXT")
    private String mensaje;

    @Column(nullable = false, length = 30)
    private String estado = "PENDIENTE";

    @Column(nullable = false)
    private Integer intentos = 0;

    @Column(columnDefinition = "TEXT")
    private String error;

    @Column(name = "fecha_creacion", nullable = false)
    private LocalDateTime fechaCreacion;

    @Column(name = "fecha_envio")
    private LocalDateTime fechaEnvio;
}
