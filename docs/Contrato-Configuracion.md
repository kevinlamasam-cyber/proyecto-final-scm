# Contrato de configuración

## 1. Objetivo

Establecer las variables de configuración requeridas por SCM Task Manager y garantizar su validación durante el arranque.

## 2. Variables del backend

| Variable | Obligatoria | Validación | Ejemplo |
|---|---|---|---|
| PORT | Sí | Entero entre 1 y 65535 | 3000 |
| APP_ENV | Sí | dev, test, staging, production | dev |
| APP_VERSION | Sí | MAJOR.MINOR.PATCH | 0.1.0 |
| DATABASE_URL | Sí | URL PostgreSQL válida | postgresql://USER:PASSWORD@db:5432/scm_db |

## 3. Variables del frontend

| Variable | Obligatoria | Descripción |
|---|---|---|
| VITE_API_URL | Sí | Dirección base de la API |
| VITE_APP_VERSION | Sí para releases | Versión del artefacto compilado |

En desarrollo local se utiliza http://localhost:3000.

En contenedores se utiliza una ruta relativa /, mediante Nginx como proxy inverso.

## 4. Variables de PostgreSQL

| Variable | Obligatoria | Descripción |
|---|---|---|
| POSTGRES_DB | Sí | Nombre de la base de datos |
| POSTGRES_USER | Sí | Usuario de conexión |
| POSTGRES_PASSWORD | Sí | Contraseña de conexión |
| POSTGRES_PORT | No | Puerto publicado en desarrollo |

## 5. Gestión de secretos

- Las credenciales reales no deben almacenarse en Git.
- Los archivos .env reales deben permanecer ignorados.
- Los archivos .env.example contienen únicamente valores de referencia.
- Los secretos no deben incorporarse a las imágenes Docker.
- Los ambientes de despliegue deben proporcionar sus propias credenciales.
- Las variables VITE no deben contener secretos.

## 6. Validación durante el arranque

El módulo api/src/config.js valida las variables obligatorias, los puertos, los ambientes permitidos, el formato de versión y la URL de PostgreSQL.

Ante una configuración inválida, el proceso termina con un código de salida distinto de cero.

Los mensajes de error no incluyen contraseñas ni cadenas de conexión.

## 7. Promoción entre ambientes

Las imágenes de una release deben construirse una sola vez y promoverse entre staging y producción utilizando los mismos digests.

Las diferencias de configuración del backend y las credenciales se proporcionan durante la ejecución.

El frontend utiliza rutas relativas para evitar recompilaciones específicas por ambiente.

## 8. Evidencias

Las validaciones del contrato de configuración se almacenan en evidence/09-configuracion/.
## Configuración de Docker Compose

| Variable | Descripción | Valor local de ejemplo |
|---|---|---|
| POSTGRES_DB | Nombre de la base de datos | scm_db |
| POSTGRES_USER | Usuario de PostgreSQL | scm_user |
| POSTGRES_PASSWORD | Contraseña de PostgreSQL | CHANGE_ME |
| POSTGRES_PORT | Puerto local de PostgreSQL | 5433 |
| DATABASE_URL_DOCKER | Cadena de conexión interna | postgresql://scm_user:CHANGE_ME@db:5432/scm_db |
| APP_ENV | Ambiente de ejecución | dev |
| APP_VERSION | Versión de la aplicación | 0.1.0 |
| FRONTEND_PORT | Puerto de acceso al frontend | 8080 |

La comunicación entre contenedores utiliza los nombres de los servicios de Docker Compose.

El frontend accede al backend mediante el proxy inverso de Nginx, utilizando rutas relativas.

El archivo .env contiene la configuración efectiva del ambiente y no debe incorporarse al repositorio.

El archivo .env.example documenta las variables necesarias sin incluir secretos reales.

La promoción entre ambientes deberá realizarse utilizando las mismas imágenes identificadas por digest, sin reconstruir los artefactos.

## Configuración de staging y producción

Los ambientes de despliegue utilizan archivos de configuración externos e independientes.

| Variable | Staging | Producción |
|---|---|---|
| APP_ENV | staging | production |
| APP_VERSION | Versión desplegada | Versión desplegada |
| FRONTEND_PORT | 8081 | 8082 |
| POSTGRES_DB | scm_staging | scm_production |
| POSTGRES_USER | Usuario configurado | Usuario configurado |
| POSTGRES_PASSWORD | Secreto externo | Secreto externo |
| DATABASE_URL | Conexión interna | Conexión interna |
| API_IMAGE | Referencia por digest | Referencia por digest |
| FRONTEND_IMAGE | Referencia por digest | Referencia por digest |

### Reglas adicionales

- Los archivos reales `.env.staging` y `.env.production` no se versionan.
- Las plantillas `.example` no contienen credenciales reales.
- Cada ambiente utiliza una contraseña independiente.
- Los digests se obtienen del manifiesto de la release.
- La configuración de ejecución no modifica las imágenes publicadas.
- La versión del backend debe coincidir con la versión registrada en el manifiesto.
- No se reconstruyen imágenes durante la promoción.