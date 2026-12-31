import { jsx as _jsx } from "react/jsx-runtime";
import { createContext, useContext, useMemo, useState } from 'react';
import { authService } from '../services/auth/AuthService.js';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
    const [user, setUser] = useState(() => authService.getSession());

    const signIn = async (email, password) => {
        const next = await authService.signIn(email, password);
        setUser(next);
        return next;
    };

    const createAccount = async (email, password, profile) => {
        const next = await authService.createAccount(email, password, profile);
        setUser(next);
        return next;
    };

    const updateProfile = async (changes) => {
        if (!user?.id) throw new Error('ACCOUNT_NOT_FOUND');
        const next = await authService.updateProfile(user.id, changes);
        setUser(next);
        return next;
    };

    const signOut = async () => {
        await authService.signOut();
        setUser(null);
    };

    const requestPasswordReset = (email) => authService.requestPasswordReset(email);

    const value = useMemo(() => ({
        user,
        isAuthenticated: Boolean(user),
        signIn,
        createAccount,
        updateProfile,
        signOut,
        requestPasswordReset
    }), [user]);

    return _jsx(AuthContext.Provider, { value, children });
}

export function useAuth() {
    const value = useContext(AuthContext);
    if (!value) throw new Error('useAuth must be used within AuthProvider');
    return value;
}
