
require('dotenv').config({ quiet: true });

const errors = [];

const requiredVariables = [
    'PORT',
    'APP_ENV',
    'APP_VERSION',
    'DATABASE_URL'
];

for (const variable of requiredVariables) {
    if (!process.env[variable]?.trim()) {
        errors.push(`${variable} is required`);
    }
}

const port = Number(process.env.PORT);

if (!Number.isInteger(port) || port < 1 || port > 65535) {
    errors.push('PORT must be an integer between 1 and 65535');
}

const allowedEnvironments = [
    'dev',
    'test',
    'staging',
    'production'
];

if (!allowedEnvironments.includes(process.env.APP_ENV)) {
    errors.push('APP_ENV must be dev, test, staging or production');
}

if (!/^\d+\.\d+\.\d+$/.test(process.env.APP_VERSION || '')) {
    errors.push('APP_VERSION must follow MAJOR.MINOR.PATCH');
}

try {
    const databaseUrl = new URL(process.env.DATABASE_URL);

    if (!['postgres:', 'postgresql:'].includes(databaseUrl.protocol)) {
        errors.push('DATABASE_URL must use PostgreSQL');
    }

    if (!databaseUrl.hostname || databaseUrl.pathname.length < 2) {
        errors.push('DATABASE_URL must include host and database');
    }
} catch {
    errors.push('DATABASE_URL must be a valid URL');
}

if (errors.length > 0) {
    throw new Error(
        `Configuration validation failed:\n- ${errors.join('\n- ')}`
    );
}

module.exports = Object.freeze({
    port,
    environment: process.env.APP_ENV,
    version: process.env.APP_VERSION,
    databaseUrl: process.env.DATABASE_URL
});
