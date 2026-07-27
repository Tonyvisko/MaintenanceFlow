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

export const validateBirthdate = (birthdate: string): boolean => {
    if (!birthdate || typeof birthdate !== 'string') return false;
    const parsed = Date.parse(birthdate);
    if (Number.isNaN(parsed)) return false;
    const date = new Date(parsed);
    const now = new Date();
    return date <= now;
};

export const generateDefaultPassword = (fullName: string, birthdate: string): string => {
    const normalizedName = fullName
        .trim()
        .toLowerCase()
        .replace(/[^a-z0-9]/g, '');
    const date = new Date(Date.parse(birthdate));
    const year = date.getUTCFullYear();
    const month = String(date.getUTCMonth() + 1).padStart(2, '0');
    const day = String(date.getUTCDate()).padStart(2, '0');
    const dateSuffix = `${year}${month}${day}`;
    const candidate = `${normalizedName}${dateSuffix}`;
    return candidate.length >= 6 ? candidate : `${candidate}2026`;
};
