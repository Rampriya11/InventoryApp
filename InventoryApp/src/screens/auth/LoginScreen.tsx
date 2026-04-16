import React, { useEffect, useMemo, useState } from 'react';
import { View, Text, StyleSheet, Alert, TouchableOpacity } from 'react-native';
import { Button, Input, ScreenWrapper, Card } from '../../components/common';
import { useAuth } from '../../context/AuthContext';
import { theme } from '../../theme';
import { Role } from '../../utils/mockData';

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export const LoginScreen = ({ navigation }: any) => {
    const { login, isLoading } = useAuth();
    const [email, setEmail] = useState('admin@inventory.com');
    const [password, setPassword] = useState('Admin@123');
    const [role, setRole] = useState<Role>('admin');
    const [errors, setErrors] = useState<{ email?: string; password?: string }>({});

    useEffect(() => {
        if (role === 'admin') {
            setEmail('admin@inventory.com');
            setPassword('Admin@123');
            return;
        }

        if (role === 'manager') {
            setEmail('manager@inventory.com');
            setPassword('Manager@123');
            return;
        }

        setEmail('staff1@inventory.com');
        setPassword('Staff@123');
    }, [role]);

    const subtitle = useMemo(() => `Continue as ${role.toUpperCase()} to manage your inventory`, [role]);

    const validate = () => {
        const nextErrors: { email?: string; password?: string } = {};

        if (!email.trim()) {
            nextErrors.email = 'Email is required.';
        } else if (!EMAIL_REGEX.test(email.trim())) {
            nextErrors.email = 'Enter a valid email address.';
        }

        if (!password.trim()) {
            nextErrors.password = 'Password is required.';
        }

        setErrors(nextErrors);
        return Object.keys(nextErrors).length === 0;
    };

    const handleLogin = async () => {
        if (!validate()) {
            return;
        }

        const result = await login(email, password, role);
        if (!result.success) {
            Alert.alert('Login Failed', result.message || 'Invalid credentials or role');
        }
    };

    return (
        <ScreenWrapper style={styles.container}>
            <View style={styles.header}>
                <View style={styles.logoBadge}>
                    <Text style={styles.logoLetter}>E</Text>
                </View>
                <Text style={styles.title}>Elegance</Text>
                <Text style={styles.subtitle}>{subtitle}</Text>
            </View>

            <Card style={styles.loginCard}>

                <Text style={styles.label}>Select Role</Text>
                <View style={styles.roleContainer}>
                    {(['admin', 'manager', 'staff'] as Role[]).map((r) => (
                        <Button
                            key={r}
                            title={r.toUpperCase()}
                            onPress={() => setRole(r)}
                            variant={role === r ? 'primary' : 'outline'}
                            style={styles.roleButton}
                        />
                    ))}
                </View>

                <Input
                    label="Email"
                    value={email}
                    onChangeText={(value) => {
                        setEmail(value);
                        if (errors.email) {
                            setErrors((current) => ({ ...current, email: undefined }));
                        }
                    }}
                    placeholder="Enter your email"
                    error={errors.email}
                    autoFocus
                    keyboardType="email-address"
                    autoCapitalize="none"
                    returnKeyType="next"
                />
                <Input
                    label="Password"
                    value={password}
                    onChangeText={(value) => {
                        setPassword(value);
                        if (errors.password) {
                            setErrors((current) => ({ ...current, password: undefined }));
                        }
                    }}
                    secureTextEntry
                    placeholder="Enter your password"
                    error={errors.password}
                    returnKeyType="done"
                    onSubmitEditing={handleLogin}
                />

                <Button
                    title="Login"
                    onPress={handleLogin}
                    loading={isLoading}
                    style={styles.loginButton}
                />

                <TouchableOpacity onPress={() => navigation.navigate('ForgotPassword')} style={styles.forgotPasswordLink}>
                    <Text style={styles.forgotPasswordText}>Forgot Password?</Text>
                </TouchableOpacity>
            </Card>
        </ScreenWrapper>
    );
};

const styles = StyleSheet.create({
    container: {
        justifyContent: 'center',
        backgroundColor: theme.colors.primary,
    },
    header: {
        alignItems: 'center',
        marginBottom: theme.spacing.xl,
    },
    logoBadge: {
        width: 52,
        height: 52,
        borderRadius: 16,
        alignItems: 'center',
        justifyContent: 'center',
        backgroundColor: theme.colors.white,
        marginBottom: theme.spacing.s,
    },
    logoLetter: {
        fontSize: 28,
        fontWeight: '800',
        color: theme.colors.primary,
    },
    title: {
        fontSize: theme.typography.h1.fontSize,
        fontWeight: 'bold',
        color: theme.colors.white,
    },
    subtitle: {
        color: theme.colors.secondary,
        fontSize: theme.typography.body.fontSize,
        textAlign: 'center',
    },
    loginCard: {
        padding: theme.spacing.l,
    },
    label: {
        marginBottom: theme.spacing.s,
        fontWeight: 'bold',
    },
    roleContainer: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        marginBottom: theme.spacing.m,
    },
    roleButton: {
        flex: 1,
        marginHorizontal: 4,
        paddingVertical: 8,
        paddingHorizontal: 0,
    },
    loginButton: {
        marginTop: theme.spacing.m,
        width: '100%',
    },
    forgotPasswordLink: {
        marginTop: theme.spacing.s,
        alignSelf: 'center',
        paddingVertical: theme.spacing.s,
    },
    forgotPasswordText: {
        color: theme.colors.primary,
        fontWeight: '600',
    },
});
