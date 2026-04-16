import React, { useEffect, useMemo, useState } from 'react';
import { Alert, FlatList, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { useIsFocused, useNavigation } from '@react-navigation/native';
import { Button, Card, Input, SkeletonBlock, ScreenWrapper } from '../../components/common';
import { productService } from '../../services/productService';
import { supplierService, SupplierRecord } from '../../services/supplierService';
import { theme } from '../../theme';
import { SCREENS } from '../../navigation/screens';
import { navigateSafely } from '../../utils/navigation';

export const SupplierListScreen = () => {
  const navigation = useNavigation<any>();
  const isFocused = useIsFocused();
  const [search, setSearch] = useState('');
  const [suppliers, setSuppliers] = useState<SupplierRecord[]>([]);
  const [products, setProducts] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const loadSuppliers = async () => {
      try {
        setLoading(true);
        const [supplierList, productList] = await Promise.all([
          supplierService.getSupplierRecords(),
          productService.getProducts(),
        ]);

        setSuppliers(supplierList);
        setProducts(productList);
      } catch (error: any) {
        Alert.alert('Load Failed', error?.message || 'Could not load suppliers');
      } finally {
        setLoading(false);
      }
    };

    if (isFocused) {
      loadSuppliers();
    }
  }, [isFocused]);

  const filteredSuppliers = useMemo(
    () =>
      suppliers.filter(
        (supplier) =>
          supplier.name.toLowerCase().includes(search.toLowerCase()) ||
          supplier.email.toLowerCase().includes(search.toLowerCase()) ||
          supplier.phone.includes(search)
      ),
    [search, suppliers]
  );

  const productCounts = useMemo(() => {
    return products.reduce((acc: Record<string, number>, product) => {
      if (!product.supplierId) {
        return acc;
      }
      acc[product.supplierId] = (acc[product.supplierId] || 0) + 1;
      return acc;
    }, {});
  }, [products]);

  const handleDelete = (supplier: SupplierRecord) => {
    Alert.alert('Delete Supplier', `Delete ${supplier.name}?`, [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Delete',
        style: 'destructive',
        onPress: async () => {
          try {
            await supplierService.deleteSupplier(supplier.id);
            setSuppliers((current) => current.filter((item) => item.id !== supplier.id));
          } catch (error: any) {
            Alert.alert('Delete Failed', error?.message || 'Could not delete supplier');
          }
        },
      },
    ]);
  };

  return (
    <ScreenWrapper>
      <View style={styles.header}>
        <View>
          <Text style={styles.title}>Suppliers</Text>
          <Text style={styles.subtitle}>Tap for details, edit, or delete supplier records.</Text>
        </View>
        <Button
          title="Add Supplier"
          onPress={() => navigateSafely(navigation, SCREENS.MANAGER.SUPPLIERS_TAB, SCREENS.MANAGER.SUPPLIER_DETAIL)}
          style={styles.addButton}
        />
      </View>

      <Input placeholder="Search suppliers..." value={search} onChangeText={setSearch} style={styles.search} />

      {loading ? (
        <>
          <Card><SkeletonBlock height={72} /></Card>
          <Card><SkeletonBlock height={72} /></Card>
        </>
      ) : (
        <FlatList
          data={filteredSuppliers}
          keyExtractor={(item) => item.id}
          contentContainerStyle={styles.list}
          ListEmptyComponent={
            <Card>
              <Text style={styles.emptyText}>No suppliers found.</Text>
            </Card>
          }
          renderItem={({ item }) => (
            <TouchableOpacity
              onPress={() =>
                navigateSafely(navigation, SCREENS.MANAGER.SUPPLIERS_TAB, SCREENS.MANAGER.SUPPLIER_DETAIL, { supplier: item })
              }
            >
              <Card style={styles.card}>
                <View style={styles.cardHeader}>
                  <View style={styles.cardInfo}>
                    <Text style={styles.name}>{item.name}</Text>
                    <Text style={styles.meta}>{item.email}</Text>
                    <Text style={styles.subtle}>{item.phone}</Text>
                    <Text style={styles.subtle}>{productCounts[item.id] || 0} products supplied</Text>
                  </View>
                  <View style={styles.actions}>
                    <Button
                      title="Edit"
                      variant="outline"
                      style={styles.actionButton}
                      onPress={() =>
                        navigateSafely(navigation, SCREENS.MANAGER.SUPPLIERS_TAB, SCREENS.MANAGER.SUPPLIER_DETAIL, { supplier: item })
                      }
                    />
                    <Button title="Delete" variant="danger" style={styles.actionButton} onPress={() => handleDelete(item)} />
                  </View>
                </View>
              </Card>
            </TouchableOpacity>
          )}
        />
      )}
    </ScreenWrapper>
  );
};

const styles = StyleSheet.create({
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: theme.spacing.m,
  },
  title: {
    fontSize: theme.typography.h2.fontSize,
    fontWeight: '700',
    color: theme.colors.primary,
  },
  subtitle: {
    marginTop: 4,
    color: theme.colors.textSecondary,
    maxWidth: 220,
  },
  addButton: {
    paddingHorizontal: 16,
  },
  search: {
    marginBottom: theme.spacing.m,
  },
  list: {
    paddingBottom: theme.spacing.xxl,
  },
  card: {
    marginBottom: theme.spacing.s,
  },
  cardHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  cardInfo: {
    flex: 1,
    paddingRight: theme.spacing.m,
  },
  name: {
    fontSize: 16,
    fontWeight: '700',
    color: theme.colors.text,
  },
  meta: {
    marginTop: 4,
    color: theme.colors.primary,
  },
  subtle: {
    marginTop: 2,
    color: theme.colors.textSecondary,
    fontSize: 13,
  },
  actions: {
    width: 104,
  },
  actionButton: {
    marginBottom: theme.spacing.s,
    paddingVertical: 10,
  },
  emptyText: {
    color: theme.colors.textSecondary,
    textAlign: 'center',
  },
});
