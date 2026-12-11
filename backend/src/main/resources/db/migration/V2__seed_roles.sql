-- V2__seed_roles.sql - Semilla de roles, permisos, usuario admin y datos mínimos

INSERT INTO rol (codigo, nombre, descripcion) VALUES
('ADMIN', 'Administrador', 'Gestión total de usuarios, roles, zonas, cuadrillas y materiales'),
('OPERADOR', 'Operador de Central', 'Recepción, tipificación y priorización de incidencias'),
('COORDINADOR', 'Coordinador de Operaciones', 'Asignación de cuadrillas y aprobación de cierres'),
('JEFE_CUADRILLA', 'Jefe de Cuadrilla', 'Ejecución en campo, avance y cierre de órdenes'),
('CIUDADANO', 'Ciudadano', 'Reporte de incidencias y consulta de estado'),
('GERENCIA', 'Gerencia', 'Consulta de reportes e indicadores')
ON CONFLICT (codigo) DO NOTHING;

INSERT INTO permiso (codigo, descripcion, modulo) VALUES
('INCIDENCIA_CREAR', 'Crear incidencias', 'Incidencias'),
('INCIDENCIA_CONSULTAR', 'Consultar incidencias', 'Incidencias'),
('INCIDENCIA_HISTORIAL', 'Ver historial de incidencias', 'Incidencias'),
('ORDEN_ASIGNAR', 'Asignar cuadrilla y orden de trabajo', 'Órdenes'),
('ORDEN_EJECUTAR', 'Registrar avance y materiales', 'Órdenes'),
('ORDEN_CERRAR', 'Cerrar orden de trabajo', 'Órdenes'),
('CIERRE_APROBAR', 'Aprobar cierre y conformidad', 'Cierres'),
('ZONA_GESTIONAR', 'Gestionar zonas y sectores', 'Catálogos'),
('CUADRILLA_GESTIONAR', 'Gestionar cuadrillas y técnicos', 'Catálogos'),
('USUARIO_GESTIONAR', 'Gestionar usuarios y roles', 'Seguridad'),
('MATERIAL_GESTIONAR', 'Gestionar catálogo de materiales', 'Catálogos'),
('REPORTE_VER', 'Ver reportes e indicadores', 'Reportes'),
('NOTIFICACION_GESTIONAR', 'Gestionar notificaciones', 'Notificaciones')
ON CONFLICT (codigo) DO NOTHING;

-- Asignar todos los permisos a ADMIN
INSERT INTO rol_permiso (rol_id, permiso_id)
SELECT r.id, p.id FROM rol r, permiso p WHERE r.codigo = 'ADMIN'
ON CONFLICT DO NOTHING;

-- Asignar permisos específicos a OPERADOR
INSERT INTO rol_permiso (rol_id, permiso_id)
SELECT r.id, p.id FROM rol r, permiso p
WHERE r.codigo = 'OPERADOR'
  AND p.codigo IN ('INCIDENCIA_CREAR','INCIDENCIA_CONSULTAR','ORDEN_ASIGNAR','NOTIFICACION_GESTIONAR')
ON CONFLICT DO NOTHING;

-- Asignar permisos específicos a COORDINADOR
INSERT INTO rol_permiso (rol_id, permiso_id)
SELECT r.id, p.id FROM rol r, permiso p
WHERE r.codigo = 'COORDINADOR'
  AND p.codigo IN ('INCIDENCIA_CONSULTAR','ORDEN_ASIGNAR','CIERRE_APROBAR','REPORTE_VER')
ON CONFLICT DO NOTHING;

-- Asignar permisos específicos a JEFE_CUADRILLA
INSERT INTO rol_permiso (rol_id, permiso_id)
SELECT r.id, p.id FROM rol r, permiso p
WHERE r.codigo = 'JEFE_CUADRILLA'
  AND p.codigo IN ('ORDEN_EJECUTAR','ORDEN_CERRAR')
ON CONFLICT DO NOTHING;

-- Asignar permisos específicos a CIUDADANO
INSERT INTO rol_permiso (rol_id, permiso_id)
SELECT r.id, p.id FROM rol r, permiso p
WHERE r.codigo = 'CIUDADANO'
  AND p.codigo IN ('INCIDENCIA_CREAR','INCIDENCIA_CONSULTAR')
ON CONFLICT DO NOTHING;

-- Asignar permisos específicos a GERENCIA
INSERT INTO rol_permiso (rol_id, permiso_id)
SELECT r.id, p.id FROM rol r, permiso p
WHERE r.codigo = 'GERENCIA'
  AND p.codigo IN ('REPORTE_VER','INCIDENCIA_CONSULTAR')
ON CONFLICT DO NOTHING;

