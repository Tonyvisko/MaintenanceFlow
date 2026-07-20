import { Router } from 'express';
import { GatewayController } from '../controllers/gateway.controller';
import { ServiceClient, HealthCheckService, ServiceRegistry } from '../services/service.registry';
import { verifyJWT, checkRole } from '../middleware/auth.middleware';
import { UserRole } from '../../../shared/types/index';
import { HTTP_STATUS } from '../../../shared/constants/index';

export const createGatewayRouter = () => {
    const router = Router();
    const registry = new ServiceRegistry();
    const serviceClient = new ServiceClient(registry);
    const healthCheck = new HealthCheckService(registry);
    const controller = new GatewayController(serviceClient, healthCheck);

    router.get('/health', controller.health);
    router.get('/status', controller.status);

    router.post('/api/auth/login', controller.login);
    router.post('/api/auth/register', controller.register);
    router.post('/api/auth/refresh', controller.refresh);

    router.use('/api/auth', verifyJWT);
    router.get('/api/auth/profile', controller.profile);
    router.post('/api/auth/logout', controller.logout);

    router.use('/api/users', verifyJWT, checkRole(UserRole.ADMIN));
    router.all('/api/users/*', async (req, res, next) => {
        try {
            const result = await serviceClient.forwardRequest('USER_SERVICE', req.method, `/users${req.path.replace('/api/users', '')}`, req.body, req.headers);
            res.status((result as any).status || HTTP_STATUS.OK).json(result);
        } catch (error: any) {
            if (error.status) {
                res.status(error.status).json(error.data);
            } else {
                next(error);
            }
        }
    });

    router.use('/api/devices', verifyJWT);
    router.all('/api/devices/*', async (req, res, next) => {
        try {
            const result = await serviceClient.forwardRequest('DEVICE_SERVICE', req.method, `/devices${req.path.replace('/api/devices', '')}`, req.body, req.headers);
            res.status((result as any).status || HTTP_STATUS.OK).json(result);
        } catch (error: any) {
            if (error.status) {
                res.status(error.status).json(error.data);
            } else {
                next(error);
            }
        }
    });

    router.use('/api/maintenance', verifyJWT);
    router.all('/api/maintenance/*', async (req, res, next) => {
        try {
            const result = await serviceClient.forwardRequest('MAINTENANCE_SERVICE', req.method, `/maintenance${req.path.replace('/api/maintenance', '')}`, req.body, req.headers);
            res.status((result as any).status || HTTP_STATUS.OK).json(result);
        } catch (error: any) {
            if (error.status) {
                res.status(error.status).json(error.data);
            } else {
                next(error);
            }
        }
    });

    router.use('/api/inventory', verifyJWT);
    router.all('/api/inventory/*', async (req, res, next) => {
        try {
            const result = await serviceClient.forwardRequest('INVENTORY_SERVICE', req.method, `/inventory${req.path.replace('/api/inventory', '')}`, req.body, req.headers);
            res.status((result as any).status || HTTP_STATUS.OK).json(result);
        } catch (error: any) {
            if (error.status) {
                res.status(error.status).json(error.data);
            } else {
                next(error);
            }
        }
    });

    router.use('/api/notifications', verifyJWT);
    router.all('/api/notifications/*', async (req, res, next) => {
        try {
            const result = await serviceClient.forwardRequest('NOTIFICATION_SERVICE', req.method, `/notifications${req.path.replace('/api/notifications', '')}`, req.body, req.headers);
            res.status((result as any).status || HTTP_STATUS.OK).json(result);
        } catch (error: any) {
            if (error.status) {
                res.status(error.status).json(error.data);
            } else {
                next(error);
            }
        }
    });

    router.use('/api/ai', verifyJWT);
    router.all('/api/ai/*', async (req, res, next) => {
        try {
            const result = await serviceClient.forwardRequest('AI_SERVICE', req.method, `/ai${req.path.replace('/api/ai', '')}`, req.body, req.headers);
            res.status((result as any).status || HTTP_STATUS.OK).json(result);
        } catch (error: any) {
            if (error.status) {
                res.status(error.status).json(error.data);
            } else {
                next(error);
            }
        }
    });

    router.use('/api/reports', verifyJWT, checkRole(UserRole.ADMIN, UserRole.MANAGER));
    router.all('/api/reports/*', async (req, res, next) => {
        try {
            const result = await serviceClient.forwardRequest('REPORT_SERVICE', req.method, `/reports${req.path.replace('/api/reports', '')}`, req.body, req.headers);
            res.status((result as any).status || HTTP_STATUS.OK).json(result);
        } catch (error: any) {
            if (error.status) {
                res.status(error.status).json(error.data);
            } else {
                next(error);
            }
        }
    });

    return router;
};
