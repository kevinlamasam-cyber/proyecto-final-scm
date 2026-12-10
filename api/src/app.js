
const express = require('express');
const cors = require('cors');

const app = express();

app.use(cors());
app.use(express.json());

let tasks = [];
let nextId = 1;

// Health check
app.get('/health', (req, res) => {
    res.status(200).json({
        status: 'UP',
        service: 'scm-api',
        version: process.env.APP_VERSION || '0.1.0',
        environment: process.env.APP_ENV || 'dev'
    });
});

// Listar tareas
app.get('/api/tasks', (req, res) => {
    res.json(tasks);
});

// Crear tarea
app.post('/api/tasks', (req, res) => {
    const { title } = req.body;

    if (typeof title !== 'string' || !title.trim()) {
        return res.status(400).json({
            error: 'Title is required'
        });
    }

    const task = {
        id: nextId++,
        title: title.trim(),
        completed: false
    };

    tasks.push(task);

    res.status(201).json(task);
});

// Actualizar tarea
app.put('/api/tasks/:id', (req, res) => {
    const task = tasks.find(
        t => t.id === Number(req.params.id)
    );

    if (!task) {
        return res.status(404).json({
            error: 'Task not found'
        });
    }

    const { title, completed } = req.body;

    if (title !== undefined) {
        if (typeof title !== 'string' || !title.trim()) {
            return res.status(400).json({
                error: 'Invalid title'
            });
        }

        task.title = title.trim();
    }

    if (completed !== undefined) {
        if (typeof completed !== 'boolean') {
            return res.status(400).json({
                error: 'Invalid completed value'
            });
        }

        task.completed = completed;
    }

    res.json(task);
});

// Eliminar tarea
app.delete('/api/tasks/:id', (req, res) => {
    const index = tasks.findIndex(
        t => t.id === Number(req.params.id)
    );

    if (index === -1) {
        return res.status(404).json({
            error: 'Task not found'
        });
    }

    tasks.splice(index, 1);

    res.status(204).send();
});

module.exports = app;
