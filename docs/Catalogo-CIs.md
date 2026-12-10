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