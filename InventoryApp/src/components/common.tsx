import React, { useState } from 'react';
import { TouchableOpacity, Text, TextInput, View, ViewStyle, ActivityIndicator, StyleSheet, StyleProp, TextInputProps, TextStyle } from 'react-native';
import { Eye, EyeOff } from 'lucide-react-native';
import { theme } from '../theme';

// BUTTON COMPONENT
interface ButtonProps {
    title: string;
    onPress: () => void;
    variant?: 'primary' | 'secondary' | 'outline' | 'danger';
    style?: StyleProp<ViewStyle>;
    textStyle?: StyleProp<TextStyle>;
    loading?: boolean;
}

export const Button = ({ title, onPress, variant = 'primary', style, textStyle, loading }: ButtonProps) => {
    const getBackgroundColor = () => {
        switch (variant) {
            case 'primary': return theme.colors.primary;
            case 'secondary': return theme.colors.secondary;
            case 'danger': return theme.colors.error;
            case 'outline': return 'transparent';
            default: return theme.colors.primary;
        }
    };

    const getTextColor = () => {
        if (variant === 'outline') return theme.colors.primary;
        return theme.colors.white;
    };

    const buttonStyle = [
        styles.button,
        variant === 'outline' && styles.buttonOutline,
        { backgroundColor: getBackgroundColor() },
        style,
    ];

    return (
        <TouchableOpacity
            onPress={onPress}
            disabled={loading}
            style={buttonStyle}
        >
            {loading ? (
                <ActivityIndicator color={getTextColor()} />
            ) : (
                <Text style={[styles.buttonText, { color: getTextColor() }, textStyle]}>{title}</Text>
            )}
        </TouchableOpacity>
    );
};

// INPUT COMPONENT
interface InputProps {
    placeholder?: string;
    value: string;
    onChangeText: (text: string) => void;
    secureTextEntry?: boolean;
    label?: string;
    style?: StyleProp<ViewStyle>;
    editable?: boolean;
    error?: string;
    autoFocus?: boolean;
    keyboardType?: TextInputProps['keyboardType'];
    autoCapitalize?: TextInputProps['autoCapitalize'];
    onSubmitEditing?: TextInputProps['onSubmitEditing'];
    returnKeyType?: TextInputProps['returnKeyType'];
}

export const Input = ({
    placeholder,
    value,
    onChangeText,
    secureTextEntry,
    label,
    style,
    editable = true,
    error,
    autoFocus,
    keyboardType,
    autoCapitalize,
    onSubmitEditing,
    returnKeyType,
}: InputProps) => {
    const [isPasswordVisible, setIsPasswordVisible] = useState(false);
    const isSecureField = Boolean(secureTextEntry);

    return (
        <View style={[styles.inputContainer, style]}>
            {label && <Text style={styles.inputLabel}>{label}</Text>}
            <View style={styles.inputWrapper}>
                <TextInput
                    style={[styles.input, isSecureField && styles.inputWithIcon, error && styles.inputError]}
                    placeholder={placeholder}
                    value={value}
                    onChangeText={onChangeText}
                    secureTextEntry={isSecureField && !isPasswordVisible}
                    placeholderTextColor={theme.colors.textSecondary}
                    editable={editable}
                    autoFocus={autoFocus}
                    keyboardType={keyboardType}
                    autoCapitalize={autoCapitalize}
                    onSubmitEditing={onSubmitEditing}
                    returnKeyType={returnKeyType}
                />
                {isSecureField && (
                    <TouchableOpacity
                        onPress={() => setIsPasswordVisible((current) => !current)}
                        style={styles.visibilityToggle}
                        disabled={!editable}
                    >
                        {isPasswordVisible ? (
                            <EyeOff size={20} color={theme.colors.textSecondary} />
                        ) : (
                            <Eye size={20} color={theme.colors.textSecondary} />
                        )}
                    </TouchableOpacity>
                )}
            </View>
            {error ? <Text style={styles.inputErrorText}>{error}</Text> : null}
        </View>
    );
};

