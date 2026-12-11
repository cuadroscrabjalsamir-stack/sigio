package com.sedapal.sigio.persistencia.entidad;

import jakarta.persistence.*;
import lombok.Getter;
import lombok.Setter;
import lombok.EqualsAndHashCode;
import java.time.LocalDateTime;

@Entity
@Table(name = "ciudadano")
@Getter @Setter
@EqualsAndHashCode(onlyExplicitlyIncluded = true)
public class Ciudadano {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    @EqualsAndHashCode.Include
    private Long id;

    @Column(name = "num_documento", unique = true, nullable = false, length = 20)
    private String numDocumento;

    @Column(nullable = false, length = 100)
    private String nombres;

    @Column(length = 100)
    private String apellidos;

    @Column(length = 50)
    private String telefono;

    @Column(length = 255)
    private String email;

    @Column(columnDefinition = "TEXT")
    private String direccion;

    @Column(name = "fecha_registro", nullable = false)
    private LocalDateTime fechaRegistro;

    /**
     * Cuenta de acceso asociada al ciudadano. Permite identificar al ciudadano
     * autenticado y limitar la consulta a sus propias incidencias.
     */
    @OneToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "usuario_id")
    private Usuario usuario;
}
