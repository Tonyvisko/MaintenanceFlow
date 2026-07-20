import { Request, Response, NextFunction } from 'express';
import { ServiceClient, HealthCheckService } from '../services/service.registry';
import { IApiResponse } from '../../../shared/types/index';
import { HTTP_STATUS } from '../../../shared/constants/index';

export class GatewayController {
    constructor(
        private readonly serviceClient: ServiceClient,
        private readonly healthCheck: HealthCheckService
    ) { }

    health = (req: Request, res: Response) => {
        res.status(HTTP_STATUS.OK).json({
            success: true,
            status: HTTP_STATUS.OK,
            message: 'API Gateway is healthy',
            data: { timestamp: new Date() },
            timestamp: new Date(),
        } as IApiResponse<any>);
    };

    status = async (req: Request, res: Response, next: NextFunction) => {
        try {
            const health = await this.healthCheck.checkAllServices();
            res.status(HTTP_STATUS.OK).json({
                success: true,
                status: HTTP_STATUS.OK,
                message: 'Service status retrieved',
                data: health,
                timestamp: new Date(),
            } as IApiResponse<any>);
        } catch (error) {
            next(error);
        }
    };

    login = async (req: Request, res: Response, next: NextFunction) => {
        try {
            const result = await this.serviceClient.post('USER_SERVICE', '/auth/login', req.body);
            res.status((result as any).status || HTTP_STATUS.OK).json(result);
        } catch (error: any) {
            if (error.status) {
                res.status(error.status).json(error.data);
            } else {
                next(error);
            }
        }
    };

    register = async (req: Request, res: Response, next: NextFunction) => {
        try {
            const result = await this.serviceClient.post('USER_SERVICE', '/auth/register', req.body);
            res.status((result as any).status || HTTP_STATUS.CREATED).json(result);
        } catch (error: any) {
            if (error.status) {
                res.status(error.status).json(error.data);
            } else {
                next(error);
            }
        }
    };

    refresh = async (req: Request, res: Response, next: NextFunction) => {
        try {
            const result = await this.serviceClient.post('USER_SERVICE', '/auth/refresh', req.body);
            res.status((result as any).status || HTTP_STATUS.OK).json(result);
        } catch (error: any) {
            if (error.status) {
                res.status(error.status).json(error.data);
            } else {
                next(error);
            }
        }
    };

    profile = async (req: Request, res: Response, next: NextFunction) => {
        try {
            const result = await this.serviceClient.get('USER_SERVICE', '/me', req.headers);
            res.status((result as any).status || HTTP_STATUS.OK).json(result);
        } catch (error: any) {
            if (error.status) {
                res.status(error.status).json(error.data);
            } else {
                next(error);
            }
        }
    };

    logout = (req: Request, res: Response) => {
        res.status(HTTP_STATUS.OK).json({
            success: true,
            status: HTTP_STATUS.OK,
            message: 'Logged out successfully',
            timestamp: new Date(),
        } as IApiResponse<null>);
    };

    proxyToService = async (req: Request, res: Response, next: NextFunction) => {
        try {
            const serviceName = req.headers['x-service-name'] as string | undefined;
            const path = req.path;
            const result = await this.serviceClient.forwardRequest(
                serviceName || 'USER_SERVICE',
                req.method,
                path,
                req.body,
                req.headers
            );
            res.status((result as any).status || HTTP_STATUS.OK).json(result);
        } catch (error: any) {
            if (error.status) {
                res.status(error.status).json(error.data);
            } else {
                next(error);
            }
        }
    };
}
