
const { test } = require('node:test');
const assert = require('node:assert/strict');
const request = require('supertest');
const app = require('../src/app');

test('GET /health returns service status', async () => {
    const response = await request(app).get('/health');

    assert.equal(response.status, 200);
    assert.equal(response.body.status, 'UP');
    assert.equal(response.body.service, 'scm-api');
});

test('GET /api/tasks returns an array', async () => {
    const response = await request(app).get('/api/tasks');

    assert.equal(response.status, 200);
    assert.ok(Array.isArray(response.body));
});

test('POST /api/tasks creates a task', async () => {
    const response = await request(app)
        .post('/api/tasks')
        .send({ title: 'Test task' });

    assert.equal(response.status, 201);
    assert.equal(response.body.title, 'Test task');
    assert.equal(response.body.completed, false);
    assert.ok(response.body.id);
});

test('POST /api/tasks rejects invalid title', async () => {
    const response = await request(app)
        .post('/api/tasks')
        .send({ title: '' });

    assert.equal(response.status, 400);
});

test('PUT /api/tasks/:id updates a task', async () => {
    const created = await request(app)
        .post('/api/tasks')
        .send({ title: 'Original task' });

    const response = await request(app)
        .put(`/api/tasks/${created.body.id}`)
        .send({
            title: 'Updated task',
            completed: true
        });

    assert.equal(response.status, 200);
    assert.equal(response.body.title, 'Updated task');
    assert.equal(response.body.completed, true);
});

test('DELETE /api/tasks/:id removes a task', async () => {
    const created = await request(app)
        .post('/api/tasks')
        .send({ title: 'Task to delete' });

    const response = await request(app)
        .delete(`/api/tasks/${created.body.id}`);

    assert.equal(response.status, 204);

    const tasks = await request(app).get('/api/tasks');

    assert.ok(
        !tasks.body.some(task => task.id === created.body.id)
    );
});
