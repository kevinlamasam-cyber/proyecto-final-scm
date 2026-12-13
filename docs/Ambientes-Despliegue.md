# Ambientes de despliegue

## 1. Objetivo

Establecer ambientes independientes que permitan validar y promover versiones del sistema de manera controlada, manteniendo la integridad de los artefactos y la separación de configuraciones.

## 2. Ambientes disponibles

| Ambiente | Puerto | Base de datos | APP_ENV |
|---|---|---|---|
| Desarrollo | 8080 | scm_db | dev |
| Staging | 8081 | scm_staging | staging |
| Producción | 8082 | scm_production | production |

Los ambientes se ejecutan localmente mediante Docker Compose para fines de demostración académica.

## 3. Infraestructura

Cada ambiente dispone de:

- Frontend React servido mediante Nginx.
- Backend Node.js y Express.
- Base de datos PostgreSQL.
- Servicio de migraciones.
- Red Docker independiente.
- Volumen persistente independiente.
- Configuración externa.

## 4. Archivos de configuración

- `docker-compose.yml`: ambiente de desarrollo.
- `deploy/compose.yml`: configuración reutilizable de despliegue.
- `deploy/.env.staging.example`: plantilla de staging.
- `deploy/.env.production.example`: plantilla de producción.

Los archivos reales de configuración se encuentran excluidos del control de versiones.

## 5. Despliegue de staging

```powershell
docker compose -p scm-staging --env-file deploy/.env.staging -f deploy/compose.yml pull

docker compose -p scm-staging --env-file deploy/.env.staging -f deploy/compose.yml up -d --no-build
```

## 6. Despliegue de producción

```powershell
docker compose -p scm-production --env-file deploy/.env.production -f deploy/compose.yml pull

docker compose -p scm-production --env-file deploy/.env.production -f deploy/compose.yml up -d --no-build
```

## 7. Política de promoción

Se aplica el principio Build once, deploy many.

Los artefactos de aplicación se construyen durante el pipeline de publicación y se identifican mediante digests SHA-256.

La promoción de staging a producción utiliza los mismos digests registrados en el manifiesto de la release, sin reconstrucción de imágenes.

## 8. Validación

Los criterios de aceptación incluyen:

- Health check exitoso.
- Migraciones ejecutadas correctamente.
- Disponibilidad del frontend.
- Operaciones CRUD funcionales.
- Persistencia de datos.
- Aislamiento de bases de datos.
- Coincidencia de artefactos entre staging y producción.

## 9. Seguridad

- Secretos excluidos de Git.
- Contraseñas independientes por ambiente.
- Bases de datos sin puertos publicados al host en staging y producción.
- Servicios de aplicación accesibles únicamente desde localhost.
- Validación de configuración al inicio.

## 10. Limitaciones

La infraestructura corresponde a una simulación local de ambientes. No constituye un despliegue público de producción ni una arquitectura de alta disponibilidad.

Los artefactos de aplicación están fijados por digest. La imagen base de PostgreSQL utiliza una etiqueta de versión.

## 11. Evidencias

Las evidencias de implementación y validación se encuentran en `evidence/12-environments/`.