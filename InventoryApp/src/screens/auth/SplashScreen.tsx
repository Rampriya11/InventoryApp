import React, { useEffect } from 'react';
import { View, Text, ActivityIndicator, StyleSheet } from 'react-native';
import { theme } from '../../theme';
import { AppLogo } from '../../components/common';
import { useAuth } from '../../context/AuthContext';
import { CommonActions } from '@react-navigation/native';

export const SplashScreen = ({ navigation }: any) => {
    const { user } = useAuth();

    useEffect(() => {
        if (!navigation) {
            return undefined;
        }

        const timer = setTimeout(() => {
            if (user) {
                const routeName = user.role === 'admin' ? 'Admin' : user.role === 'manager' ? 'Manager' : 'Main';
                navigation.dispatch(
                    CommonActions.reset({
                        index: 0,
                        routes: [{ name: routeName }],
                    })
                );
            } else {
                navigation.dispatch(
                    CommonActions.reset({
                        index: 0,
                        routes: [{ name: 'Login' }],
                    })
                );
            }
        }, 1500);

        return () => clearTimeout(timer);
    }, [navigation, user]);

    return (
        <View style={styles.container}>
            <AppLogo />
            <Text style={styles.text}>Elegance IMS</Text>
            <ActivityIndicator size="large" color={theme.colors.secondary} style={styles.spinner} />
        </View>
    );
};

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: theme.colors.primary,
        justifyContent: 'center',
        alignItems: 'center',
    },
    text: {
        color: theme.colors.white,
        marginTop: theme.spacing.s,
        fontSize: theme.typography.h2.fontSize,
    },
    spinner: {
        marginTop: theme.spacing.m,
    },
});

