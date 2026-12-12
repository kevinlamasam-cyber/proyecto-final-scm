# Arquitectura del sistema SCM Task Manager

## Descripción

Aplicación web para la gestión de tareas, implementada mediante una arquitectura de tres capas y servicios dockerizados.

## Componentes

| Componente | Tecnología | Responsabilidad |
|---|---|---|
| Frontend | React, Vite y Nginx | Interfaz de usuario y proxy inverso |
| Backend | Node.js y Express | API REST y lógica de negocio |
| Base de datos | PostgreSQL 16 | Persistencia de información |
| Migraciones | node-pg-migrate | Versionamiento del esquema |
| Orquestación | Docker Compose | Coordinación de servicios |
| Integración continua | GitHub Actions | Validación automatizada |

## Flujo de comunicación

1. El usuario accede al frontend mediante el puerto 8080.
2. Nginx sirve los archivos estáticos de React.
3. Las solicitudes REST son redirigidas al backend.
4. El backend ejecuta consultas parametrizadas en PostgreSQL.
5. PostgreSQL conserva los datos mediante un volumen persistente.

## Orden de arranque

1. PostgreSQL inicia y supera su health check.
2. El servicio de migraciones actualiza el esquema.
3. El backend inicia después de finalizar las migraciones.
4. El frontend inicia cuando el backend está saludable.

## Observabilidad

El endpoint /health verifica la disponibilidad del backend y su conexión con PostgreSQL.

El backend genera logs estructurados en formato JSON.

## Seguridad

- Secretos excluidos del repositorio.
- Consultas SQL parametrizadas.
- Validación de entradas.
- Validación de configuración durante el arranque.
- Backend ejecutado como usuario no privilegiado.
- Puertos locales publicados únicamente en la interfaz de loopback.
- Dependencias verificadas mediante auditorías automatizadas.

## Decisiones arquitectónicas

- ADR-001: Estrategia de branching y releases.
- ADR-002: Persistencia y migraciones.
- ADR-003: Dockerización y configuración.