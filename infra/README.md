# Despliegue SIGIO - Infraestructura

## Requisitos
- Docker y Docker Compose instalados

## Levantar entorno completo (S1 a S4)

```bash
cd infra
cp .env.example .env
# Editar .env si es necesario (JWT_SECRET obligatorio en produccion)
docker compose up -d
```

## Servicios y puertos

| Servicio | Puerto | Descripcion |
|---|---|---|
| PostgreSQL | 5432 | Base de datos principal (S3) |
| MinIO | 9000 / 9001 | Almacenamiento de evidencias (S4) |
| RabbitMQ | 5672 / 15672 | Cola de notificaciones (S4) |
| MailHog | 1025 / 8025 | SMTP simulado + UI (S4) |
| Backend API | 8080 | Spring Boot (S2) |
| Portal Web | 80 / 443 | Nginx + Angular (S1) |

## URLs
- API REST: http://localhost:8080/api/v1
- Swagger UI: http://localhost:8080/swagger-ui.html
- Portal: http://localhost
- MailHog UI: http://localhost:8025
- MinIO Console: http://localhost:9001
- RabbitMQ UI: http://localhost:15672 (guest/guest)

## Usuario por defecto
- Username: `admin`
- Password: `Admin123!`
- Rol: `ADMIN`
