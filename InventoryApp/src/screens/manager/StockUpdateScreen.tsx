import React, { useEffect, useMemo, useState } from 'react';
import { Alert, FlatList, StyleSheet, Text, TextInput, View } from 'react-native';
import { useIsFocused } from '@react-navigation/native';
import { Button, Card, Input, ScreenWrapper, SkeletonBlock } from '../../components/common';
import { productService } from '../../services/productService';
import { stockService } from '../../services/stockService';
import { theme } from '../../theme';

export const StockUpdateScreen = () => {
  const isFocused = useIsFocused();
  const [search, setSearch] = useState('');
  const [products, setProducts] = useState<any[]>([]);
  const [draftStock, setDraftStock] = useState<Record<string, string>>({});
  const [saving, setSaving] = useState(false);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const loadProducts = async () => {
      try {
        setLoading(true);
        const data = await productService.getProducts();
        setProducts(data);
        setDraftStock(Object.fromEntries(data.map((product) => [product.id, String(product.stock)])));
      } catch (error: any) {
        Alert.alert('Load Failed', error?.message || 'Could not load products');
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

  const changedProducts = useMemo(
    () =>
      products.filter((product) => Number(draftStock[product.id]) !== product.stock && !Number.isNaN(Number(draftStock[product.id]))),
    [draftStock, products]
  );

  const updateDraft = (productId: string, nextStock: number) => {
    setDraftStock((current) => ({ ...current, [productId]: String(Math.max(0, nextStock)) }));
  };

  const saveChanges = async () => {
    if (changedProducts.length === 0) {
      Alert.alert('No Changes', 'Update at least one product before saving.');
      return;
    }

    try {
      setSaving(true);
      await Promise.all(
        changedProducts.map((product) =>
          stockService.updateStock(product.id, Number(draftStock[product.id]), 'Manager stock adjustment')
        )
      );

      Alert.alert('Success', `${changedProducts.length} stock update(s) saved.`);

      const refreshed = await productService.getProducts();
      setProducts(refreshed);
      setDraftStock(Object.fromEntries(refreshed.map((product) => [product.id, String(product.stock)])));
    } catch (error: any) {
      Alert.alert('Save Failed', error?.message || 'Could not save stock updates');
    } finally {
      setSaving(false);
    }
  };

  return (
    <ScreenWrapper>
      <Text style={styles.title}>Update Stock</Text>
      <Text style={styles.subtitle}>Only changed rows will be sent to the backend.</Text>

      <Input
        placeholder="Search by product name or SKU"
        value={search}
        onChangeText={setSearch}
        style={styles.search}
      />

      {loading ? (
        <>
          <Card><SkeletonBlock height={74} /></Card>
          <Card><SkeletonBlock height={74} /></Card>
          <Card><SkeletonBlock height={74} /></Card>
        </>
      ) : (
        <FlatList
          data={filteredProducts}
          keyExtractor={(item) => item.id}
          contentContainerStyle={styles.list}
          renderItem={({ item }) => {
            const currentDraft = Number(draftStock[item.id] ?? item.stock);
            const changed = currentDraft !== item.stock;

            return (
              <Card style={[styles.card, changed && styles.changedCard]}>
                <View style={styles.info}>
                  <Text style={styles.name}>{item.name}</Text>
                  <Text style={styles.sku}>SKU: {item.sku}</Text>
                  <Text style={styles.stockLabel}>Current stock: {item.stock} units</Text>
                </View>

                <View style={styles.controls}>
                  <Button title="-" variant="outline" style={styles.stepperButton} onPress={() => updateDraft(item.id, currentDraft - 1)} />
                  <TextInput
                    style={styles.stockInput}
                    keyboardType="number-pad"
                    value={draftStock[item.id]}
                    onChangeText={(value) => setDraftStock((current) => ({ ...current, [item.id]: value.replace(/[^0-9]/g, '') }))}
                  />
                  <Button title="+" variant="outline" style={styles.stepperButton} onPress={() => updateDraft(item.id, currentDraft + 1)} />
                </View>
              </Card>
            );
          }}
        />
      )}

      <View style={styles.footer}>
        <Text style={styles.footerText}>{changedProducts.length} item(s) modified</Text>
        <Button title="Save Changes" onPress={saveChanges} loading={saving} style={styles.footerButton} />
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
  subtitle: {
    color: theme.colors.textSecondary,
    marginTop: theme.spacing.xs,
    marginBottom: theme.spacing.m,
  },
  search: {
    marginBottom: theme.spacing.m,
  },
  list: {
    paddingBottom: 96,
  },
  card: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  changedCard: {
    backgroundColor: '#FFF7D6',
    borderWidth: 1,
    borderColor: '#F3D250',
  },
  info: {
    flex: 1,
    paddingRight: theme.spacing.m,
  },
  name: {
    fontSize: 16,
    fontWeight: '700',
    color: theme.colors.text,
  },
  sku: {
    marginTop: 4,
    color: theme.colors.textSecondary,
    fontSize: 12,
  },
  stockLabel: {
    marginTop: 4,
    color: theme.colors.primary,
    fontSize: 13,
  },
  controls: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  stepperButton: {
    width: 40,
    paddingVertical: 10,
    paddingHorizontal: 0,
  },
  stockInput: {
    width: 60,
    height: 42,
    borderWidth: 1,
    borderColor: theme.colors.border,
    borderRadius: theme.borderRadius.m,
    textAlign: 'center',
    marginHorizontal: theme.spacing.s,
    backgroundColor: theme.colors.surface,
    color: theme.colors.text,
    fontWeight: '700',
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
  footerText: {
    marginBottom: theme.spacing.s,
    color: theme.colors.textSecondary,
    fontWeight: '600',
  },
  footerButton: {
    width: '100%',
  },
});
