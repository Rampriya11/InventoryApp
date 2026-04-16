import React, { useEffect, useMemo, useState } from 'react';
import { View, Text, FlatList, TouchableOpacity, StyleSheet, Alert } from 'react-native';
import { useIsFocused, useNavigation } from '@react-navigation/native';
import { ScreenWrapper, Card, LowStockBanner, Button, Input } from '../../components/common';
import { ArrowUpDown, PackageSearch } from 'lucide-react-native';
import { theme } from '../../theme';
import { Product } from '../../utils/mockData';
import { useAuth } from '../../context/AuthContext';
import { API_BASE_URL } from '../../services/api';
import { productService } from '../../services/productService';

type StockFilter = 'All' | 'In Stock' | 'Low Stock' | 'Out of Stock';
type SortOption = 'Name A-Z' | 'Price Low-High' | 'Price High-Low' | 'Stock Low-High' | 'Stock High-Low';

const STOCK_FILTERS: StockFilter[] = ['All', 'In Stock', 'Low Stock', 'Out of Stock'];
const SORT_OPTIONS: SortOption[] = ['Name A-Z', 'Price Low-High', 'Price High-Low', 'Stock Low-High', 'Stock High-Low'];

const getStockStatus = (product: Product): Exclude<StockFilter, 'All'> => {
  if (product.stock === 0) {
    return 'Out of Stock';
  }

  if (product.stock <= product.minStockLevel) {
    return 'Low Stock';
  }

  return 'In Stock';
};