// CARD COMPONENT
interface CardProps {
    children: React.ReactNode;
    style?: StyleProp<ViewStyle>;
    onPress?: () => void;
    onLongPress?: () => void;
}

export const Card = ({ children, style, onPress, onLongPress }: CardProps) => {
    if (onPress || onLongPress) {
        return (
            <TouchableOpacity onPress={onPress} onLongPress={onLongPress} style={[styles.card, style]}>
                {children}
            </TouchableOpacity>
        );
    }
    return <View style={[styles.card, style]}>{children}</View>;
};

// SCREEN WRAPPER
export const ScreenWrapper = ({ children, style }: { children: React.ReactNode; style?: StyleProp<ViewStyle> }) => {
    return <View style={[styles.screen, style]}>{children}</View>;
};

// APP LOGO - Fix #2
export const AppLogo = () => (
  <View style={styles.logoContainer}>
    <Text style={styles.logoText}>E</Text>
  </View>
);

// LOW STOCK BANNER - Fix #5
interface LowStockBannerProps {
  count: number;
}
export const LowStockBanner = ({ count }: LowStockBannerProps) => {
  if (count === 0) return null;
  return (
    <View style={styles.lowStockBanner}>
      <Text style={styles.lowStockText}>{count} products low on stock</Text>
    </View>
  );
};

export const SkeletonBlock = ({ height = 18, width = '100%', style }: { height?: number; width?: number | `${number}%`; style?: StyleProp<ViewStyle> }) => (
    <View style={[styles.skeletonBlock, { height, width }, style]} />
);

const styles = StyleSheet.create({

    button: {
        paddingVertical: theme.spacing.m,
        paddingHorizontal: theme.spacing.l,
        borderRadius: theme.borderRadius.m,
        alignItems: 'center',
        justifyContent: 'center',
        flexDirection: 'row',
    },
    buttonText: {
        fontSize: theme.typography.button.fontSize,
        fontWeight: theme.typography.button.fontWeight,
    },
    buttonOutline: {
        borderColor: theme.colors.primary,
        borderWidth: 1,
    },
    inputContainer: {
        marginBottom: theme.spacing.m,
    },
    inputLabel: {
        marginBottom: theme.spacing.xs,
        color: theme.colors.text,
        fontSize: 14,
        fontWeight: '600',
    },
    inputWrapper: {
        position: 'relative',
        justifyContent: 'center',
    },
    input: {
        borderWidth: 1,
        borderColor: theme.colors.border,
        borderRadius: theme.borderRadius.m,
        padding: theme.spacing.m,
        backgroundColor: theme.colors.surface,
        color: theme.colors.text,
    },
    inputWithIcon: {
        paddingRight: 48,
    },
    inputError: {
        borderColor: theme.colors.error,
    },
    inputErrorText: {
        marginTop: theme.spacing.xs,
        color: theme.colors.error,
        fontSize: 12,
    },
    visibilityToggle: {
        position: 'absolute',
        right: theme.spacing.m,
        height: '100%',
        justifyContent: 'center',
    },
    card: {
        backgroundColor: theme.colors.surface,
        borderRadius: theme.borderRadius.l,
        padding: theme.spacing.m,
        marginBottom: theme.spacing.m,
        ...theme.shadows.small,
    },
    screen: {
        flex: 1,
        backgroundColor: theme.colors.background,
        padding: theme.spacing.m,
    },
    logoContainer: {
        alignItems: 'center',
        justifyContent: 'center',
        width: 60,
        height: 60,
        borderRadius: 30,
        backgroundColor: theme.colors.primary,
    },
    logoText: {
        fontSize: 28,
        fontWeight: 'bold',
        color: theme.colors.white,
    },
    lowStockBanner: {
        backgroundColor: theme.colors.warning,
        padding: theme.spacing.m,
        borderRadius: theme.borderRadius.m,
        marginVertical: theme.spacing.s,
        alignItems: 'center',
    },
    lowStockText: {
        color: theme.colors.text,
        fontWeight: '600',
    },
    skeletonBlock: {
        backgroundColor: '#E8EDF3',
        borderRadius: theme.borderRadius.m,
    },
});
