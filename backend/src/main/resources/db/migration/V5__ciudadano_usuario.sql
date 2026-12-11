-- V5__ciudadano_usuario.sql
-- Vincula la cuenta de acceso (usuario) con su registro en el padron de ciudadanos.
-- Permite que el portal ciudadano consulte unicamente las incidencias que el propio
-- ciudadano reporto, sin depender de datos almacenados en el navegador.

ALTER TABLE ciudadano
    ADD COLUMN IF NOT EXISTS usuario_id BIGINT REFERENCES usuario(id) ON DELETE SET NULL;

CREATE UNIQUE INDEX IF NOT EXISTS uk_ciudadano_usuario
    ON ciudadano(usuario_id)
    WHERE usuario_id IS NOT NULL;

-- Backfill para cuentas de ciudadano existentes: se vinculan por correo electronico,
-- dato que el registro de ciudadano copia tanto en usuario como en ciudadano.
UPDATE ciudadano c
SET usuario_id = u.id
FROM usuario u
JOIN usuario_rol ur ON ur.usuario_id = u.id
JOIN rol r ON r.id = ur.rol_id
WHERE r.codigo = 'CIUDADANO'
  AND c.usuario_id IS NULL
  AND LOWER(c.email) = LOWER(u.email);
