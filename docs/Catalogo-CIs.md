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

## CI-002 — Integración con PostgreSQL

**Ticket asociado:** SCM-003

**Workflow:** `.github/workflows/ci.yml`

**Job:** Backend CI

**Disparadores:**
- Pull Request hacia main.
- Push hacia main.
- Ejecución manual.

**Entorno de ejecución:**
- Ubuntu.
- Node.js 24.
- PostgreSQL 16 Alpine.
- Base de datos temporal scm_test.

**Validaciones automatizadas:**

| Validación | Comando |
|---|---|
| Instalación reproducible | npm ci |
| Análisis estático | npm run lint |
| Verificación de compilación | npm run build |
| Migraciones versionadas | npm run migrate:up |
| Pruebas de integración | npm test |
| Auditoría de dependencias | npm audit --audit-level=high |

**Criterios de aceptación:**
- PostgreSQL disponible y saludable.
- Migraciones ejecutadas correctamente.
- Ocho pruebas de integración exitosas.
- Cero errores de análisis estático y compilación.
- Sin vulnerabilidades de severidad alta o crítica detectadas por la auditoría.

**Aislamiento:** la base de datos utilizada por CI es temporal e independiente de los ambientes de desarrollo y producción.

**Política de integración:** cualquier fallo bloquea la integración del Pull Request hacia main.

**Evidencias:** `evidence/05-pipelines/` y `evidence/06-database/`.