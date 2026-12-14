import MetricsController from './app/Http/Controllers/MetricsController.js';
import HttpMetricsMiddleware from './app/Http/Middlewares/HttpMetricsMiddleware.js';
import registerListCacheHooks from './bootstrap/registerListCacheHooks.js';
import { startListCache } from './app/Services/ListCacheService.js';
import registerUserIndexHooks from './bootstrap/registerUserIndexHooks.js';
import express from 'express';
import chalk from 'chalk';

import router from './routes/router.js';
import app from "./bootstrap/app.js";

/** Inicializador */
app();
registerUserIndexHooks();
registerListCacheHooks();
startListCache();

/** */
/** Iniciar roteador */
const web = express();

/** Registrar as Rotas */
web.use(HttpMetricsMiddleware);
web.use('/', router);

const metricsApp = express();
metricsApp.get('/metrics', MetricsController);
metricsApp.listen(9464, process.env.METRICS_HOST ?? '127.0.0.1');


const port = process.env.NODE_WEB_PORT;

web.listen(port, () => {
    console.log(chalk.green(`Servidor node web rodando na porta ${port}`));
});
