import React from 'react';
import { NavigationContainer } from '@react-navigation/native';
import { useAuth } from '../context/AuthContext';
import { AuthNavigator } from './AuthNavigator';
import { AdminNavigator } from './AdminNavigator';
import { ManagerNavigator } from './ManagerNavigator';
import { StaffNavigator } from './StaffNavigator';
import { SplashScreen } from '../screens/auth/SplashScreen';

export const RootNavigator = () => {
    const { user, isLoading } = useAuth();

    if (isLoading) {
        return <SplashScreen />;
    }

    return (
        <NavigationContainer>
            {user ? (
                <>
                    {user.role === 'admin' && <AdminNavigator />}
                    {user.role === 'manager' && <ManagerNavigator />}
                    {user.role === 'staff' && <StaffNavigator />}
                </>
            ) : (
                <AuthNavigator />
            )}
        </NavigationContainer>
    );
};
