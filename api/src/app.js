
const express = require('express');
const cors = require('cors');
const config = require('./config');
const pool = require('./db');
const {
  requestMetrics,
  getMetrics
} = require('./metrics');

const app = express();
app.use(requestMetrics);

app.use(cors());
app.use(express.json());

function validId(id) {
    const value = Number(id);

    return Number.isInteger(value)
        && value > 0
        && value <= 2147483647;
}

// Health check
app.get('/health', async (req, res) => {
    try {
        await pool.query('SELECT 1');

        res.status(200).json({
            status: 'UP',
            service: 'scm-api',
            version: config.version,
            environment: config.environment,
            database: 'UP'
        });
    } catch {
        res.status(503).json({
            status: 'DOWN',
            service: 'scm-api',
            version: config.version,
            environment: config.environment,
            database: 'DOWN'
        });
    }
});

// Listar tareas
app.get('/api/tasks', async (req, res) => {
    const result = await pool.query(
        'SELECT * FROM tasks ORDER BY id ASC'
    );

    res.json(result.rows);
});

// Crear tarea
app.post('/api/tasks', async (req, res) => {
    const { title } = req.body || {};

    if (
        typeof title !== 'string'
        || !title.trim()
        || title.trim().length > 255
    ) {
        return res.status(400).json({
            error: 'Title is required and must not exceed 255 characters'
        });
    }

    const result = await pool.query(
        `INSERT INTO tasks (title)
         VALUES ($1)
         RETURNING *`,
        [title.trim()]
    );

    res.status(201).json(result.rows[0]);
});

// Actualizar tarea
app.put('/api/tasks/:id', async (req, res) => {
    const { id } = req.params;
    const { title, completed } = req.body || {};

    if (!validId(id)) {
        return res.status(400).json({
            error: 'Invalid task ID'
        });
    }

    if (
        title !== undefined
        && (
            typeof title !== 'string'
            || !title.trim()
            || title.trim().length > 255
        )
    ) {
        return res.status(400).json({
            error: 'Invalid title'
        });
    }

    if (
        completed !== undefined
        && typeof completed !== 'boolean'
    ) {
        return res.status(400).json({
            error: 'Invalid completed value'
        });
    }

    const result = await pool.query(
        `UPDATE tasks
         SET title = COALESCE($1, title),
             completed = COALESCE($2, completed)
         WHERE id = $3
         RETURNING *`,
        [
            title === undefined ? null : title.trim(),
            completed ?? null,
            Number(id)
        ]
    );

    if (result.rowCount === 0) {
        return res.status(404).json({
            error: 'Task not found'
        });
    }

    res.json(result.rows[0]);
});

// Eliminar tarea
app.delete('/api/tasks/:id', async (req, res) => {
    const { id } = req.params;

    if (!validId(id)) {
        return res.status(400).json({
            error: 'Invalid task ID'
        });
    }

    const result = await pool.query(
        'DELETE FROM tasks WHERE id = $1',
        [Number(id)]
    );

    if (result.rowCount === 0) {
        return res.status(404).json({
            error: 'Task not found'
        });
    }

    res.status(204).send();
});

app.get('/metrics', (req, res) => {
  res.json({
    service: 'scm-api',
    version: config.version,
    environment: config.environment,
    ...getMetrics()
  });
});

// Manejo centralizado de errores
app.use((err, req, res, _next) => {
    console.error(JSON.stringify({
        timestamp: new Date().toISOString(),
        level: 'error',
        event: 'request_failed',
        service: 'scm-api',
        method: req.method,
        path: req.route?.path || 'unmatched',
        errorCode: err.code || 'INTERNAL_ERROR'
    }));

    res.status(500).json({
        error: 'Internal server error'
    });
});

module.exports = app;
