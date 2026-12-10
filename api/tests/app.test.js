
const { test, before, beforeEach, after } = require('node:test');
const assert = require('node:assert/strict');
const request = require('supertest');

const databaseUrl = process.env.DATABASE_URL;

if (
    process.env.APP_ENV !== 'test' ||
    !databaseUrl ||
    new URL(databaseUrl).pathname !== '/scm_test'
) {
    throw new Error(
        'Tests must use the scm_test database'
    );
}

const pool = require('../src/db');
const app = require('../src/app');

before(async () => {
    const result = await pool.query(
        'SELECT current_database() AS name'
    );

    assert.equal(result.rows[0].name, 'scm_test');
});

beforeEach(async () => {
    await pool.query(
        'TRUNCATE TABLE tasks RESTART IDENTITY'
    );
});

after(async () => {
    await pool.end();
});

test('GET /health returns API and database status', async () => {
    const response = await request(app).get('/health');

    assert.equal(response.status, 200);
    assert.equal(response.body.status, 'UP');
    assert.equal(response.body.database, 'UP');
});

test('GET /api/tasks returns an empty array', async () => {
    const response = await request(app).get('/api/tasks');

    assert.equal(response.status, 200);
    assert.deepEqual(response.body, []);
});

test('POST /api/tasks creates a persistent task', async () => {
    const response = await request(app)
        .post('/api/tasks')
        .send({ title: 'Integration test task' });

    assert.equal(response.status, 201);
    assert.equal(response.body.completed, false);

    const result = await pool.query(
        'SELECT * FROM tasks WHERE id = $1',
        [response.body.id]
    );

    assert.equal(result.rowCount, 1);
    assert.equal(
        result.rows[0].title,
        'Integration test task'
    );
});

test('POST /api/tasks rejects invalid title', async () => {
    const response = await request(app)
        .post('/api/tasks')
        .send({ title: '' });

    assert.equal(response.status, 400);
});

test('PUT /api/tasks/:id updates a persistent task', async () => {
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

    const result = await pool.query(
        'SELECT * FROM tasks WHERE id = $1',
        [created.body.id]
    );

    assert.equal(result.rows[0].completed, true);
});

test('DELETE /api/tasks/:id removes a persistent task', async () => {
    const created = await request(app)
        .post('/api/tasks')
        .send({ title: 'Task to delete' });

    const response = await request(app)
        .delete(`/api/tasks/${created.body.id}`);

    assert.equal(response.status, 204);

    const result = await pool.query(
        'SELECT * FROM tasks WHERE id = $1',
        [created.body.id]
    );

    assert.equal(result.rowCount, 0);
});

test('PUT returns 404 for nonexistent task', async () => {
    const response = await request(app)
        .put('/api/tasks/9999')
        .send({ completed: true });

    assert.equal(response.status, 404);
});

test('DELETE returns 404 for nonexistent task', async () => {
    const response = await request(app)
        .delete('/api/tasks/9999');

    assert.equal(response.status, 404);
});
