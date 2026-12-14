
const { test } = require('node:test');
const assert = require('node:assert/strict');
const { spawnSync } = require('node:child_process');
const path = require('node:path');

const validEnvironment = {
    ...process.env,
    PORT: '3000',
    APP_ENV: 'test',
    APP_VERSION: '1.0.0',
    DATABASE_URL: 'postgresql://test:test@localhost:5432/scm_test'
};

function executeConfig(overrides = {}) {
    const result = spawnSync(
        process.execPath,
        ['-e', "require('./src/config'); console.log('CONFIG_OK')"],
        {
            cwd: path.resolve(__dirname, '..'),
            env: {
                ...validEnvironment,
                ...overrides
            },
            encoding: 'utf8',
            timeout: 10000
        }
    );

    assert.ifError(result.error);
    assert.equal(result.signal, null);

    return result;
}

test('accepts a valid configuration', () => {
    const result = executeConfig();

    assert.equal(result.status, 0);
    assert.match(result.stdout, /CONFIG_OK/);
});

test('rejects an invalid application environment', () => {
    const result = executeConfig({
        APP_ENV: 'invalid'
    });

    assert.notEqual(result.status, 0);
});

test('rejects an invalid port', () => {
    const result = executeConfig({
        PORT: '99999'
    });

    assert.notEqual(result.status, 0);
});

test('rejects an invalid application version', () => {
    const result = executeConfig({
        APP_VERSION: 'invalid-version'
    });

    assert.notEqual(result.status, 0);
});

test('rejects an empty database URL', () => {
    const result = executeConfig({
        DATABASE_URL: ''
    });

    assert.notEqual(result.status, 0);
});

test('rejects an unsupported database protocol', () => {
    const result = executeConfig({
        DATABASE_URL: 'https://localhost/scm_test'
    });

    assert.notEqual(result.status, 0);
});

test('rejects an empty application version', () => {
    const result = executeConfig({
        APP_VERSION: ''
    });

    assert.notEqual(result.status, 0);
});
