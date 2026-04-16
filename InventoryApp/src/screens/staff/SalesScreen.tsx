import React, { useEffect, useMemo, useState } from 'react';
import { Alert, FlatList, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { useIsFocused } from '@react-navigation/native';
import { Button, Card, Input, ScreenWrapper, SkeletonBlock } from '../../components/common';
import { usePos } from '../../context/PosContext';
import { productService } from '../../services/productService';
import { Product } from '../../utils/mockData';
import { theme } from '../../theme';
import { SCREENS } from '../../navigation/screens';
import { navigateSafely } from '../../utils/navigation';

export const SalesScreen = ({ navigation }: any) => {
  const isFocused = useIsFocused();
  const { cart, addToCart, updateQuantity, totalItems, totalPrice } = usePos();
  const [search, setSearch] = useState('');
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const loadProducts = async () => {
      try {
        setLoading(true);
        const data = await productService.getProducts();
        setProducts(data);
      } catch (error) {
        console.log('POS load error:', error);
      } finally {
        setLoading(false);
      }
    };

    if (isFocused) {
      loadProducts();
    }
  }, [isFocused]);

  const filteredProducts = useMemo(
    () =>
      products.filter(
        (product) =>
          product.name.toLowerCase().includes(search.toLowerCase()) ||
          product.sku.toLowerCase().includes(search.toLowerCase())
      ),
    [products, search]
  );

  const getCartQuantity = (productId: string) => cart.find((item) => item.product.id === productId)?.quantity || 0;

  const handleIncrease = (product: Product) => {
    if (product.stock === 0) {
      Alert.alert('Out of Stock', `${product.name} is currently out of stock.`);
      return;
    }

    addToCart(product);
  };

  const renderAction = (product: Product) => {
    const quantity = getCartQuantity(product.id);
    const disabled = product.stock === 0;

    if (quantity === 0) {
      return (
        <Button
          title={disabled ? 'Out of stock' : 'Add'}
          onPress={() => handleIncrease(product)}
          variant={disabled ? 'outline' : 'primary'}
          style={styles.addButton}
        />
      );
    }

    return (
      <View style={styles.quantityControl}>
        <Button title="-" variant="outline" style={styles.stepper} onPress={() => updateQuantity(product.id, quantity - 1)} />
        <Text style={styles.quantityText}>{quantity}</Text>
        <Button
          title="+"
          variant="outline"
          style={styles.stepper}
          onPress={() => updateQuantity(product.id, Math.min(quantity + 1, product.stock))}
        />
      </View>
    );
  };

  return (
    <ScreenWrapper>
      <Text style={styles.title}>New Sale</Text>
      <Input placeholder="Search products..." value={search} onChangeText={setSearch} style={styles.search} autoFocus />

      {loading ? (
        <>
          <Card><SkeletonBlock height={76} /></Card>
          <Card><SkeletonBlock height={76} /></Card>
          <Card><SkeletonBlock height={76} /></Card>
        </>
      ) : (
        <FlatList
          data={filteredProducts}
          keyExtractor={(item) => item.id}
          contentContainerStyle={styles.list}
          ListEmptyComponent={
            <Card>
              <Text style={styles.emptyText}>No products found.</Text>
            </Card>
          }
          renderItem={({ item }) => (
            <TouchableOpacity activeOpacity={0.9}>
              <Card style={styles.productCard}>
                <View style={styles.productInfo}>
                  <Text style={styles.productName}>{item.name}</Text>
                  <Text style={styles.productPrice}>Rs {item.price.toLocaleString()}</Text>
                  <Text style={styles.productStock}>Stock: {item.stock}</Text>
                </View>
                {renderAction(item)}
              </Card>
            </TouchableOpacity>
          )}
        />
      )}

      <View style={styles.cartBar}>
        <View>
          <Text style={styles.cartItems}>{totalItems} item(s)</Text>
          <Text style={styles.cartTotal}>Rs {Math.round(totalPrice).toLocaleString()}</Text>
        </View>
        <Button title={totalItems > 0 ? 'View Cart' : 'Checkout'} onPress={() => navigateSafely(navigation, SCREENS.STAFF.SALES_TAB, SCREENS.STAFF.CART)} style={styles.cartButton} />
      </View>
    </ScreenWrapper>
  );
};

const styles = StyleSheet.create({
  title: {
    fontSize: theme.typography.h2.fontSize,
    fontWeight: '700',
    color: theme.colors.primary,
  },
  search: {
    marginTop: theme.spacing.m,
    marginBottom: theme.spacing.m,
  },
  list: {
    paddingBottom: 104,
  },
  productCard: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  productInfo: {
    flex: 1,
    paddingRight: theme.spacing.s,
  },
  productName: {
    color: theme.colors.text,
    fontWeight: '700',
  },
  productPrice: {
    marginTop: 4,
    color: theme.colors.primary,
    fontWeight: '700',
  },
  productStock: {
    marginTop: 2,
    color: theme.colors.textSecondary,
    fontSize: 12,
  },
  addButton: {
    minWidth: 96,
  },
  quantityControl: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  stepper: {
    width: 40,
    paddingHorizontal: 0,
    paddingVertical: 10,
  },
  quantityText: {
    width: 30,
    textAlign: 'center',
    fontWeight: '700',
    color: theme.colors.text,
  },
  cartBar: {
    position: 'absolute',
    left: theme.spacing.m,
    right: theme.spacing.m,
    bottom: theme.spacing.m,
    backgroundColor: theme.colors.primary,
    borderRadius: theme.borderRadius.l,
    padding: theme.spacing.m,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    ...theme.shadows.medium,
  },
  cartItems: {
    color: `${theme.colors.white}CC`,
    fontSize: 12,
  },
  cartTotal: {
    color: theme.colors.white,
    fontSize: 20,
    fontWeight: '700',
    marginTop: 2,
  },
  cartButton: {
    backgroundColor: theme.colors.secondary,
    paddingHorizontal: 18,
  },
  emptyText: {
    textAlign: 'center',
    color: theme.colors.textSecondary,
  },
});
