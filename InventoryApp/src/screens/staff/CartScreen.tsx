import React, { useState } from 'react';
import { Alert, FlatList, StyleSheet, Text, View } from 'react-native';
import { Button, Card, ScreenWrapper } from '../../components/common';
import { usePos } from '../../context/PosContext';
import { salesService } from '../../services/salesService';
import { theme } from '../../theme';

export const CartScreen = ({ navigation }: any) => {
  const { cart, updateQuantity, removeFromCart, clearCart, totalPrice } = usePos();
  const [loading, setLoading] = useState(false);

  const handleCheckout = async () => {
    if (cart.length === 0) {
      Alert.alert('Cart Empty', 'Add products before checking out.');
      return;
    }

    try {
      setLoading(true);
      await salesService.createSale({
        items: cart.map((item) => ({
          productId: item.product.id,
          quantity: item.quantity,
        })),
      });

      clearCart();
      Alert.alert('Success', 'Order completed successfully.');
      navigation.goBack();
    } catch (error: any) {
      Alert.alert('Checkout Failed', error?.message || 'Could not complete checkout');
    } finally {
      setLoading(false);
    }
  };

  return (
    <ScreenWrapper>
      <View style={styles.header}>
        <Button title="Back" onPress={() => navigation.goBack()} variant="outline" style={styles.backButton} />
        <Text style={styles.title}>Cart</Text>
      </View>

      <FlatList
        data={cart}
        keyExtractor={(item) => item.product.id}
        contentContainerStyle={styles.list}
        ListEmptyComponent={
          <Card>
            <Text style={styles.emptyText}>Your cart is empty.</Text>
          </Card>
        }
        renderItem={({ item }) => (
          <Card style={styles.itemCard}>
            <View style={styles.itemInfo}>
              <Text style={styles.itemTitle}>{item.product.name}</Text>
              <Text style={styles.itemMeta}>Rs {item.product.price.toLocaleString()} each</Text>
            </View>
            <View style={styles.controls}>
              <Button title="-" variant="outline" style={styles.qtyButton} onPress={() => updateQuantity(item.product.id, item.quantity - 1)} />
              <Text style={styles.qtyText}>{item.quantity}</Text>
              <Button
                title="+"
                variant="outline"
                style={styles.qtyButton}
                onPress={() => updateQuantity(item.product.id, Math.min(item.quantity + 1, item.product.stock))}
              />
              <Button title="Remove" variant="danger" style={styles.removeButton} onPress={() => removeFromCart(item.product.id)} />
            </View>
          </Card>
        )}
      />

      <View style={styles.footer}>
        <View style={styles.totalRow}>
          <Text style={styles.totalLabel}>Total Amount</Text>
          <Text style={styles.totalValue}>Rs {Math.round(totalPrice).toLocaleString()}</Text>
        </View>
        <Button title="Checkout" onPress={handleCheckout} loading={loading} />
      </View>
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
    marginRight: theme.spacing.m,
    paddingVertical: 6,
  },
  title: {
    fontSize: theme.typography.h2.fontSize,
    fontWeight: '700',
    color: theme.colors.primary,
  },
  list: {
    paddingBottom: 104,
  },
  itemCard: {
    marginBottom: theme.spacing.s,
  },
  itemInfo: {
    marginBottom: theme.spacing.s,
  },
  itemTitle: {
    fontWeight: '700',
    color: theme.colors.text,
  },
  itemMeta: {
    marginTop: 4,
    color: theme.colors.textSecondary,
  },
  controls: {
    flexDirection: 'row',
    alignItems: 'center',
    flexWrap: 'wrap',
  },
  qtyButton: {
    width: 40,
    paddingHorizontal: 0,
    paddingVertical: 10,
  },
  qtyText: {
    width: 28,
    textAlign: 'center',
    fontWeight: '700',
  },
  removeButton: {
    marginLeft: theme.spacing.s,
  },
  footer: {
    position: 'absolute',
    left: theme.spacing.m,
    right: theme.spacing.m,
    bottom: theme.spacing.m,
    backgroundColor: theme.colors.surface,
    borderRadius: theme.borderRadius.l,
    padding: theme.spacing.m,
    ...theme.shadows.medium,
  },
  totalRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: theme.spacing.s,
  },
  totalLabel: {
    color: theme.colors.textSecondary,
    fontWeight: '600',
  },
  totalValue: {
    color: theme.colors.primary,
    fontWeight: '700',
    fontSize: 18,
  },
  emptyText: {
    color: theme.colors.textSecondary,
    textAlign: 'center',
  },
});
