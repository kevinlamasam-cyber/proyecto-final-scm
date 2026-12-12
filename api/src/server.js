
const config = require('./config');
const app = require('./app');

app.listen(config.port, '0.0.0.0', () => {
    console.log(JSON.stringify({
        timestamp: new Date().toISOString(),
        level: 'info',
        event: 'server_started',
        service: 'scm-api',
        version: config.version,
        environment: config.environment,
        port: config.port
    }));
});
