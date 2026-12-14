import SearchUsersController from '../app/Http/Controllers/SearchUsersController.js';
import DeleteMeController from '../app/Http/Controllers/DeleteMeController.js';
import profileImageRouter from './apis/profileImageRouter.js';
import enrollmentRouter from './apis/enrollmentRouter.js';
/**
 * Arquivo principal de rotas da aplicação.
 * Define todas as rotas da API REST e servindo de arquivos estáticos.
 */

import { Router } from 'express';
import express from 'express';
import path from 'path';
import CONSTANTS from '../bootstrap/config.js';
import ListFilesController from '../app/Http/Controllers/ListFilesController.js';
import GetFileController from '../app/Http/Controllers/GetFileController.js';
import Return404Controller from '../app/Http/Controllers/Return404Controller.js';
import CreateUserController from '../app/Http/Controllers/UserApi/CreateUserController.js';
import ListUserController from '../app/Http/Controllers/UserApi/ListUserController.js';
import addressRouter from './apis/addressRouter.js';
import courseRouter from './apis/courseRouter.js';
import fileUpload from 'express-fileupload';
import swaggerUi from 'swagger-ui-express';
import LoginController from '../app/Http/Controllers/LoginController.js';
import AuthMiddleware from '../app/Http/Middlewares/AuthMiddleware.js';
import ParseCookiesMiddleware from '../app/Http/Middlewares/ParseCookiesMiddleware.js';
import GetMeController from '../app/Http/Controllers/GetMeController.js';
import UpdateMeController from '../app/Http/Controllers/UpdateMeController.js';
import SwaggerDoc from '../app/Http/SwaggerDoc.js';
import SlowHttpController from '../app/Http/Controllers/SlowHttpController.js';

const router = Router();

/**
 * Middleware para parsear requisições com Content-Type: application/json
 * Permite receber e processar dados JSON no body das requisições
 */
router.use(express.json());

/**
 * Middleware para parsear requisições com Content-Type: application/x-www-form-urlencoded
 * Permite receber dados enviados por formulários HTML tradicionais
 */
router.use(express.urlencoded({ extended: true }));

/**
 * Middleware para upload de arquivos
 * Adiciona suporte a multipart/form-data para envio de arquivos
 */
router.use(fileUpload());

/**
 * Rota para obter um arquivo específico
 * GET /arquivo?file=nome_do_arquivo
 */
router.get("/arquivo", GetFileController);

/**
 * Rota raiz que lista todos os arquivos disponíveis na pasta 'public'
 * GET /
 */
router.get('/', ListFilesController);

/**
 * Middleware para servir arquivos estáticos da pasta 'public'
 * Qualquer arquivo em public/ será acessível diretamente
 * Ex: public/teste.css será acessível em /teste.css
 */
router.use(express.static(path.join(CONSTANTS.DIR, 'public')));

/**
 * Rota de documentação Swagger
 * Usa swagger-ui-express com o spec gerado pelo DocSwaggerController.
 */
router.use('/docs', swaggerUi.serve, swaggerUi.setup(SwaggerDoc()));

/**
 * ========================================
 * ROTAS DE API REST
 * ========================================
 */

/** Login */
router.post('/login', LoginController);

router.use(ParseCookiesMiddleware);

router.post('/logout', AuthMiddleware, (request, response) => {
    response.clearCookie('auth_token', {
        httpOnly: true,
        sameSite: 'strict',
        path: '/',
    })
    return response.sendStatus(204)
});

router.get('/me', AuthMiddleware, GetMeController);
router.put('/me', AuthMiddleware, UpdateMeController);
router.delete('/me', AuthMiddleware, DeleteMeController);
router.use('/me/image', AuthMiddleware, profileImageRouter);

/** Router para usuários */
router.post('/users', CreateUserController);
router.get('/users', AuthMiddleware, ListUserController);
router.get('/search/users', AuthMiddleware, SearchUsersController);

/** Router para endereços */
router.use("/me/addresses", AuthMiddleware, addressRouter);
router.use("/me/courses", AuthMiddleware, enrollmentRouter);

/** Router para cursos */
router.use("/courses", AuthMiddleware, courseRouter);

/** TF 14 */
router.get('/tf14', SlowHttpController);

/**
 * Fallback 404 para requisições não encontradas
 * Captura qualquer rota que não foi definida acima
 * e retorna um erro 404 apropriado
 */
router.use(Return404Controller);

export default router;
