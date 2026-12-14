# Catálogo de Configuration Items (CIs)

## Objetivo

Identificar los elementos de configuración del sistema,
sus responsables y mecanismos de control.

## Catálogo inicial

| ID | Elemento | Ubicación | Control |
|---|---|---|---|
| CI-001 | Backend API | api/ | Git |
| CI-002 | Frontend Web | web/ | Git |
| CI-003 | Migraciones DB | db/ | Git |
| CI-004 | Dockerfiles | api/ y web/ | Git |
| CI-005 | Docker Compose | docker-compose.yml | Git |
| CI-006 | Pipeline CI/CD | .github/workflows/ | Git |
| CI-007 | Scripts operativos | ops/ | Git |
| CI-008 | Contrato de configuración | docs/ | Git |
| CI-009 | Secretos | Variables protegidas | Acceso restringido |
| CI-010 | Imagen Backend | GHCR | Versión y digest |
| CI-011 | Imagen Frontend | GHCR | Versión y digest |
| CI-012 | Documentación | docs/ | Git |
| CI-013 | Evidencias | evidence/ | Git |
| CI-014 | Release notes | CHANGELOG.md | Git |
| CI-015 | Políticas SCM | .github/ | Git |

## Responsable

Todos los elementos están bajo responsabilidad de
@kevinlamasam-cyber.

## Control de cambios

Cada modificación deberá estar asociada a:

1. Ticket.
2. Rama de trabajo.
3. Commit.
4. Pull Request.
5. Validación CI, cuando esté habilitada.
6. Evidencia correspondiente.

## Estado

Catálogo inicial de elementos existentes y planificados.

Se actualizará conforme avance la implementación.

## CI-003 — Integración continua del frontend

**Ticket asociado:** SCM-004

**Workflow:** `.github/workflows/ci.yml`

**Job:** Frontend CI

**Tecnologías:** React, Vite, Vitest y React Testing Library.

### Disparadores

- Pull Request hacia main.
- Push hacia main.
- Ejecución manual.

### Validaciones automatizadas

| Validación | Comando |
|---|---|
| Instalación reproducible | npm ci |
| Análisis estático | npm run lint |
| Pruebas automatizadas | npm test |
| Compilación | npm run build |
| Auditoría de seguridad | npm audit --audit-level=high |

### Criterios de aceptación

- Ocho pruebas automatizadas exitosas.
- Cero errores de lint.
- Compilación exitosa.
- Sin vulnerabilidades altas o críticas detectadas.

**Artefacto de compilación:** `frontend/dist/`

**Política de integración:** Backend CI y Frontend CI deberán finalizar exitosamente antes de integrar cambios hacia main.

**Evidencias:** `evidence/07-frontend/` y `evidence/05-pipelines/`.

## CI-004 — Publicación de artefactos Docker

**Ticket:** SCM-006

**Workflow:** `.github/workflows/publish.yml`

**Nombre:** SCM Artifact Publication

### Objetivo

Automatizar la validación, construcción y publicación de artefactos Docker en GitHub Container Registry (GHCR), garantizando la trazabilidad entre código fuente, versión y artefactos publicados.

### Disparador

Publicación de etiquetas Git con formato `vMAJOR.MINOR.PATCH`.

### Etapas

| Etapa | Descripción |
|---|---|
| Validate Backend | Dependencias, lint, build, migraciones, pruebas y auditoría. |
| Validate Frontend | Dependencias, lint, pruebas, build y auditoría. |
| Validate Release Source | Verificación de versión y pertenencia del commit a main. |
| Login GHCR | Autenticación mediante GITHUB_TOKEN. |
| Build and Publish Backend | Construcción y publicación de imagen backend. |
| Build and Publish Frontend | Construcción y publicación de imagen frontend. |
| Artifact Manifest | Registro de versión, commit y digests SHA-256. |

### Artefactos publicados

- `ghcr.io/kevinlamasam-cyber/scm-api`
- `ghcr.io/kevinlamasam-cyber/scm-frontend`
- `artifact-manifest.json`

### Identificación de artefactos

Cada imagen se identifica mediante:

- Etiqueta de versión semántica.
- Etiqueta asociada al commit SHA.
- Digest SHA-256.

### Criterios de aceptación

- Validaciones de backend y frontend exitosas.
- Migraciones ejecutadas correctamente.
- Publicación de ambas imágenes en GHCR.
- Manifiesto con los digests de ambas imágenes.
- Credenciales no almacenadas en Git.
- Trazabilidad entre commit, release y artefactos.

### Política de promoción

Los despliegues en staging y producción utilizarán referencias por digest. No se reconstruirán las imágenes durante la promoción entre ambientes.

### Evidencias

Directorio `evidence/10-registry/`.

## CI-005 — Automatización local de despliegues

### Ticket

SCM-008.

### Tipo

Automatización operativa de despliegue y promoción.

### Componentes

- `scripts/deploy.ps1`
- `scripts/smoke-test.ps1`
- `scripts/rollback.ps1`
- `deploy/compose.yml`
- `deploy/manifests/`

### Entradas

- Ambiente objetivo.
- Manifiesto de release.
- Configuración externa.
- Artefactos publicados en GHCR.

### Validaciones

- Correspondencia entre etiqueta y commit.
- Formato de digests.
- Validación previa en staging.
- Disponibilidad de servicios.
- Conexión con PostgreSQL.
- Versión desplegada.
- Respuesta HTTP del frontend y API.

### Salidas

- Estado del despliegue.
- Manifiesto actual.
- Manifiesto anterior cuando corresponda.
- Historial de operaciones.
- Duración y resultado.

### Criterios de aceptación

- Despliegue sin reconstrucción.
- Promoción con los mismos digests.
- Bloqueo de versiones no validadas.
- Persistencia de datos.
- Smoke tests exitosos.

### Observaciones

Esta automatización es local y complementa los pipelines de integración continua y publicación de artefactos.

### Evidencias

`evidence/13-deployment/`.

## CI-006 — Validación final de calidad v1.0.0

### Objetivo

Garantizar la estabilidad de la aplicación mediante pruebas automatizadas del contrato de configuración, integración con PostgreSQL, observabilidad y comportamiento del frontend.

### Elementos controlados

- Código fuente del backend.
- Código fuente del frontend.
- Contrato de configuración.
- Migraciones versionadas.
- Dependencias y archivos lock.
- Pruebas automatizadas.
- Workflows de integración continua.

### Controles

- Instalación reproducible mediante npm ci.
- Análisis estático mediante ESLint.
- Compilación y validación sintáctica.
- Migraciones sobre PostgreSQL de pruebas.
- 19 pruebas automatizadas del backend.
- 14 pruebas automatizadas del frontend.
- Auditoría de dependencias con umbral high.
- Validación de configuración mediante procesos independientes.

### Criterios de aceptación

- 33 pruebas automatizadas exitosas.
- Backend CI exitoso.
- Frontend CI exitoso.
- Sin errores de lint o build.
- Auditoría conforme al umbral establecido.
- Integración exclusivamente mediante Pull Request.

### Trazabilidad

- Ticket: SCM-010.
- Rama: feature/scm-010-release-v100.
- Release objetivo: v1.0.0.
- Evidencias: evidence/16-release-v100/.