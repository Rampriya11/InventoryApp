import React, { useEffect, useState } from 'react';
import { View, Text, StyleSheet, ScrollView, Alert } from 'react-native';
import { ScreenWrapper, Input, Button, Card } from '../../components/common';
import { theme } from '../../theme';
import { Product, MOCK_CATEGORIES, MOCK_SUPPLIERS } from '../../utils/mockData';
import { productService } from '../../services/productService';
import { supplierService, SupplierOption } from '../../services/supplierService';

export const AddEditProductScreen = ({ route, navigation }: any) => {
    const productToEdit: Product | undefined = route.params?.product;
    const isEdit = !!productToEdit;

    const [name, setName] = useState(productToEdit?.name || '');
    const [sku, setSku] = useState(productToEdit?.sku || '');
    const [price, setPrice] = useState(productToEdit?.price.toString() || '');
    const [stock, setStock] = useState(productToEdit?.stock.toString() || '');
    const [category, setCategory] = useState(productToEdit?.category || MOCK_CATEGORIES[0].name);
    const [supplier, setSupplier] = useState(productToEdit?.supplier || MOCK_SUPPLIERS[0].name);
    const [minStock, setMinStock] = useState(productToEdit?.minStockLevel.toString() || '5');
    const [supplierOptions, setSupplierOptions] = useState<SupplierOption[]>([]);
    const [isSaving, setIsSaving] = useState(false);

    useEffect(() => {
        const loadSuppliers = async () => {
            try {
                const suppliers = await supplierService.getSuppliers();
                setSupplierOptions(suppliers);

                if (!productToEdit && suppliers.length > 0 && !supplier) {
                    setSupplier(suppliers[0].name);
                }
            } catch (error) {
                console.log('Could not load suppliers:', error);
            }
        };

        loadSuppliers();
    }, [productToEdit, supplier]);

    const handleSave = async () => {
        if (!name || !sku || !price || !stock) {
            Alert.alert('Error', 'Please fill all required fields');
            return;
        }

        const priceValue = Number(price);
        const stockValue = Number(stock);
        const minStockValue = Number(minStock);

        if ([priceValue, stockValue, minStockValue].some((value) => Number.isNaN(value) || value < 0)) {
            Alert.alert('Error', 'Price, stock, and minimum stock must be valid non-negative numbers');
            return;
        }

        const matchedSupplier = supplierOptions.find(
            (option) => option.name.trim().toLowerCase() === supplier.trim().toLowerCase()
        );

        const payload = {
            name: name.trim(),
            sku: sku.trim().toUpperCase(),
            price: priceValue,
            category: category.trim(),
            minStockLevel: minStockValue,
            supplierId: matchedSupplier?.id || null,
        };

        try {
            setIsSaving(true);

            if (isEdit && productToEdit) {
                await productService.updateProduct(productToEdit.id, payload);

                if (stockValue !== productToEdit.stock) {
                    await productService.updateProductStock(productToEdit.id, stockValue);
                }
            } else {
                await productService.createProduct({
                    ...payload,
                    stock: stockValue,
                });
            }

            Alert.alert('Success', `Product ${isEdit ? 'updated' : 'added'} successfully`);
            navigation.goBack();
        } catch (error: any) {
            Alert.alert('Save Failed', error?.message || 'Could not save product');
        } finally {
            setIsSaving(false);
        }
    };

    return (
        <ScreenWrapper>
            <View style={styles.header}>
                <Button title="Back" onPress={() => navigation.goBack()} variant="outline" style={styles.backButton} />
                <Text style={styles.title}>{isEdit ? 'Edit Product' : 'Add Product'}</Text>
            </View>

            <ScrollView showsVerticalScrollIndicator={false}>
                <Card>
                    <Input label="Product Name" value={name} onChangeText={setName} placeholder="e.g. Laptop" />
                    <Input label="SKU" value={sku} onChangeText={setSku} placeholder="e.g. LAP-001" />

                    <View style={styles.row}>
                        <View style={styles.half}>
                            <Input label="Price" value={price} onChangeText={setPrice} placeholder="0.00" />
                        </View>
                        <View style={styles.half}>
                            <Input label="Stock" value={stock} onChangeText={setStock} placeholder="0" />
                        </View>
                    </View>

                    <View style={styles.row}>
                        <View style={styles.half}>
                            <Input label="Category" value={category} onChangeText={setCategory} placeholder="Category" />
                        </View>
                        <View style={styles.half}>
                            <Input label="Supplier" value={supplier} onChangeText={setSupplier} placeholder="Supplier" />
                        </View>
                    </View>

                    <Input label="Min Stock Level" value={minStock} onChangeText={setMinStock} placeholder="Alert Level" />

                    <Button title="Save Product" onPress={handleSave} style={styles.saveButton} loading={isSaving} />
                </Card>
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
    row: {
        flexDirection: 'row',
        justifyContent: 'space-between',
    },
    half: {
        width: '48%',
    },
    saveButton: {
        marginTop: theme.spacing.m,
    },
});
