# SIGIO - Sistema Integrado de Gestion de Incidencias Operativas

Proyecto implementado segun el plan de implementacion basado en el documento
`Final_CuadrosCarbajalSamir.docx` (Analisis y Diseno de Sistemas de Informacion, SEDAPAL).

## Stack tecnico

| Componente | Tecnologia |
|---|---|
| Backend | Spring Boot 3.3, Java 21, Spring Data JPA, Spring Security, Flyway |
| Base de datos | PostgreSQL 16 |
| Almacenamiento archivos | MinIO (S3 compatible) |
| Cola de mensajeria | RabbitMQ |
| Correo simulado | MailHog |
| Portal web | Angular 18 (standalone, TypeScript) |
| App movil | Kotlin + Jetpack Compose (Android) |
| Documentacion API | OpenAPI 3 (generado por springdoc) + coleccion Postman |
| Despliegue | Docker Compose + Nginx |

## Estructura del repositorio

```
sigio/
├─ backend/           API REST Spring Boot (incluye migraciones Flyway)
├─ portal-web/        Portal Angular 18
├─ app-movil/         App Android Kotlin (cuadrilla)
├─ api/               OpenAPI + coleccion Postman
├─ infra/             Docker Compose, Nginx, .env.example
└─ README.md
```

Las migraciones de base de datos viven en
`backend/src/main/resources/db/migration` (V1 esquema, V2 roles y catalogos,
V3 ciudadano demo, V4 ajuste de auditoria, V5 vinculo ciudadano-usuario).

## Inicio rapido

### Opcion A: todo con Docker

```bash
# 1. Compilar el portal (el contenedor Nginx sirve dist/sigio/browser)
cd portal-web
npm install
npm run build

# 2. Levantar la infraestructura (PostgreSQL + backend + portal)
cd ../infra
cp .env.example .env
docker compose up -d --build

# 2b. Opcional: MinIO, RabbitMQ y MailHog (requieren acceso a Docker Hub)
docker compose --profile full up -d
```

Servicios:

| Servicio | URL |
|---|---|
| Portal web | http://localhost |
| API REST | http://localhost:8080/api/v1 |
| Swagger UI | http://localhost:8080/api/v1/swagger-ui/index.html |
| OpenAPI JSON | http://localhost:8080/api/v1/api-docs |
| Health | http://localhost:8080/api/v1/actuator/health |
| MailHog | http://localhost:8025 |
| MinIO Console | http://localhost:9001 |

> MinIO, RabbitMQ y MailHog se levantan con `docker compose --profile full up -d`.
> El backend y el portal funcionan solo con PostgreSQL; las notificaciones quedan
> registradas en base de datos para su envio posterior.

> Si el puerto 5432 ya esta ocupado por un PostgreSQL local, exportar
> `POSTGRES_PORT=5433` antes de `docker compose up` y usar
> `DB_URL=jdbc:postgresql://localhost:5433/sigio` para ejecutar el backend fuera de Docker.

### Opcion B: desarrollo local

```bash
# 1. Solo PostgreSQL (y opcionalmente MinIO / RabbitMQ / MailHog)
cd infra
$env:POSTGRES_PORT="5433"     # PowerShell; en bash: export POSTGRES_PORT=5433
docker compose up -d postgres

# 2. Backend
cd ../backend
# Windows PowerShell
$env:DB_URL="jdbc:postgresql://127.0.0.1:5433/sigio"
$env:DB_USER="sigio"; $env:DB_PASSWORD="sigio"
mvn spring-boot:run
# o bien: mvn -DskipTests package && java -jar target/sigio-backend-1.0.0.jar

# 3. Portal Angular (proxy /api/v1 hacia el backend)
cd ../portal-web
npm install
npm start          # http://localhost:4200 (usa proxy.conf.json)
```

La app movil se abre con Android Studio (ver nota mas abajo).

## Credenciales y datos de prueba

| Dato | Valor |
|---|---|
| Usuario administrador | `admin` |
| Contrasena | `Admin123!` |
| Ciudadano demo (ID 1) | documento `70000001` |
| Zonas / cuadrillas / materiales | Cargados por la migracion V2 |

## Casos de uso implementados

