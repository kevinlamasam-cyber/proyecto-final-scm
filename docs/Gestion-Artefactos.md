# Gestión de artefactos

## 1. Objetivo

Garantizar la identificación, almacenamiento, trazabilidad y promoción controlada de los artefactos generados por el proyecto SCM.

## 2. Registro de artefactos

Se utiliza GitHub Container Registry (GHCR) como registro centralizado de imágenes Docker.

| Componente | Repositorio |
|---|---|
| Backend | ghcr.io/kevinlamasam-cyber/scm-api |
| Frontend | ghcr.io/kevinlamasam-cyber/scm-frontend |

## 3. Versionamiento

Se utiliza versionamiento semántico (SemVer):

- MAJOR: cambios incompatibles.
- MINOR: funcionalidades compatibles.
- PATCH: correcciones compatibles.

Las releases se identifican mediante etiquetas Git.

## 4. Trazabilidad

Cada artefacto contiene referencias a:

- Repositorio de origen.
- Commit SHA.
- Versión de aplicación.
- Digest SHA-256.

El workflow de publicación genera un archivo `artifact-manifest.json` con esta información.

## 5. Inmutabilidad

Las etiquetas facilitan la identificación de versiones, pero pueden modificarse.

Por este motivo, el identificador utilizado para los despliegues será el digest SHA-256.

Una versión publicada no debe reconstruirse ni sobrescribirse. Las correcciones deben generar una nueva versión.

## 6. Promoción entre ambientes

1. Construir los artefactos desde código integrado en main.
2. Publicar los artefactos en GHCR.
3. Registrar los digests.
4. Desplegar los artefactos en staging.
5. Validar funcionamiento y criterios de aceptación.
6. Promover los mismos digests a producción.

## 7. Seguridad

- Autenticación automatizada mediante GITHUB_TOKEN.
- Permisos limitados a las operaciones necesarias.
- Secretos excluidos del repositorio y de las imágenes.
- Configuración de ejecución independiente de los artefactos.

## 8. Rollback

Ante un fallo de despliegue, se utilizarán los digests registrados de una versión anterior estable, considerando la compatibilidad del esquema de base de datos.

## 9. Evidencias

Las evidencias de publicación y trazabilidad se almacenarán en `evidence/10-registry/`.