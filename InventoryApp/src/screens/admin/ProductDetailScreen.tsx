import React, { useState } from 'react';
import { View, Text, StyleSheet, Alert, ScrollView } from 'react-native';
import { ScreenWrapper, Card, Button } from '../../components/common';
import { theme } from '../../theme';
import { Product } from '../../utils/mockData';
import { productService } from '../../services/productService';

export const ProductDetailScreen = ({ route, navigation }: any) => {
    const { product }: { product: Product } = route.params;
    const [isDeleting, setIsDeleting] = useState(false);

    const handleDelete = () => {
        Alert.alert('Confirm Delete', 'Are you sure you want to delete this product?', [
            { text: 'Cancel', style: 'cancel' },
            {
                text: 'Delete',
                style: 'destructive',
                onPress: async () => {
                    try {
                        setIsDeleting(true);
                        await productService.deleteProduct(product.id);
                        Alert.alert('Deleted', 'Product deleted successfully');
                        navigation.goBack();
                    } catch (error: any) {
                        Alert.alert('Delete Failed', error?.message || 'Could not delete product');
                    } finally {
                        setIsDeleting(false);
                    }
                },
            },
        ]);
    };

    return (
        <ScreenWrapper>
            <View style={styles.header}>
                <Button title="Back" onPress={() => navigation.goBack()} variant="outline" style={styles.backButton} />
                <Text style={styles.title}>Product Details</Text>
            </View>

            <ScrollView>
                <Card style={styles.content}>
                    <View style={styles.imagePlaceholder}>
                        <Text style={styles.placeholderText}>Product Overview</Text>
                    </View>

                    <View style={styles.infoRow}>
                        <Text style={styles.label}>Name:</Text>
                        <Text style={styles.value}>{product.name}</Text>
                    </View>
                    <View style={styles.infoRow}>
                        <Text style={styles.label}>SKU:</Text>
                        <Text style={styles.value}>{product.sku}</Text>
                    </View>
                    <View style={styles.infoRow}>
                        <Text style={styles.label}>Price:</Text>
                        <Text style={styles.price}>${product.price.toFixed(2)}</Text>
                    </View>
                    <View style={styles.infoRow}>
                        <Text style={styles.label}>Stock:</Text>
                        <Text style={[styles.value, product.stock <= product.minStockLevel && { color: theme.colors.error }]}>
                            {product.stock} (Min: {product.minStockLevel})
                        </Text>
                    </View>
                    <View style={styles.infoRow}>
                        <Text style={styles.label}>Category:</Text>
                        <Text style={styles.value}>{product.category}</Text>
                    </View>
                    <View style={styles.infoRow}>
                        <Text style={styles.label}>Supplier:</Text>
                        <Text style={styles.value}>{product.supplier || 'Not assigned'}</Text>
                    </View>
                </Card>

                <View style={styles.actions}>
                    <Button title="Edit Product" onPress={() => navigation.navigate('AddProduct', { product })} style={styles.editBtn} />
                    <Button title="Delete Product" onPress={handleDelete} variant="danger" style={styles.deleteBtn} loading={isDeleting} />
                </View>
            </ScrollView>
        </ScreenWrapper>
    );
};

const styles = StyleSheet.create({
    header: {
        flexDirection: 'row',
        alignItems: 'center',
        marginBottom: theme.spacing.m,
    },
    backButton: {
        paddingVertical: 4,
        paddingHorizontal: 12,
        marginRight: theme.spacing.m,
    },
    title: {
        fontSize: theme.typography.h2.fontSize,
        fontWeight: 'bold',
        color: theme.colors.primary,
    },
    content: {
        padding: theme.spacing.l,
    },
    imagePlaceholder: {
        height: 150,
        backgroundColor: theme.colors.border,
        borderRadius: theme.borderRadius.m,
        justifyContent: 'center',
        alignItems: 'center',
        marginBottom: theme.spacing.l,
    },
    placeholderText: {
        fontSize: 20,
        fontWeight: '600',
        color: theme.colors.textSecondary,
    },
    infoRow: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        paddingVertical: theme.spacing.s,
        borderBottomWidth: 1,
        borderBottomColor: theme.colors.background,
    },
    label: {
        fontWeight: '600',
        color: theme.colors.textSecondary,
    },
    value: {
        color: theme.colors.text,
        fontWeight: 'bold',
    },
    price: {
        color: theme.colors.primary,
        fontWeight: 'bold',
        fontSize: 18,
    },
    actions: {
        marginTop: theme.spacing.l,
        gap: theme.spacing.m,
    },
    editBtn: {
        marginBottom: theme.spacing.m,
    },
    deleteBtn: {
        backgroundColor: theme.colors.error,
    },
});
