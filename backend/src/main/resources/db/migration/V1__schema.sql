-- V1__schema.sql - Modelo físico SIGIO (PostgreSQL 16)
-- Basado en el modelo lógico/físico del informe (Figuras 25-26) más tablas complementarias exigidas por el diseño

CREATE TABLE IF NOT EXISTS rol (
    id BIGSERIAL PRIMARY KEY,
    codigo VARCHAR(50) NOT NULL UNIQUE,
    nombre VARCHAR(100) NOT NULL,
    descripcion TEXT,
    activo BOOLEAN NOT NULL DEFAULT TRUE,
    fecha_creacion TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS permiso (
    id BIGSERIAL PRIMARY KEY,
    codigo VARCHAR(50) NOT NULL UNIQUE,
    descripcion TEXT NOT NULL,
    modulo VARCHAR(100),
    fecha_creacion TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS usuario (
    id BIGSERIAL PRIMARY KEY,
    username VARCHAR(100) NOT NULL UNIQUE,
    email VARCHAR(255) NOT NULL UNIQUE,
    password_hash VARCHAR(255) NOT NULL,
    nombres VARCHAR(100),
    apellidos VARCHAR(100),
    telefono VARCHAR(50),
    activo BOOLEAN NOT NULL DEFAULT TRUE,
    fecha_creacion TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    fecha_ultimo_acceso TIMESTAMP
);

CREATE TABLE IF NOT EXISTS usuario_rol (
    usuario_id BIGINT NOT NULL REFERENCES usuario(id) ON DELETE CASCADE,
    rol_id BIGINT NOT NULL REFERENCES rol(id) ON DELETE CASCADE,
    fecha_asignacion TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    asignado_por BIGINT REFERENCES usuario(id),
    PRIMARY KEY (usuario_id, rol_id)
);

CREATE TABLE IF NOT EXISTS rol_permiso (
    rol_id BIGINT NOT NULL REFERENCES rol(id) ON DELETE CASCADE,
    permiso_id BIGINT NOT NULL REFERENCES permiso(id) ON DELETE CASCADE,
    PRIMARY KEY (rol_id, permiso_id)
);

CREATE TABLE IF NOT EXISTS zona (
    id BIGSERIAL PRIMARY KEY,
    codigo VARCHAR(50) NOT NULL UNIQUE,
    nombre VARCHAR(100) NOT NULL,
    sector VARCHAR(100),
    distrito VARCHAR(100),
    latitud DOUBLE PRECISION,
    longitud DOUBLE PRECISION,
    es_critica BOOLEAN NOT NULL DEFAULT FALSE,
    activo BOOLEAN NOT NULL DEFAULT TRUE,
    fecha_creacion TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS ciudadano (
    id BIGSERIAL PRIMARY KEY,
    num_documento VARCHAR(20) NOT NULL UNIQUE,
    nombres VARCHAR(100) NOT NULL,
    apellidos VARCHAR(100),
    telefono VARCHAR(50),
    email VARCHAR(255),
    direccion TEXT,
    fecha_registro TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS incidencia (
    id BIGSERIAL PRIMARY KEY,
    codigo_ticket VARCHAR(30) NOT NULL UNIQUE,
    ciudadano_id BIGINT NOT NULL REFERENCES ciudadano(id),
    zona_id BIGINT NOT NULL REFERENCES zona(id),
    tipo VARCHAR(100) NOT NULL,
    descripcion TEXT NOT NULL,
    latitud DOUBLE PRECISION,
    longitud DOUBLE PRECISION,
    prioridad VARCHAR(20) NOT NULL DEFAULT 'BAJA',
    estado VARCHAR(30) NOT NULL DEFAULT 'REGISTRADA',
    fecha_registro TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    fecha_limite_sla TIMESTAMP,
    fecha_cierre TIMESTAMP,
    version BIGINT NOT NULL DEFAULT 0,
    creado_por BIGINT REFERENCES usuario(id)
);

CREATE TABLE IF NOT EXISTS cuadrilla (
    id BIGSERIAL PRIMARY KEY,
    codigo VARCHAR(50) NOT NULL UNIQUE,
    nombre VARCHAR(100) NOT NULL,
    turno VARCHAR(50) NOT NULL,
    zona_id BIGINT NOT NULL REFERENCES zona(id),
    especialidad VARCHAR(100),
    capacidad_maxima INTEGER NOT NULL DEFAULT 1,
    activo BOOLEAN NOT NULL DEFAULT TRUE,
    fecha_creacion TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS orden_trabajo (
    id BIGSERIAL PRIMARY KEY,
    numero_orden VARCHAR(30) NOT NULL UNIQUE,
    incidencia_id BIGINT NOT NULL UNIQUE REFERENCES incidencia(id),
    cuadrilla_id BIGINT REFERENCES cuadrilla(id),
    estado VARCHAR(30) NOT NULL DEFAULT 'PENDIENTE',
    porcentaje_avance INTEGER NOT NULL DEFAULT 0 CHECK (porcentaje_avance BETWEEN 0 AND 100),
    solucion_aplicada TEXT,
    observaciones TEXT,
    fecha_creacion TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    fecha_inicio TIMESTAMP,
    fecha_fin TIMESTAMP,
    version BIGINT NOT NULL DEFAULT 0
);

CREATE TABLE IF NOT EXISTS tecnico (
    id BIGSERIAL PRIMARY KEY,
    documento VARCHAR(20) NOT NULL UNIQUE,
    nombres VARCHAR(100) NOT NULL,
    apellidos VARCHAR(100),
    especialidad VARCHAR(100),
    telefono VARCHAR(50),
    cuadrilla_id BIGINT REFERENCES cuadrilla(id) ON DELETE SET NULL,
    activo BOOLEAN NOT NULL DEFAULT TRUE,
    fecha_registro TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS historial_estado (
    id BIGSERIAL PRIMARY KEY,
    incidencia_id BIGINT NOT NULL REFERENCES incidencia(id),
    estado_anterior VARCHAR(30),
    estado_nuevo VARCHAR(30) NOT NULL,
    motivo TEXT,
    usuario_id BIGINT REFERENCES usuario(id),
    fecha_hora TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX IF NOT EXISTS idx_historial_estado_incidencia_fecha ON historial_estado(incidencia_id, fecha_hora);

CREATE TABLE IF NOT EXISTS evidencia (
    id BIGSERIAL PRIMARY KEY,
    incidencia_id BIGINT REFERENCES incidencia(id),
    orden_id BIGINT REFERENCES orden_trabajo(id),
    tipo VARCHAR(50) NOT NULL,
    nombre_archivo VARCHAR(255) NOT NULL,
    url_archivo VARCHAR(500) NOT NULL,
    mime_type VARCHAR(100),
    tamaño_bytes BIGINT,
    hash_sha256 VARCHAR(64),
    subido_por BIGINT REFERENCES usuario(id),
    fecha_subida TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS acta_cierre (
    id BIGSERIAL PRIMARY KEY,
    orden_id BIGINT NOT NULL UNIQUE REFERENCES orden_trabajo(id),
    descripcion_solucion TEXT,
    observaciones TEXT,
    firma_digital_base64 TEXT,
    nombre_firmante VARCHAR(200),
    documento_firmante VARCHAR(50),
    conformidad BOOLEAN NOT NULL DEFAULT FALSE,
    estado VARCHAR(30) NOT NULL DEFAULT 'PENDIENTE',
    aprobada_por BIGINT REFERENCES usuario(id),
    fecha_aprobacion TIMESTAMP,
    fecha_creacion TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS material (
    id BIGSERIAL PRIMARY KEY,
    codigo VARCHAR(50) NOT NULL UNIQUE,
    nombre VARCHAR(100) NOT NULL,
    unidad_medida VARCHAR(50) NOT NULL,
    stock_actual INTEGER NOT NULL DEFAULT 0,
    stock_minimo INTEGER NOT NULL DEFAULT 0,
    costo_unitario DECIMAL(12,2),
    activo BOOLEAN NOT NULL DEFAULT TRUE,
    fecha_creacion TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS detalle_material (
    orden_id BIGINT NOT NULL REFERENCES orden_trabajo(id) ON DELETE CASCADE,
    material_id BIGINT NOT NULL REFERENCES material(id),
    cantidad INTEGER NOT NULL DEFAULT 1,
    fecha_registro TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    PRIMARY KEY (orden_id, material_id)
);

CREATE TABLE IF NOT EXISTS notificacion (
    id BIGSERIAL PRIMARY KEY,
    incidencia_id BIGINT REFERENCES incidencia(id),
    destinatario_tipo VARCHAR(30) NOT NULL,
    destinatario_id BIGINT,
    destinatario_contacto VARCHAR(255),
    canal VARCHAR(20) NOT NULL,
    evento VARCHAR(50) NOT NULL,
    mensaje TEXT NOT NULL,
    estado VARCHAR(30) NOT NULL DEFAULT 'PENDIENTE',
    intentos INTEGER NOT NULL DEFAULT 0,
    error TEXT,
    fecha_creacion TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    fecha_envio TIMESTAMP
);

CREATE INDEX IF NOT EXISTS idx_notificacion_estado ON notificacion(estado);
CREATE INDEX IF NOT EXISTS idx_notificacion_incidencia ON notificacion(incidencia_id);

CREATE TABLE IF NOT EXISTS auditoria (
    id BIGSERIAL PRIMARY KEY,
    usuario_id BIGINT REFERENCES usuario(id),
    accion VARCHAR(100) NOT NULL,
    entidad VARCHAR(100),
    entidad_id BIGINT,
    valores_antes JSONB,
    valores_despues JSONB,
    direccion_ip VARCHAR(45),
    user_agent TEXT,
    fecha TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX IF NOT EXISTS idx_auditoria_usuario_fecha ON auditoria(usuario_id, fecha);
CREATE INDEX IF NOT EXISTS idx_auditoria_entidad ON auditoria(entidad, entidad_id);

-- Índices de rendimiento para consultas frecuentes
CREATE INDEX IF NOT EXISTS idx_incidencia_estado_zona_fecha ON incidencia(estado, zona_id, fecha_registro);
CREATE INDEX IF NOT EXISTS idx_incidencia_codigo_ticket ON incidencia(codigo_ticket);
CREATE INDEX IF NOT EXISTS idx_incidencia_estado ON incidencia(estado);
CREATE INDEX IF NOT EXISTS idx_orden_estado ON orden_trabajo(estado);
CREATE INDEX IF NOT EXISTS idx_orden_incidencia ON orden_trabajo(incidencia_id);
CREATE INDEX IF NOT EXISTS idx_cuadrilla_zona_activo ON cuadrilla(zona_id, activo);
