# ADR-003: Dockerización y contrato de configuración

## Estado

Aceptado.

## Fecha

2026-12-11

## Ticket relacionado

SCM-005.

## Contexto

El proyecto necesita garantizar que la aplicación pueda ejecutarse de manera reproducible en diferentes ambientes, evitando dependencias de configuraciones particulares de los equipos de desarrollo.

También se requiere mantener la persistencia de datos, gestionar las variables de configuración, proteger los secretos y preparar el sistema para la promoción de artefactos inmutables.

## Decisión

Se adopta Docker como mecanismo de empaquetado y Docker Compose como herramienta de orquestación local.

La arquitectura está compuesta por:

- Backend Node.js y Express.
- Frontend React y Vite servido mediante Nginx.
- PostgreSQL 16.
- Servicio independiente para ejecutar migraciones versionadas.

Se establece un contrato de configuración que valida las variables obligatorias durante el arranque del backend.

Las migraciones deben finalizar exitosamente antes de iniciar el backend. El frontend depende de la disponibilidad del backend.

Los datos de PostgreSQL se almacenan en un volumen persistente.

## Alternativas consideradas

| Alternativa | Evaluación |
|---|---|
| Instalación manual | Mayor dependencia del entorno y menor reproducibilidad. |
| Máquinas virtuales | Mayor consumo de recursos y complejidad operativa. |
| Kubernetes | Complejidad innecesaria para el alcance actual del MVP. |
| Docker y Docker Compose | Reproducibilidad, aislamiento y facilidad de operación. |

## Justificación

Docker permite empaquetar las dependencias de la aplicación y reducir las diferencias entre ambientes.

Nginx proporciona un punto de acceso unificado para el frontend y las solicitudes al backend.

El contrato de configuración evita iniciar la aplicación con parámetros inválidos o incompletos.

## Consecuencias positivas

- Entornos reproducibles.
- Separación de responsabilidades.
- Persistencia independiente del ciclo de vida de los contenedores.
- Validación temprana de configuración.
- Health checks para verificar disponibilidad.
- Logs estructurados para diagnóstico.
- Preparación para publicación y promoción de imágenes mediante digest.

## Consecuencias negativas

- Dependencia de Docker.
- Consumo adicional de recursos.
- Necesidad de mantener Dockerfiles y configuraciones.
- Mayor complejidad inicial de diagnóstico.

## Riesgos y mitigaciones

| Riesgo | Mitigación |
|---|---|
| Configuración inválida | Validación obligatoria durante el arranque. |
| Pérdida de datos | Volumen persistente de PostgreSQL. |
| Fallo de migraciones | Bloqueo del arranque del backend. |
| Exposición de secretos | Archivos de entorno excluidos de Git y de las imágenes. |
| Dependencias ausentes | Instalación reproducible mediante npm ci y pruebas automatizadas. |
| Regresiones funcionales | Pruebas de integración y validación del CRUD persistente. |
| Diferencias entre ambientes | Promoción futura de imágenes mediante digest inmutable. |

## Validación

Se verificó localmente:

- Construcción de imágenes Docker.
- Arranque coordinado de servicios.
- Ejecución automática de migraciones.
- Rechazo de configuraciones inválidas.
- Health checks.
- Operaciones CRUD.
- Persistencia después de recrear contenedores.
- Logs estructurados.

## Evidencias

- evidence/08-docker/
- evidence/09-configuracion/

## Resultado

La arquitectura dockerizada proporciona una base reproducible para implementar la publicación de artefactos, los despliegues y las releases del proyecto.