// Helper Functions

import bcrypt from 'bcryptjs';

export const generateId = (prefix: string): string => {
    return `${prefix}_${Date.now()}`;
};

export const hashPassword = async (password: string): Promise<string> => {
    return await bcrypt.hash(password, 10);
};

export const comparePassword = async (password: string, hash: string): Promise<boolean> => {
    return await bcrypt.compare(password, hash);
};

export const validateEmail = (email: string): boolean => {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return emailRegex.test(email);
};

export const validatePassword = (password: string): boolean => {
    // Minimum 6 characters
    return password.length >= 6;
};