| CU | Nombre | Pantalla / Endpoint |
|---|---|---|
| CU-01 | Registrar incidencia | `POST /incidencias` / Registrar Incidencia |
| CU-02 | Consultar estado | `GET /incidencias/codigo/{ticket}` / Consultar Estado |
| CU-03 | Asignar cuadrilla | `POST /ordenes/asignar` / Asignar Cuadrilla |
| CU-04 | Registrar avance | `PATCH /ordenes/{id}/avance` / Ordenes |
| CU-05 | Cerrar orden | `POST /ordenes/{id}/cerrar` / Ordenes |
| CU-06 | Gestionar cuadrillas, tecnicos y materiales | CRUD `/cuadrillas`, `/tecnicos`, `/materiales` |
| CU-07 | Gestionar zonas y usuarios | CRUD `/zonas`, `/admin/usuarios` |
| CU-08 | Reportes e indicadores | `GET /reportes/indicadores`, `GET /reportes/export/pdf` |
| CU-09 | Atender notificaciones | `GET /notificaciones/pendientes`, `POST /notificaciones/{id}/reintentar` |
| CU-10 | Consultar historial | `GET /incidencias/{id}/historial` |
| CU-11 | Aprobar cierre | `POST /cierres/{ordenId}/aprobar` / Aprobar Cierres |

Endpoints de apoyo incluidos: padron de ciudadanos (`/ciudadanos`), ciudadano
autenticado (`GET /ciudadanos/me`), incidencias propias del ciudadano
(`GET /incidencias/mias`) y KPIs de dashboard (`/dashboard/kpis`).

## Portal ciudadano

El portal ciudadano se accede en `/ciudadano/login`. Tras autenticarse, el
ciudadano llega a un panel general (`/ciudadano/dashboard`) desde donde puede
reportar incidencias, consultar el estado por ticket, revisar unicamente sus
propias incidencias y cerrar sesion. El panel institucional ya no muestra la
opcion "Mis Incidencias", reservada exclusivamente al ciudadano.

## Requerimientos no funcionales cubiertos

- RNF-01: registro de incidencia con indices y paginacion; base para prueba de carga.
- RNF-02: disponibilidad con Docker Compose y healthchecks.
- RNF-03: autenticacion JWT (HS384), hash BCrypt y autorizacion por rol.
- RNF-04: registro de incidencia en una sola pantalla.
- RNF-05: arquitectura en capas (web, servicio, persistencia).
- RNF-06: portal responsive y app Android.
- RNF-07: bitacora de cambios de estado (`historial_estado`) y auditoria de escrituras.
- RNF-08: RUP + UML + PostgreSQL.

## Pruebas realizadas

- Compilacion del backend: `mvn -DskipTests package` (BUILD SUCCESS).
- Compilacion del portal: `npm run build` (BUILD SUCCESS).
- Prueba E2E con la API real y PostgreSQL 16:
  login, catalogos, registro de incidencia, consulta publica, asignacion,
  materiales, avance, cierre, aprobacion, historial y exportacion de PDF.
- Nota: la app Android no se compilo en este entorno por no contar con Android SDK.

## Nota sobre la app Android

`app-movil` no incluye Gradle Wrapper ni SDK local. Para compilarla:

1. Abrir la carpeta `app-movil` con Android Studio (Giraffe o superior).
2. Dejar que Android Studio sincronice Gradle y descargue el SDK/API 34.
3. El backend se consume en `http://10.0.2.2:8080/api/v1` (emulador Android).
4. Ejecutar en un emulador o dispositivo con `minSdk 24`.

## Notas de infraestructura

- MinIO, RabbitMQ y MailHog son opcionales para el flujo principal: el backend
  arranca solo con PostgreSQL y desactiva los health indicators de correo y cola.
- Las imagenes `minio/minio`, `rabbitmq` y `mailhog` requieren acceso a Docker Hub.
- El backend expone Swagger en `/api/v1/swagger-ui/index.html`.
- El portal usa el interceptor JWT y guards de rutas: el panel institucional
  redirige a `/login` y el portal ciudadano a `/ciudadano/login`; cada rol queda
  separado de las rutas del otro.
