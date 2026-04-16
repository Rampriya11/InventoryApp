import React, { useEffect, useMemo, useState } from 'react';
import { Alert, FlatList, StyleSheet, Text, View } from 'react-native';
import { useIsFocused } from '@react-navigation/native';
import { Button, Card, ScreenWrapper, SkeletonBlock } from '../../components/common';
import { productService } from '../../services/productService';
import { supplierService, SupplierRecord } from '../../services/supplierService';
import { theme } from '../../theme';

type SupplierOrderGroup = {
  supplierId: string;
  supplierName: string;
  supplierEmail: string;
  items: Array<{
    productId: string;
    productName: string;
    currentStock: number;
    suggestedReorder: number;
  }>;
};

export const PurchaseOrdersScreen = () => {
  const isFocused = useIsFocused();
  const [products, setProducts] = useState<any[]>([]);
  const [suppliers, setSuppliers] = useState<SupplierRecord[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const loadData = async () => {
      try {
        setLoading(true);
        const [productList, supplierList] = await Promise.all([
          productService.getProducts(),
          supplierService.getSupplierRecords(),
        ]);

        setProducts(productList);
        setSuppliers(supplierList);
      } catch (error) {
        console.log('Orders screen error:', error);
      } finally {
        setLoading(false);
      }
    };

    if (isFocused) {
      loadData();
    }
  }, [isFocused]);

  const reorderGroups = useMemo<SupplierOrderGroup[]>(() => {
    const supplierMap = new Map<string, SupplierRecord>(suppliers.map((supplier) => [supplier.id, supplier]));
    const groups = new Map<string, SupplierOrderGroup>();

    products
      .filter((product) => product.stock <= product.minStockLevel)
      .forEach((product) => {
        const supplier = product.supplierId ? supplierMap.get(product.supplierId) : null;
        const supplierId = supplier?.id || `unassigned-${product.id}`;
        const supplierName = supplier?.name || product.supplier || 'Unassigned supplier';
        const supplierEmail = supplier?.email || 'supplier@example.com';

        if (!groups.has(supplierId)) {
          groups.set(supplierId, {
            supplierId,
            supplierName,
            supplierEmail,
            items: [],
          });
        }

        groups.get(supplierId)?.items.push({
          productId: product.id,
          productName: product.name,
          currentStock: product.stock,
          suggestedReorder: Math.max(product.minStockLevel - product.stock, 1),
        });
      });

    return Array.from(groups.values());
  }, [products, suppliers]);

  const handleCreateOrder = (group: SupplierOrderGroup) => {
    Alert.alert(
      'Create Purchase Order',
      `Create an order for ${group.supplierName} with ${group.items.length} low-stock item(s)?`,
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Create Order',
          onPress: () => Alert.alert('Order Created', `Purchase order prepared for ${group.supplierEmail}.`),
        },
      ]
    );
  };

  return (
    <ScreenWrapper>
      <Text style={styles.title}>Purchase Orders</Text>
      <Text style={styles.subtitle}>Low stock products grouped by supplier for fast reordering.</Text>

      {loading ? (
        <>
          <Card><SkeletonBlock height={96} /></Card>
          <Card><SkeletonBlock height={96} /></Card>
        </>
      ) : reorderGroups.length === 0 ? (
        <Card>
          <Text style={styles.emptyTitle}>No low stock items. Inventory is healthy.</Text>
          <Text style={styles.emptySubtitle}>You do not need to create a purchase order right now.</Text>
        </Card>
      ) : (
        <FlatList
          data={reorderGroups}
          keyExtractor={(item) => item.supplierId}
          contentContainerStyle={styles.list}
          renderItem={({ item }) => (
            <Card style={styles.groupCard}>
              <View style={styles.groupHeader}>
                <View style={styles.groupInfo}>
                  <Text style={styles.supplierName}>{item.supplierName}</Text>
                  <Text style={styles.supplierEmail}>{item.supplierEmail}</Text>
                </View>
                <Button title="Create Order" onPress={() => handleCreateOrder(item)} style={styles.orderButton} />
              </View>

              {item.items.map((product) => (
                <View key={product.productId} style={styles.productRow}>
                  <View style={styles.productInfo}>
                    <Text style={styles.productName}>{product.productName}</Text>
                    <Text style={styles.productMeta}>Current stock: {product.currentStock}</Text>
                  </View>
                  <Text style={styles.reorderText}>Reorder {product.suggestedReorder}</Text>
                </View>
              ))}
            </Card>
          )}
        />
      )}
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
  list: {
    paddingBottom: theme.spacing.xxl,
  },
  groupCard: {
    marginBottom: theme.spacing.m,
  },
  groupHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: theme.spacing.m,
  },
  groupInfo: {
    flex: 1,
    paddingRight: theme.spacing.s,
  },
  supplierName: {
    fontSize: 16,
    fontWeight: '700',
    color: theme.colors.text,
  },
  supplierEmail: {
    marginTop: 4,
    color: theme.colors.textSecondary,
  },
  orderButton: {
    paddingHorizontal: 16,
  },
  productRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: theme.spacing.s,
    borderTopWidth: StyleSheet.hairlineWidth,
    borderTopColor: theme.colors.border,
  },
  productInfo: {
    flex: 1,
    paddingRight: theme.spacing.s,
  },
  productName: {
    color: theme.colors.text,
    fontWeight: '600',
  },
  productMeta: {
    marginTop: 2,
    color: theme.colors.textSecondary,
    fontSize: 12,
  },
  reorderText: {
    color: theme.colors.primary,
    fontWeight: '700',
  },
  emptyTitle: {
    color: theme.colors.success,
    fontWeight: '700',
    textAlign: 'center',
  },
  emptySubtitle: {
    color: theme.colors.textSecondary,
    textAlign: 'center',
    marginTop: theme.spacing.s,
  },
});
