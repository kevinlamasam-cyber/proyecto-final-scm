
const {
    test,
    before,
    beforeEach,
    after
} = require('node:test');

const assert = require('node:assert/strict');
const request = require('supertest');

// Protección de la base de datos de desarrollo
assert.equal(
    process.env.APP_ENV,
    'test',
    'Tests must run in test environment'
);

assert.ok(
    process.env.DATABASE_URL,
    'DATABASE_URL is required'
);

assert.equal(
    new URL(process.env.DATABASE_URL).pathname,
    '/scm_test',
    'Tests must use scm_test database'
);

const pool = require('../src/db');
const app = require('../src/app');

before(async () => {
    const result = await pool.query(
        'SELECT current_database() AS db'
    );

    assert.equal(result.rows[0].db, 'scm_test');
});

beforeEach(async () => {
    await pool.query(
        'TRUNCATE TABLE tasks RESTART IDENTITY'
    );
});

after(async () => {
    await pool.end();
});

test('GET /health returns service and database status', async () => {
    const response = await request(app).get('/health');

    assert.equal(response.status, 200);
    assert.equal(response.body.status, 'UP');
    assert.equal(response.body.service, 'scm-api');
    assert.equal(response.body.database, 'UP');
    assert.equal(response.body.environment, 'test');
});

test('GET /api/tasks returns an empty array', async () => {
    const response = await request(app).get('/api/tasks');

    assert.equal(response.status, 200);
    assert.deepEqual(response.body, []);
});

test('POST /api/tasks persists a task in PostgreSQL', async () => {
    const response = await request(app)
        .post('/api/tasks')
        .send({ title: 'Integration test task' });

    assert.equal(response.status, 201);
    assert.equal(response.body.title, 'Integration test task');
    assert.equal(response.body.completed, false);

    const result = await pool.query(
        'SELECT * FROM tasks WHERE id = $1',
        [response.body.id]
    );

    assert.equal(result.rowCount, 1);
    assert.equal(result.rows[0].title, 'Integration test task');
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

    assert.equal(created.status, 201);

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

    assert.equal(result.rows[0].title, 'Updated task');
    assert.equal(result.rows[0].completed, true);
});

test('DELETE /api/tasks/:id removes a persistent task', async () => {
    const created = await request(app)
        .post('/api/tasks')
        .send({ title: 'Task to delete' });

    assert.equal(created.status, 201);

    const response = await request(app)
        .delete(`/api/tasks/${created.body.id}`);

    assert.equal(response.status, 204);

    const result = await pool.query(
        'SELECT * FROM tasks WHERE id = $1',
        [created.body.id]
    );

    assert.equal(result.rowCount, 0);
});

test('PUT /api/tasks/:id returns 404 for missing task', async () => {
    const response = await request(app)
        .put('/api/tasks/999999')
        .send({ title: 'Missing task' });

    assert.equal(response.status, 404);
});

test('DELETE /api/tasks/:id returns 404 for missing task', async () => {
    const response = await request(app)
        .delete('/api/tasks/999999');

    assert.equal(response.status, 404);
});


test('GET /metrics returns application metrics', async () => {
  const response = await request(app).get('/metrics');

  assert.equal(response.status, 200);
  assert.equal(response.body.service, 'scm-api');
  assert.equal(response.body.environment, 'test');
  assert.equal(typeof response.body.requestsTotal, 'number');
  assert.equal(typeof response.body.errorsTotal, 'number');
  assert.equal(typeof response.body.averageResponseTimeMs, 'number');
});

test('metrics count HTTP requests', async () => {
  const initial = await request(app).get('/metrics');

  await request(app).get('/api/tasks');
  await request(app).get('/api/tasks');

  const final = await request(app).get('/metrics');

  assert.ok(
    final.body.requestsTotal >= initial.body.requestsTotal + 2
  );
});

test('metrics count client errors', async () => {
  const initial = await request(app).get('/metrics');

  const invalid = await request(app)
    .post('/api/tasks')
    .send({ title: '' });

  assert.equal(invalid.status, 400);

  const final = await request(app).get('/metrics');

  assert.ok(
    final.body.clientErrorsTotal >
    initial.body.clientErrorsTotal
  );
});

test('metrics expose valid performance values', async () => {
  const response = await request(app).get('/metrics');

  assert.ok(response.body.averageResponseTimeMs >= 0);
  assert.ok(response.body.uptimeSeconds >= 0);
  assert.ok(response.body.errorRatePercent >= 0);
  assert.ok(response.body.errorRatePercent <= 100);
});