-- Usuario administrador por defecto (cambiar contraseña en producción)
-- Contraseña: Admin123!
INSERT INTO usuario (username, email, password_hash, nombres, apellidos, activo)
VALUES ('admin', 'admin@sedapal.gob.pe',
        '$2a$10$./PQ4gDWe7ACf8.tnFUF9usAshwVJQ60c4axBE2cZLDHbGniNKTvu',
        'Administrador', 'SIGIO', TRUE)
ON CONFLICT (username) DO NOTHING;

INSERT INTO usuario_rol (usuario_id, rol_id)
SELECT u.id, r.id FROM usuario u, rol r
WHERE u.username = 'admin' AND r.codigo = 'ADMIN'
ON CONFLICT DO NOTHING;

-- Zonas semilla (Lima y Callao - datos de ejemplo)
INSERT INTO zona (codigo, nombre, sector, distrito, es_critica, activo) VALUES
('ZON-NORTE-01', 'Zona Norte 1', 'Sector A', 'San Martín de Porres', TRUE, TRUE),
('ZON-NORTE-02', 'Zona Norte 2', 'Sector B', 'Comas', TRUE, TRUE),
('ZON-OESTE-01', 'Zona Oeste 1', 'Sector C', 'Pueblo Libre', FALSE, TRUE),
('ZON-OESTE-02', 'Zona Oeste 2', 'Sector D', 'San Miguel', FALSE, TRUE),
('ZON-ESTE-01', 'Zona Este 1', 'Sector E', 'Ate', FALSE, TRUE),
('ZON-ESTE-02', 'Zona Este 2', 'Sector F', 'Santa Anita', FALSE, TRUE),
('ZON-SUR-01', 'Zona Sur 1', 'Sector G', 'Villa María del Triunfo', FALSE, TRUE),
('ZON-SUR-02', 'Zona Sur 2', 'Sector H', 'Villa El Salvador', FALSE, TRUE)
ON CONFLICT (codigo) DO NOTHING;

-- Cuadrillas semilla
INSERT INTO cuadrilla (codigo, nombre, turno, zona_id, especialidad, capacidad_maxima, activo)
SELECT 'CUAD-NORTE-01', 'Cuadrilla Norte 1', 'MAÑANA', z.id, 'Fontanería', 3, TRUE
FROM zona z WHERE z.codigo = 'ZON-NORTE-01'
ON CONFLICT (codigo) DO NOTHING;

INSERT INTO cuadrilla (codigo, nombre, turno, zona_id, especialidad, capacidad_maxima, activo)
SELECT 'CUAD-NORTE-02', 'Cuadrilla Norte 2', 'TARDE', z.id, 'Fontanería', 3, TRUE
FROM zona z WHERE z.codigo = 'ZON-NORTE-02'
ON CONFLICT (codigo) DO NOTHING;

INSERT INTO cuadrilla (codigo, nombre, turno, zona_id, especialidad, capacidad_maxima, activo)
SELECT 'CUAD-OESTE-01', 'Cuadrilla Oeste 1', 'MAÑANA', z.id, 'Alcantarillado', 2, TRUE
FROM zona z WHERE z.codigo = 'ZON-OESTE-01'
ON CONFLICT (codigo) DO NOTHING;

INSERT INTO cuadrilla (codigo, nombre, turno, zona_id, especialidad, capacidad_maxima, activo)
SELECT 'CUAD-ESTE-01', 'Cuadrilla Este 1', 'MAÑANA', z.id, 'Fontanería', 2, TRUE
FROM zona z WHERE z.codigo = 'ZON-ESTE-01'
ON CONFLICT (codigo) DO NOTHING;

INSERT INTO cuadrilla (codigo, nombre, turno, zona_id, especialidad, capacidad_maxima, activo)
SELECT 'CUAD-SUR-01', 'Cuadrilla Sur 1', 'MAÑANA', z.id, 'Alcantarillado', 2, TRUE
FROM zona z WHERE z.codigo = 'ZON-SUR-01'
ON CONFLICT (codigo) DO NOTHING;

-- Materiales semilla
INSERT INTO material (codigo, nombre, unidad_medida, stock_actual, stock_minimo, costo_unitario, activo) VALUES
('MAT-001', 'Tubería PVC 4 pulgadas', 'metros', 100, 20, 15.50, TRUE),
('MAT-002', 'Codo PVC 4 pulgadas', 'unidades', 200, 50, 3.20, TRUE),
('MAT-003', 'Sellador de juntas', 'unidades', 50, 10, 8.00, TRUE),
('MAT-004', 'Cinta de teflón', 'unidades', 100, 20, 2.50, TRUE),
('MAT-005', 'Válvula de cierre 4 pulgadas', 'unidades', 30, 5, 45.00, TRUE)
ON CONFLICT (codigo) DO NOTHING;
