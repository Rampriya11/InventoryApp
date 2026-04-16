import React, { createContext, useContext, useState, ReactNode } from 'react';
import { User, Role } from '../utils/mockData';
import { authService } from '../services/authService';
import { setAuthToken } from '../services/api';

interface AuthContextType {
    user: User | null;
    token: string | null;
    login: (email: string, password: string, role: Role) => Promise<{ success: boolean; message?: string }>;
    logout: () => void;
    updateUser: (updates: Partial<User>) => void;
    isLoading: boolean;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

// const TEST_USERS = []; // unused - fallback removed

export const AuthProvider = ({ children }: { children: ReactNode }) => {
    const [user, setUser] = useState<User | null>(null);
    const [token, setToken] = useState<string | null>(null);
    const [isLoading, setIsLoading] = useState(false);

    const login = async (
        email: string,
        password: string,
        role: Role
    ): Promise<{ success: boolean; message?: string }> => {
        setIsLoading(true);
        try {
            const response = await authService.login(email.trim(), password);

            if (response.user.role !== role) {
                setAuthToken(null);
                setToken(null);
                setUser(null);
                return { success: false, message: `This account is not assigned to the ${role} role.` };
            }

            setAuthToken(response.token);
            setToken(response.token);
            setUser(response.user);
            return { success: true };
        } catch (error) {
            console.log('Login failed:', error);
            setAuthToken(null);
            setToken(null);
            setUser(null);
            const message =
                error instanceof Error
                    ? error.message
                    : 'Could not reach the backend. Check that the server is running and reachable from this device.';

            return { success: false, message };
        } finally {
            setIsLoading(false);
        }
    };

    const logout = () => {
        authService.logout().catch(() => null);
        setAuthToken(null);
        setToken(null);
        setUser(null);
    };

    const updateUser = (updates: Partial<User>) => {
        setUser((currentUser) => (currentUser ? { ...currentUser, ...updates } : currentUser));
    };

    return (
        <AuthContext.Provider value={{ user, token, login, logout, updateUser, isLoading }}>
            {children}
        </AuthContext.Provider>
    );
};

export const useAuth = () => {
    const context = useContext(AuthContext);
    if (context === undefined) {
        throw new Error('useAuth must be used within an AuthProvider');
    }
    return context;
};
