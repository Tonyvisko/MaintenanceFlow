// User Model & Data Structure

export interface IUser {
    id: string;
    email: string;
    username: string;
    fullName: string;
    password: string; // hashed
    role: 'ADMIN' | 'MANAGER' | 'MAINTENANCE_STAFF' | 'USER';
    permissions: string[];
    status: 'ACTIVE' | 'INACTIVE' | 'SUSPENDED' | 'PENDING_ACTIVATION';
    department?: string;
    phone?: string;
    avatar?: string;
    activationToken?: string;
    activationTokenExpiresAt?: Date | null;
    emailVerified?: boolean;
    createdAt: Date;
    updatedAt: Date;
}

export interface IUserResponse extends Omit<IUser, 'password' | 'activationToken' | 'activationTokenExpiresAt'> { }

export interface ILoginRequest {
    email: string;
    password: string;
}

export interface IRegisterRequest {
    email: string;
    password?: string;
    username: string;
    fullName: string;
    department?: string;
    role?: 'ADMIN' | 'MANAGER' | 'MAINTENANCE_STAFF' | 'USER';
    permissions?: string[];
    isAdminCreated?: boolean;
}

export interface IActivateAccountRequest {
    token: string;
    password: string;
    confirmPassword?: string;
}

export interface IUserUpdateRequest {
    fullName?: string;
    phone?: string;
    department?: string;
    role?: string;
    status?: string;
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
