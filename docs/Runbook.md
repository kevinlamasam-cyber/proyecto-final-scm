# Runbook operativo — SCM Task Manager

## 1. Información general

- Sistema: SCM Task Manager.
- Responsable: propietario del repositorio.
- Repositorio: proyecto-final-scm.
- Infraestructura: Docker Compose.
- Registro de artefactos: GitHub Container Registry.
- Control de versiones: Git y GitHub.
- Automatización: GitHub Actions y PowerShell.

## 2. Ambientes

| Ambiente | URL | Base de datos |
|---|---|---|
| Desarrollo | http://localhost:8080 | scm_db |
| Staging | http://localhost:8081 | scm_staging |
| Producción | http://localhost:8082 | scm_production |

Los ambientes corresponden a una infraestructura local de demostración académica.

## 3. Requisitos operativos

- Git.
- Docker Desktop.
- Docker Compose.
- PowerShell.
- Acceso al repositorio.
- Acceso a las imágenes de GHCR.
- Archivos de configuración de cada ambiente.
- Manifiestos de las releases.

## 4. Inicio del ambiente de desarrollo

```powershell
docker compose up -d
docker compose ps -a
```

Verificar disponibilidad:

```powershell
Invoke-RestMethod http://localhost:8080/health
```

## 5. Despliegue en staging

Obtener el manifiesto correspondiente a la release publicada.

```powershell
.\scripts\deploy.ps1 -Environment staging -Manifest deploy/manifests/v0.1.0.json
```

El procedimiento valida la versión, el commit y los digests, descarga las imágenes, ejecuta las migraciones necesarias y comprueba el funcionamiento de la aplicación.

## 6. Promoción a producción

Después de validar staging:

```powershell
.\scripts\deploy.ps1 -Environment production -Manifest deploy/manifests/v0.1.0.json
```

La promoción exige que los artefactos coincidan con los previamente validados en staging.

No se reconstruyen imágenes.

## 7. Smoke tests

```powershell
.\scripts\smoke-test.ps1 -Environment staging -Version v0.1.0

.\scripts\smoke-test.ps1 -Environment production -Version v0.1.0
```

Sustituir la versión por la release que se espera encontrar desplegada.

Las verificaciones incluyen:

- Disponibilidad del backend.
- Conexión con PostgreSQL.
- Identificación del ambiente.
- Versión de la aplicación.
- Disponibilidad del frontend.
- Respuesta de la API REST.

## 8. Procedimiento de rollback

### Condiciones previas

- Existencia de una versión anterior conocida y funcional.
- Disponibilidad de sus artefactos en GHCR.
- Compatibilidad del esquema de base de datos.
- Revisión del manifiesto objetivo.
- Respaldo de datos cuando corresponda.

### Ejecución

```powershell
.\scripts\rollback.ps1 -Environment production
```

Revisar la versión objetivo y confirmar escribiendo YES.

### Validación posterior

- Ejecutar smoke tests con la versión recuperada.
- Verificar la disponibilidad del frontend.
- Verificar la persistencia de datos.
- Revisar el historial de operaciones.
- Registrar el incidente y el tiempo de recuperación.

El rollback de aplicación no revierte automáticamente las migraciones de PostgreSQL.

Si no existe una versión anterior registrada, se debe seleccionar explícitamente un manifiesto conocido y compatible mediante el procedimiento de recuperación supervisado.

## 9. Diagnóstico de incidentes

### Docker no disponible

```powershell
docker info
```

Comprobar que Docker Desktop se encuentre iniciado.

### Contenedores no saludables

```powershell
docker compose -p scm-production --env-file deploy/.env.production -f deploy/compose.yml ps -a
```

### Errores del backend

```powershell
docker compose -p scm-production --env-file deploy/.env.production -f deploy/compose.yml logs --tail 100 api
```

### Errores de migración

```powershell
docker compose -p scm-production --env-file deploy/.env.production -f deploy/compose.yml logs migrate
```

### Errores del frontend

```powershell
docker compose -p scm-production --env-file deploy/.env.production -f deploy/compose.yml logs --tail 100 frontend
```

### Base de datos no disponible

```powershell
docker compose -p scm-production --env-file deploy/.env.production -f deploy/compose.yml exec db pg_isready -U scm_user -d scm_production
```

## 10. Historial de operaciones

El historial se almacena localmente en:

`deploy/history/deployments.jsonl`

Consultar mediante:

```powershell
Get-Content deploy/history/deployments.jsonl |
    ForEach-Object { $_ | ConvertFrom-Json } |
    Format-Table operation,environment,version,result,durationSeconds
```

Los registros contienen fecha de inicio, fecha de finalización, duración, ambiente, versión, commit y resultado.

## 11. Detención segura

```powershell
docker compose -p scm-production --env-file deploy/.env.production -f deploy/compose.yml stop

docker compose -p scm-staging --env-file deploy/.env.staging -f deploy/compose.yml stop

docker compose stop
```

No eliminar los volúmenes persistentes.

## 12. Seguridad operativa

- No almacenar credenciales en Git.
- No publicar archivos de configuración reales.
- Proteger los respaldos de configuración.
- No sobrescribir etiquetas de releases existentes.
- Utilizar referencias de imágenes por digest.
- No ejecutar despliegues simultáneos sobre el mismo ambiente.
- No eliminar volúmenes como mecanismo de recuperación.

## 13. Gestión de incidentes

Ante un incidente:

1. Registrar la fecha y hora de detección.
2. Identificar el ambiente y la versión afectada.
3. Revisar health checks y logs.
4. Determinar el impacto.
5. Aplicar una mitigación o rollback.
6. Validar la recuperación.
7. Registrar la fecha y hora de recuperación.
8. Elaborar un postmortem cuando corresponda.

## 14. Limitaciones

La automatización está diseñada para operaciones locales y secuenciales.

No existe recuperación automática de bases de datos ni infraestructura de alta disponibilidad.

La validación del rollback entre releases diferentes se realizará cuando exista una segunda versión publicada.