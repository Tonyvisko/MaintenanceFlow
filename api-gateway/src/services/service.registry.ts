import axios, { AxiosInstance } from 'axios';
import { GATEWAY_ROUTES } from '../../../shared/constants/index';

/**
 * Service Registry - Manages service URLs
 */
export class ServiceRegistry {
    private services: Map<string, string> = new Map();

    constructor() {
        this.initializeServices();
    }

    private initializeServices() {
        Object.entries(GATEWAY_ROUTES).forEach(([key, config]) => {
            const routeConfig = config as { url: string };
            this.services.set(key, routeConfig.url);
        });
    }

    getServiceUrl(serviceName: string): string {
        const url = this.services.get(serviceName);
        if (!url) {
            throw new Error(`Service ${serviceName} not found in registry`);
        }
        return url;
    }

    registerService(serviceName: string, url: string) {
        this.services.set(serviceName, url);
    }

    getAllServices(): Record<string, string> {
        const result: Record<string, string> = {};
        this.services.forEach((value, key) => {
            result[key] = value;
        });
        return result;
    }
}

/**
 * Service Client - Makes requests to microservices
 */
export class ServiceClient {
    private client: AxiosInstance;
    private registry: ServiceRegistry;

    constructor(registry: ServiceRegistry) {
        this.registry = registry;
        this.client = axios.create({
            timeout: 10000,
            headers: {
                'Content-Type': 'application/json',
            },
        });
    }

    async forwardRequest(
        serviceName: string,
        method: string,
        path: string,
        data?: any,
        headers?: any
    ) {
        try {
            const serviceUrl = this.registry.getServiceUrl(serviceName);
            const url = `${serviceUrl}${path}`;

            const config: any = {
                method,
                url,
                headers: {
                    ...headers,
                    'X-Forwarded-For': headers?.['x-forwarded-for'] || 'gateway',
                },
            };

            if (data && (method === 'POST' || method === 'PUT' || method === 'PATCH')) {
                config.data = data;
            }

            const response = await this.client(config);
            return response.data;
        } catch (error: any) {
            if (error.response) {
                throw {
                    status: error.response.status,
                    data: error.response.data,
                };
            }

            // Map network / DNS / connection errors to 503 Service Unavailable
            const code = error.code || (error.cause && error.cause.code);
            if (code === 'ENOTFOUND' || code === 'ECONNREFUSED' || code === 'EAI_AGAIN') {
                throw {
                    status: 503,
                    data: {
                        success: false,
                        status: 503,
                        error: 'SERVICE_UNAVAILABLE',
                        message: `Service ${serviceName} is unavailable: ${error.message}`,
                    },
                };
            }

            throw error;
        }
    }

    async get(serviceName: string, path: string, headers?: any) {
        return this.forwardRequest(serviceName, 'GET', path, undefined, headers);
    }

    async post(serviceName: string, path: string, data: any, headers?: any) {
        return this.forwardRequest(serviceName, 'POST', path, data, headers);
    }

    async put(serviceName: string, path: string, data: any, headers?: any) {
        return this.forwardRequest(serviceName, 'PUT', path, data, headers);
    }

    async patch(serviceName: string, path: string, data: any, headers?: any) {
        return this.forwardRequest(serviceName, 'PATCH', path, data, headers);
    }

    async delete(serviceName: string, path: string, headers?: any) {
        return this.forwardRequest(serviceName, 'DELETE', path, undefined, headers);
    }
}

/**
 * Health Check Service
 */
export class HealthCheckService {
    private registry: ServiceRegistry;

    constructor(registry: ServiceRegistry) {
        this.registry = registry;
    }

    async checkServiceHealth(serviceName: string): Promise<boolean> {
        try {
            const url = `${this.registry.getServiceUrl(serviceName)}/health`;
            const response = await axios.get(url, { timeout: 5000 });
            return response.status === 200;
        } catch (error) {
            console.error(`Health check failed for ${serviceName}:`, error);
            return false;
        }
    }

    async checkAllServices() {
        const services = this.registry.getAllServices();
        const health: Record<string, boolean> = {};

        for (const [serviceName] of Object.entries(services)) {
            health[serviceName] = await this.checkServiceHealth(serviceName);
        }

        return health;
    }
}
