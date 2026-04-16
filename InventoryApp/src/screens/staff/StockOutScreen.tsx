import React, { useEffect, useMemo, useState } from 'react';
import { Alert, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { useIsFocused } from '@react-navigation/native';
import { Button, Card, Input, ScreenWrapper } from '../../components/common';
import { productService } from '../../services/productService';
import { stockService } from '../../services/stockService';
import { theme } from '../../theme';

const REASONS = ['Damaged', 'Lost', 'Expired'] as const;

export const StockOutScreen = () => {
  const isFocused = useIsFocused();
  const [products, setProducts] = useState<any[]>([]);
  const [selectedProductId, setSelectedProductId] = useState('');
  const [quantity, setQuantity] = useState('');
  const [reason, setReason] = useState<(typeof REASONS)[number]>('Damaged');
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    const loadProducts = async () => {
      try {
        const data = await productService.getProducts();
        setProducts(data);
        if (!selectedProductId && data.length > 0) {
          setSelectedProductId(data[0].id);
        }
      } catch (error) {
        console.log('Stock out load error:', error);
      }
    };

    if (isFocused) {
      loadProducts();
    }
  }, [isFocused, selectedProductId]);

  const selectedProduct = useMemo(
    () => products.find((product) => product.id === selectedProductId),
    [products, selectedProductId]
  );

  const handleSubmit = async () => {
    const quantityValue = Number(quantity);

    if (!selectedProduct) {
      Alert.alert('Validation Error', 'Choose a product first.');
      return;
    }

    if (!quantityValue || quantityValue <= 0) {
      Alert.alert('Validation Error', 'Enter a valid stock-out quantity.');
      return;
    }

    if (quantityValue > selectedProduct.stock) {
      Alert.alert('Validation Error', 'Stock-out quantity cannot exceed current stock.');
      return;
    }

    try {
      setSaving(true);
      await stockService.updateStock(
        selectedProduct.id,
        selectedProduct.stock - quantityValue,
        `Stock out recorded: ${reason}`
      );
      Alert.alert('Success', `${quantityValue} unit(s) marked as ${reason.toLowerCase()}.`);
      setQuantity('');
      const refreshed = await productService.getProducts();
      setProducts(refreshed);
    } catch (error: any) {
      Alert.alert('Submit Failed', error?.message || 'Could not record stock out');
    } finally {
      setSaving(false);
    }
  };

  return (
    <ScreenWrapper>
      <Text style={styles.title}>Stock Out</Text>
      <Text style={styles.subtitle}>Record damaged, lost, or expired inventory quickly.</Text>

      <Card>
        <Text style={styles.label}>Product</Text>
        <View style={styles.productList}>
          {products.slice(0, 6).map((product) => (
            <TouchableOpacity
              key={product.id}
              style={[styles.productPill, selectedProductId === product.id && styles.productPillActive]}
              onPress={() => setSelectedProductId(product.id)}
            >
              <Text style={[styles.productPillText, selectedProductId === product.id && styles.productPillTextActive]} numberOfLines={1}>
                {product.name}
              </Text>
            </TouchableOpacity>
          ))}
        </View>

        {selectedProduct ? <Text style={styles.stockMeta}>Current stock: {selectedProduct.stock} units</Text> : null}

        <Input
          label="Quantity"
          value={quantity}
          onChangeText={(value) => setQuantity(value.replace(/[^0-9]/g, ''))}
          keyboardType="number-pad"
        />

        <Text style={styles.label}>Reason</Text>
        <View style={styles.reasonRow}>
          {REASONS.map((item) => (
            <TouchableOpacity
              key={item}
              style={[styles.reasonPill, reason === item && styles.reasonPillActive]}
              onPress={() => setReason(item)}
            >
              <Text style={[styles.reasonText, reason === item && styles.reasonTextActive]}>{item}</Text>
            </TouchableOpacity>
          ))}
        </View>

        <Button title="Submit" onPress={handleSubmit} loading={saving} />
      </Card>
    </ScreenWrapper>
  );
};

const styles = StyleSheet.create({
  title: {
    fontSize: theme.typography.h2.fontSize,
    fontWeight: '700',
    color: theme.colors.primary,
  },
  subtitle: {
    color: theme.colors.textSecondary,
    marginTop: theme.spacing.xs,
    marginBottom: theme.spacing.m,
  },
  label: {
    color: theme.colors.text,
    fontWeight: '600',
    marginBottom: theme.spacing.s,
  },
  productList: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    marginBottom: theme.spacing.s,
  },
  productPill: {
    paddingHorizontal: 12,
    paddingVertical: 10,
    borderRadius: theme.borderRadius.m,
    borderWidth: 1,
    borderColor: theme.colors.border,
    marginRight: theme.spacing.s,
    marginBottom: theme.spacing.s,
    maxWidth: '48%',
  },
  productPillActive: {
    backgroundColor: theme.colors.primary,
    borderColor: theme.colors.primary,
  },
  productPillText: {
    color: theme.colors.text,
    fontSize: 13,
    fontWeight: '600',
  },
  productPillTextActive: {
    color: theme.colors.white,
  },
  stockMeta: {
    color: theme.colors.textSecondary,
    marginBottom: theme.spacing.m,
  },
  reasonRow: {
    flexDirection: 'row',
    marginBottom: theme.spacing.m,
    gap: theme.spacing.s,
  },
  reasonPill: {
    flex: 1,
    paddingVertical: 12,
    borderRadius: theme.borderRadius.m,
    borderWidth: 1,
    borderColor: theme.colors.border,
    alignItems: 'center',
  },
  reasonPillActive: {
    backgroundColor: theme.colors.secondary,
    borderColor: theme.colors.secondary,
  },
  reasonText: {
    color: theme.colors.text,
    fontWeight: '600',
  },
  reasonTextActive: {
    color: '#5B3A00',
  },
});
