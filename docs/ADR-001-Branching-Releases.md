# ADR-001: Branching & Releases

## Estado

Aceptado.

## Contexto

El proyecto requiere un mecanismo de control de cambios
que garantice la trazabilidad, estabilidad y gestión
de versiones del software.

El desarrollo será realizado por un único estudiante.

## Decisión

Se utilizará un monorepositorio en GitHub con una
estrategia de desarrollo basada en Trunk-Based Development.

Se establecen las siguientes políticas:

- Rama main protegida.
- Prohibición de push directo a main.
- Ramas de trabajo de corta duración.
- Pull Requests obligatorios.
- Tickets asociados a cada cambio.
- Validación automática mediante CI.
- Conventional Commits.
- Versionado semántico (SemVer).
- Release notes para cada versión.

## Versiones planificadas

- v0.1.0: Fundaciones SCM.
- v0.2.0: Configuración y entornos.
- v1.0.0: Entrega final.

## Justificación

El monorepositorio facilita la administración del
backend, frontend, infraestructura y documentación.

Las ramas de corta duración reducen los conflictos
y permiten mantener una integración continua.

## Consecuencias positivas

- Mayor trazabilidad de cambios.
- Historial auditable.
- Automatización de validaciones.
- Facilidad de mantenimiento.
- Control de releases.

## Limitaciones

Al tratarse de un proyecto individual, la revisión
independiente de Pull Requests requiere la participación
de un colaborador o docente.

La adaptación del calendario y de las revisiones
queda sujeta a autorización del docente.

## Responsable

@kevinlamasam-cyber
