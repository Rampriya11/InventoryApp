import React, { useState } from 'react';
import { Text, StyleSheet, Alert } from 'react-native';
import { Button, Input, ScreenWrapper, Card } from '../../components/common';
import { theme } from '../../theme';

export const ForgotPasswordScreen = ({ navigation }: any) => {
    const [email, setEmail] = useState('');

    const handleReset = () => {
        Alert.alert('Reset Link Sent', `If an account exists for ${email}, a link has been sent.`);
        navigation.goBack();
    };

    return (
        <ScreenWrapper style={styles.container}>
            <Card>
                <Text style={styles.title}>Reset Password</Text>
                <Text style={styles.subtitle}>Enter your email to receive a reset link.</Text>

                <Input
                    label="Email"
                    value={email}
                    onChangeText={setEmail}
                    placeholder="Enter your email"
                />

                <Button title="Send Reset Link" onPress={handleReset} style={styles.button} />
                <Button title="Back to Login" onPress={() => navigation.goBack()} variant="outline" style={styles.button} />
            </Card>
        </ScreenWrapper>
    );
};

const styles = StyleSheet.create({
    container: {
        justifyContent: 'center',
        backgroundColor: theme.colors.background,
    },
    title: {
        fontSize: theme.typography.h2.fontSize,
        fontWeight: 'bold',
        color: theme.colors.primary,
        marginBottom: theme.spacing.s,
        textAlign: 'center',
    },
    subtitle: {
        textAlign: 'center',
        marginBottom: theme.spacing.l,
        color: theme.colors.textSecondary,
    },
    button: {
        marginTop: theme.spacing.m,
    },
});
