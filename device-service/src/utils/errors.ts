// Shared Error Classes

export class ApiError extends Error {
    constructor(
        public statusCode: number,
        public code: string,
        public message: string,
    ) {
        super(message);
    }
}

export const ErrorResponse = (statusCode: number, code: string, message: string) => {
    return {
        success: false,
        status: statusCode,
        message,
        error: code,
        timestamp: new Date().toISOString(),
    };
};

export const SuccessResponse = <T>(data: T, message: string = 'Success', statusCode: number = 200) => {
    return {
        success: true,
        status: statusCode,
        message,
        data,
        timestamp: new Date().toISOString(),
    };
};
