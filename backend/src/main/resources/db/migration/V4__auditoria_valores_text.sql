-- V4__auditoria_valores_text.sql
-- La auditoria almacena las instantaneas JSON ya serializadas como texto.
-- Se ajustan las columnas para evitar errores de tipo (jsonb vs varchar) al insertar.

ALTER TABLE auditoria
    ALTER COLUMN valores_antes TYPE TEXT USING valores_antes::text;

ALTER TABLE auditoria
    ALTER COLUMN valores_despues TYPE TEXT USING valores_despues::text;
