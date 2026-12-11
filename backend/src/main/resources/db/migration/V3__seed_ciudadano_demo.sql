-- V3__seed_ciudadano_demo.sql - Ciudadano de ejemplo para probar el registro de incidencias (CU-01)

INSERT INTO ciudadano (id, num_documento, nombres, apellidos, telefono, email, direccion)
VALUES (1, '70000001', 'Ciudadano', 'Demo', '999888777', 'ciudadano.demo@sedapal.gob.pe', 'Av. Demo 123, Lima')
ON CONFLICT DO NOTHING;

-- Mantener la secuencia por delante del ID insertado manualmente
SELECT setval(pg_get_serial_sequence('ciudadano', 'id'),
              GREATEST((SELECT COALESCE(MAX(id), 1) FROM ciudadano), 1));