export const ProductListScreen = () => {
  const navigation = useNavigation<any>();
  const { user } = useAuth();
  const isFocused = useIsFocused();
  const isAdmin = user?.role === 'admin';
  const [products, setProducts] = useState<Product[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [selectedSupplier, setSelectedSupplier] = useState('All');
  const [selectedStockStatus, setSelectedStockStatus] = useState<StockFilter>('All');
  const [selectedSort, setSelectedSort] = useState<SortOption>('Name A-Z');

  useEffect(() => {
    if (!isFocused) {
      return;
    }

    const loadProducts = async () => {
      try {
        setIsLoading(true);
        const data = await productService.getProducts();
        setProducts(data);
      } catch (error) {
        console.error('Products load error:', error);
        const errorMessage = error instanceof Error ? error.message : 'Unknown error';
        Alert.alert('Error', `Could not load products: ${errorMessage}\nBackend URL: ${API_BASE_URL}`);
      } finally {
        setIsLoading(false);
      }
    };

    loadProducts();
  }, [isFocused]);

  const lowStockCount = useMemo(
    () => products.filter((product) => getStockStatus(product) === 'Low Stock' || getStockStatus(product) === 'Out of Stock').length,
    [products]
  );

  const supplierOptions = useMemo(() => {
    const suppliers = products
      .map((product) => product.supplier?.trim())
      .filter((supplier): supplier is string => Boolean(supplier))
      .sort((left, right) => left.localeCompare(right));

    return ['All', ...Array.from(new Set(suppliers))];
  }, [products]);

  const filteredProducts = useMemo(() => {
    const normalizedSearch = search.trim().toLowerCase();

    const filtered = products.filter((product) => {
      const matchesSearch =
        normalizedSearch.length === 0 ||
        product.name.toLowerCase().includes(normalizedSearch) ||
        product.sku.toLowerCase().includes(normalizedSearch) ||
        product.category.toLowerCase().includes(normalizedSearch) ||
        product.supplier.toLowerCase().includes(normalizedSearch);

      const matchesSupplier = selectedSupplier === 'All' || product.supplier === selectedSupplier;
      const status = getStockStatus(product);
      const matchesStockStatus = selectedStockStatus === 'All' || status === selectedStockStatus;

      return matchesSearch && matchesSupplier && matchesStockStatus;
    });

    return filtered.sort((left, right) => {
      switch (selectedSort) {
        case 'Price Low-High':
          return left.price - right.price;
        case 'Price High-Low':
          return right.price - left.price;
        case 'Stock Low-High':
          return left.stock - right.stock;
        case 'Stock High-Low':
          return right.stock - left.stock;
        case 'Name A-Z':
        default:
          return left.name.localeCompare(right.name);
      }
    });
  }, [products, search, selectedSort, selectedStockStatus, selectedSupplier]);

  const renderChoicePill = (label: string, keyPrefix: string, onPress: () => void, isActive: boolean) => (
    <TouchableOpacity key={`${keyPrefix}-${label}`} style={[styles.filterPill, isActive && styles.activePill]} onPress={onPress}>
      <Text style={[styles.filterPillText, isActive && styles.activePillText]}>{label}</Text>
    </TouchableOpacity>
  );

  const StockBadge = ({ stock, minStock }: { stock: number; minStock: number }) => {
    if (stock === 0) {
      return (
        <View style={styles.outBadge}>
          <Text style={styles.badgeText}>OUT</Text>
        </View>
      );
    }

    if (stock <= minStock) {
      return (
        <View style={styles.lowBadge}>
          <Text style={styles.badgeText}>LOW</Text>
        </View>
      );
    }

    return (
      <View style={styles.inStockBadge}>
        <Text style={styles.badgeText}>OK</Text>
      </View>
    );
  };

  const renderProduct = ({ item }: { item: Product }) => (
    <Card
      style={styles.productCard}
      onPress={() => navigation.navigate('ProductDetail', { product: item })}
      onLongPress={() =>
        Alert.alert(item.name, 'Choose an action', [
          { text: 'Cancel', style: 'cancel' },
          { text: 'Edit', onPress: () => navigation.navigate('AddProduct', { product: item }) },
          { text: 'Update Stock', onPress: () => navigation.navigate('ProductDetail', { product: item }) },
          {
            text: 'Delete',
            style: 'destructive',
            onPress: async () => {
              try {
                await productService.deleteProduct(item.id);
                setProducts((current) => current.filter((product) => product.id !== item.id));
              } catch (error: any) {
                Alert.alert('Delete Failed', error?.message || 'Could not delete product');
              }
            },
          },
        ])
      }
    >
      <View style={styles.productHeader}>
        <View style={styles.productHeaderText}>
          <Text style={styles.productName}>{item.name}</Text>
          <Text style={styles.productMeta}>SKU: {item.sku}</Text>
          <Text style={styles.productMeta}>Category: {item.category}</Text>
          <Text style={styles.productMeta}>Supplier: {item.supplier || 'Unassigned'}</Text>
        </View>
        <StockBadge stock={item.stock} minStock={item.minStockLevel} />
      </View>

      <View style={styles.productFooter}>
        <View>
          <Text style={styles.price}>Rs {item.price.toLocaleString()}</Text>
          <Text style={styles.stockText}>Stock: {item.stock} units</Text>
        </View>
        <Text style={styles.minStockText}>Min: {item.minStockLevel}</Text>
      </View>
    </Card>
  );

  const listHeader = (
    <>
      <View style={styles.headerCard}>
        <View style={styles.headerTopRow}>
          <View style={styles.headerCopy}>
            <Text style={styles.title}>Products</Text>
            <Text style={styles.subtitle}>Search, filter, and sort your catalog without losing track of low-stock items.</Text>
          </View>
          <View style={styles.headerIconBadge}>
            <PackageSearch color={theme.colors.primary} size={22} />
          </View>
        </View>
        {isAdmin ? <Text style={styles.headerHint}>Long press any product card to edit, update stock, or delete it.</Text> : null}
      </View>

      <LowStockBanner count={lowStockCount} />

      <Card style={styles.controlsCard}>
        <Input placeholder="Search by name, SKU, category, or supplier..." value={search} onChangeText={setSearch} style={styles.search} />

        <View style={styles.summaryRow}>
          <Text style={styles.summaryText}>{filteredProducts.length} product(s)</Text>
          <View style={styles.sortBadge}>
            <ArrowUpDown color={theme.colors.primary} size={14} />
            <Text style={styles.sortBadgeText}>{selectedSort}</Text>
          </View>
        </View>

        <View style={styles.filterSection}>
          <Text style={styles.sectionLabel}>Supplier Filter</Text>
          <View style={styles.pillWrap}>
            {supplierOptions.map((supplier) =>
              renderChoicePill(supplier, 'supplier', () => setSelectedSupplier(supplier), selectedSupplier === supplier)
            )}
          </View>
        </View>

        <View style={styles.filterSection}>
          <Text style={styles.sectionLabel}>Stock Status</Text>
          <View style={styles.pillWrap}>
            {STOCK_FILTERS.map((status) =>
              renderChoicePill(status, 'stock', () => setSelectedStockStatus(status), selectedStockStatus === status)
            )}
          </View>
        </View>

        <View style={styles.filterSection}>
          <Text style={styles.sectionLabel}>Sort Options</Text>
          <View style={styles.pillWrap}>
            {SORT_OPTIONS.map((sortOption) =>
              renderChoicePill(sortOption, 'sort', () => setSelectedSort(sortOption), selectedSort === sortOption)
            )}
          </View>
        </View>
      </Card>
    </>
  );

  return (
    <ScreenWrapper>
      <FlatList
        data={isLoading ? [] : filteredProducts}
        renderItem={renderProduct}
        keyExtractor={(item) => item.id}
        ListHeaderComponent={listHeader}
        ListEmptyComponent={
          <Text style={styles.statusText}>
            {isLoading ? 'Loading products...' : 'No products match the current search or filters.'}
          </Text>
        }
        contentContainerStyle={styles.list}
        showsVerticalScrollIndicator={false}
      />

      {isAdmin ? (
        <View style={styles.fabWrapper}>
          <Button title="+ Add Product" onPress={() => navigation.navigate('AddProduct')} style={styles.fabButton} />
        </View>
      ) : null}
    </ScreenWrapper>
  );
};

const styles = StyleSheet.create({
  headerCard: {
    backgroundColor: theme.colors.surface,
    borderRadius: theme.borderRadius.xl,
    padding: theme.spacing.m,
    marginBottom: theme.spacing.s,
    ...theme.shadows.small,
  },
  headerTopRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    justifyContent: 'space-between',
    gap: theme.spacing.m,
  },
  headerCopy: {
    flex: 1,
  },
  headerIconBadge: {
    width: 42,
    height: 42,
    borderRadius: 21,
    backgroundColor: '#E8F0FA',
    alignItems: 'center',
    justifyContent: 'center',
  },
  title: {
    fontSize: 30,
    fontWeight: '800',
    color: theme.colors.primary,
  },
  subtitle: {
    marginTop: 6,
    color: theme.colors.textSecondary,
    fontSize: 14,
    lineHeight: 20,
  },
  headerHint: {
    marginTop: theme.spacing.s,
    color: theme.colors.textSecondary,
    fontSize: 12,
    lineHeight: 18,
  },
  controlsCard: {
    marginBottom: theme.spacing.m,
    paddingBottom: theme.spacing.s,
  },
  search: {
    marginBottom: theme.spacing.xs,
  },
  summaryRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    gap: theme.spacing.s,
    marginBottom: theme.spacing.m,
    flexWrap: 'wrap',
  },
  summaryText: {
    color: theme.colors.textSecondary,
    fontSize: 13,
    fontWeight: '600',
  },
  sortBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: '#E8F0FA',
    borderRadius: 999,
    paddingHorizontal: 12,
    paddingVertical: 8,
  },
  sortBadgeText: {
    color: theme.colors.primary,
    fontSize: 12,
    fontWeight: '700',
  },
  filterSection: {
    marginBottom: theme.spacing.m,
  },
  sectionLabel: {
    color: theme.colors.text,
    fontSize: 14,
    fontWeight: '700',
    marginBottom: theme.spacing.s,
  },
  pillWrap: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    marginRight: -10,
    marginBottom: -10,
  },
  filterPill: {
    backgroundColor: theme.colors.surface,
    borderWidth: 1,
    borderColor: theme.colors.border,
    borderRadius: theme.borderRadius.l,
    paddingHorizontal: 14,
    paddingVertical: 9,
    marginRight: 10,
    marginBottom: 10,
  },
  activePill: {
    backgroundColor: theme.colors.primary,
    borderColor: theme.colors.primary,
  },
  filterPillText: {
    color: theme.colors.text,
    fontWeight: '600',
    fontSize: 12,
  },
  activePillText: {
    color: theme.colors.white,
  },
  statusText: {
    marginTop: theme.spacing.l,
    textAlign: 'center',
    color: theme.colors.textSecondary,
  },
  list: {
    paddingBottom: 132,
  },
  productCard: {
    marginBottom: theme.spacing.s,
    padding: theme.spacing.l,
  },
  productHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: theme.spacing.s,
  },
  productHeaderText: {
    flex: 1,
    paddingRight: theme.spacing.s,
  },
  productName: {
    fontSize: 17,
    fontWeight: '700',
    color: theme.colors.text,
    marginBottom: 6,
  },
  productMeta: {
    fontSize: 12,
    color: theme.colors.textSecondary,
    marginBottom: 2,
  },
  productFooter: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-end',
  },
  price: {
    fontSize: 18,
    fontWeight: '700',
    color: theme.colors.primary,
    marginBottom: 4,
  },
  stockText: {
    fontSize: 13,
    color: theme.colors.text,
    fontWeight: '600',
  },
  minStockText: {
    fontSize: 12,
    color: theme.colors.textSecondary,
  },
  lowBadge: {
    alignSelf: 'flex-start',
    backgroundColor: theme.colors.warning,
    minWidth: 54,
    alignItems: 'center',
    paddingHorizontal: 10,
    paddingVertical: 7,
    borderRadius: 999,
  },
  outBadge: {
    alignSelf: 'flex-start',
    backgroundColor: theme.colors.error,
    minWidth: 54,
    alignItems: 'center',
    paddingHorizontal: 10,
    paddingVertical: 7,
    borderRadius: 999,
  },
  inStockBadge: {
    alignSelf: 'flex-start',
    backgroundColor: theme.colors.success,
    minWidth: 54,
    alignItems: 'center',
    paddingHorizontal: 10,
    paddingVertical: 7,
    borderRadius: 999,
  },
  badgeText: {
    color: theme.colors.white,
    fontSize: 10,
    fontWeight: 'bold',
    textTransform: 'uppercase',
  },
  fabWrapper: {
    position: 'absolute',
    right: theme.spacing.m,
    bottom: theme.spacing.xl,
  },
  fabButton: {
    paddingHorizontal: 18,
    paddingVertical: 14,
    ...theme.shadows.medium,
  },
});
