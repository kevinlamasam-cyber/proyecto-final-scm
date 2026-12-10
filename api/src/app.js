
const express = require('express');
const cors = require('cors');
const pool = require('./db');

const app = express();

app.use(cors());
app.use(express.json());

// Health check
app.get('/health', async (req, res) => {
    try {
        await pool.query('SELECT 1');

        res.status(200).json({
            status: 'UP',
            service: 'scm-api',
            version: process.env.APP_VERSION || '0.1.0',
            environment: process.env.APP_ENV || 'dev',
            database: 'UP'
        });
    } catch {
        res.status(503).json({
            status: 'DOWN',
            service: 'scm-api',
            database: 'DOWN'
        });
    }
});

// Listar tareas
app.get('/api/tasks', async (req, res) => {
    const result = await pool.query(
        'SELECT * FROM tasks ORDER BY id'
    );

    res.json(result.rows);
});

// Crear tarea
app.post('/api/tasks', async (req, res) => {
    const { title } = req.body || {};

    if (
        typeof title !== 'string' ||
        !title.trim() ||
        title.trim().length > 255
    ) {
        return res.status(400).json({
            error: 'Invalid title'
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
    const id = Number(req.params.id);
    const { title, completed } = req.body || {};

    if (!Number.isInteger(id) || id < 1 || id > 2147483647) {
        return res.status(400).json({
            error: 'Invalid ID'
        });
    }

    if (
        title !== undefined &&
        (
            typeof title !== 'string' ||
            !title.trim() ||
            title.trim().length > 255
        )
    ) {
        return res.status(400).json({
            error: 'Invalid title'
        });
    }

    if (
        completed !== undefined &&
        typeof completed !== 'boolean'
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
            id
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
    const id = Number(req.params.id);

    if (!Number.isInteger(id) || id < 1 || id > 2147483647) {
        return res.status(400).json({
            error: 'Invalid ID'
        });
    }

    const result = await pool.query(
        'DELETE FROM tasks WHERE id = $1',
        [id]
    );

    if (result.rowCount === 0) {
        return res.status(404).json({
            error: 'Task not found'
        });
    }

    res.status(204).send();
});

// Manejo centralizado de errores
app.use((err, _req, res, _next) => {
    console.error('API error:', err.message);

    res.status(500).json({
        error: 'Internal server error'
    });
});

module.exports = app;
