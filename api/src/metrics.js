
const metrics = {
  requestsTotal: 0,
  errorsTotal: 0,
  clientErrorsTotal: 0,
  durationTotalMs: 0,
  startedAt: Date.now()
};

function requestMetrics(req, res, next) {
  const started = process.hrtime.bigint();

  res.on('finish', () => {
    const durationMs =
      Number(process.hrtime.bigint() - started) / 1e6;

    metrics.requestsTotal += 1;
    metrics.durationTotalMs += durationMs;

    if (res.statusCode >= 500) {
      metrics.errorsTotal += 1;
    } else if (res.statusCode >= 400) {
      metrics.clientErrorsTotal += 1;
    }

    if (req.path !== '/health' && req.path !== '/metrics') {
      console.log(JSON.stringify({
        timestamp: new Date().toISOString(),
        level: res.statusCode >= 500 ? 'error' : 'info',
        event: 'http_request',
        service: 'scm-api',
        method: req.method,
        path: req.route?.path || 'unmatched',
        statusCode: res.statusCode,
        durationMs: Number(durationMs.toFixed(2))
      }));
    }
  });

  next();
}

function getMetrics() {
  return {
    requestsTotal: metrics.requestsTotal,
    errorsTotal: metrics.errorsTotal,
    clientErrorsTotal: metrics.clientErrorsTotal,
    averageResponseTimeMs: metrics.requestsTotal
      ? Number(
          (
            metrics.durationTotalMs /
            metrics.requestsTotal
          ).toFixed(2)
        )
      : 0,
    errorRatePercent: metrics.requestsTotal
      ? Number(
          (
            metrics.errorsTotal /
            metrics.requestsTotal * 100
          ).toFixed(2)
        )
      : 0,
    uptimeSeconds: Math.floor(
      (Date.now() - metrics.startedAt) / 1000
    )
  };
}

module.exports = {
  requestMetrics,
  getMetrics
};
