import React from 'react';
import {
  View,
  Text,
  FlatList,
  TouchableOpacity,
  StyleSheet,
  SafeAreaView,
} from 'react-native';
import colors from '../theme/colors';

// Dummy product data
const products = [
  { id: '1', name: 'Laptop', category: 'Electronics', quantity: 5, min: 10, price: 999 },
  { id: '2', name: 'Mouse', category: 'Electronics', quantity: 25, min: 5, price: 29 },
  { id: '3', name: 'Keyboard', category: 'Electronics', quantity: 15, min: 10, price: 79 },
  { id: '4', name: 'Monitor', category: 'Electronics', quantity: 3, min: 5, price: 299 },
  { id: '5', name: 'Headphones', category: 'Audio', quantity: 42, min: 10, price: 149 },
  { id: '6', name: 'USB Cable', category: 'Accessories', quantity: 100, min: 20, price: 9 },
  { id: '7', name: 'Webcam', category: 'Electronics', quantity: 8, min: 10, price: 89 },
  { id: '8', name: 'Desk Lamp', category: 'Furniture', quantity: 12, min: 5, price: 45 },
];

const ProductListScreen = ({ navigation }) => {
  const renderProductCard = ({ item }) => {
    const isLowStock = item.quantity < item.min;
    
    return (
      <View style={styles.productCard}>
        <View style={styles.productInfo}>
          <Text style={styles.productName}>{item.name}</Text>
          <Text style={styles.productCategory}>{item.category}</Text>
          <View style={styles.productDetails}>
            <Text style={styles.productPrice}>${item.price}</Text>
            <Text style={styles.productQuantity}>Qty: {item.quantity}</Text>
          </View>
        </View>
        <View style={styles.statusContainer}>
          <View style={[
            styles.statusBadge,
            { backgroundColor: isLowStock ? colors.danger : colors.success }
          ]}>
            <Text style={styles.statusText}>
              {isLowStock ? 'Low Stock' : 'Normal'}
            </Text>
          </View>
          {isLowStock && (
            <Text style={styles.minText}>Min: {item.min}</Text>
          )}
        </View>
      </View>
    );
  };

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.headerTitle}>Product List</Text>
        <Text style={styles.headerSubtitle}>{products.length} items in inventory</Text>
      </View>

      <FlatList
        data={products}
        renderItem={renderProductCard}
        keyExtractor={(item) => item.id}
        contentContainerStyle={styles.listContent}
        showsVerticalScrollIndicator={false}
      />

      <TouchableOpacity 
        style={styles.fab}
        onPress={() => navigation.navigate('AddProduct')}
      >
        <Text style={styles.fabText}>+</Text>
      </TouchableOpacity>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background,
  },
  header: {
    padding: 20,
    backgroundColor: colors.primary,
    borderBottomLeftRadius: 24,
    borderBottomRightRadius: 24,
  },
  headerTitle: {
    fontSize: 24,
    fontWeight: 'bold',
    color: colors.white,
  },
  headerSubtitle: {
    fontSize: 14,
    color: colors.white,
    opacity: 0.8,
    marginTop: 4,
  },
  listContent: {
    padding: 16,
    paddingBottom: 80,
  },
  productCard: {
    backgroundColor: colors.card,
    borderRadius: 12,
    padding: 16,
    marginBottom: 12,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    shadowColor: colors.black,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 2,
  },
  productInfo: {
    flex: 1,
  },
  productName: {
    fontSize: 16,
    fontWeight: 'bold',
    color: colors.text,
  },
  productCategory: {
    fontSize: 12,
    color: colors.textLight,
    marginTop: 2,
  },
  productDetails: {
    flexDirection: 'row',
    marginTop: 8,
  },
  productPrice: {
    fontSize: 14,
    fontWeight: '600',
    color: colors.primary,
    marginRight: 12,
  },
  productQuantity: {
    fontSize: 14,
    color: colors.text,
  },
  statusContainer: {
    alignItems: 'flex-end',
  },
  statusBadge: {
    paddingHorizontal: 12,
    paddingVertical: 4,
    borderRadius: 12,
  },
  statusText: {
    fontSize: 12,
    color: colors.white,
    fontWeight: '600',
  },
  minText: {
    fontSize: 10,
    color: colors.textLight,
    marginTop: 4,
  },
  fab: {
    position: 'absolute',
    bottom: 24,
    right: 24,
    width: 56,
    height: 56,
    borderRadius: 28,
    backgroundColor: colors.primary,
    justifyContent: 'center',
    alignItems: 'center',
    shadowColor: colors.black,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 6,
  },
  fabText: {
    fontSize: 28,
    color: colors.white,
    fontWeight: 'bold',
  },
});

export default ProductListScreen;
