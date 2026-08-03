// User Model & Data Structure

export interface IUserRecord {
    user_id: string;
    username: string;
    hashed_password: string;
    fullname: string;
    email: string;
    phone?: string | null;
    user_status: string;
    created_at: Date;
    updated_at: Date;
    dob?: Date | null;
}

export interface IUser extends IUserRecord {
    role?: 'ADMIN' | 'MANAGER' | 'MAINTENANCE_STAFF' | 'USER';
    permissions?: string[];
}

export interface IUserResponse {
    user_id: string;
    username: string;
    fullname: string;
    email: string;
    phone?: string | null;
    user_status: string;
    created_at: Date;
    updated_at: Date;
    role?: string;
    permissions?: string[];
}

export interface ILoginRequest {
    email: string;
    password: string;
}

export interface IRegisterRequest {
    email: string;
    password?: string;
    username: string;
    fullname: string;
    phone?: string;
    dob?: string | Date;
    role?: 'ADMIN' | 'MANAGER' | 'MAINTENANCE_STAFF' | 'USER';
    permissions?: string[];
    isAdminCreated?: boolean;
}

export interface IUserUpdateRequest {
    fullname?: string;
    phone?: string;
    user_status?: string;
    hashed_password?: string;
}

export interface IJWTPayload {
    id: string;
    email: string;
    role: string;
    username: string;
    permissions: string[];
    iat: number;
    exp: number;
}
