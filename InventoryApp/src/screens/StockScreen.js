import React, { useState } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  ScrollView,
  SafeAreaView,
  Alert,
} from 'react-native';
import colors from '../theme/colors';

// Dummy product list for selection
const products = [
  { id: '1', name: 'Laptop', quantity: 5 },
  { id: '2', name: 'Mouse', quantity: 25 },
  { id: '3', name: 'Keyboard', quantity: 15 },
  { id: '4', name: 'Monitor', quantity: 3 },
  { id: '5', name: 'Headphones', quantity: 42 },
];

const StockScreen = ({ navigation }) => {
  const [selectedProduct, setSelectedProduct] = useState(null);
  const [stockType, setStockType] = useState('in'); // 'in' or 'out'
  const [quantity, setQuantity] = useState('');

  const handleConfirm = () => {
    if (!selectedProduct) {
      Alert.alert('Error', 'Please select a product');
      return;
    }
    if (!quantity.trim() || parseInt(quantity) <= 0) {
      Alert.alert('Error', 'Please enter a valid quantity');
      return;
    }

    const qty = parseInt(quantity);
    if (stockType === 'out' && qty > selectedProduct.quantity) {
      Alert.alert('Error', 'Insufficient stock available');
      return;
    }

    const action = stockType === 'in' ? 'added to' : 'removed from';
    Alert.alert(
      'Success',
      `${qty} items ${action} ${selectedProduct.name}`,
      [
        {
          text: 'OK',
          onPress: () => {
            setSelectedProduct(null);
            setQuantity('');
          },
        },
      ]
    );
  };

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView 
        contentContainerStyle={styles.scrollContent}
        keyboardShouldPersistTaps="handled"
      >
        <View style={styles.formContainer}>
          <Text style={styles.sectionTitle}>Stock Update</Text>

          {/* Product Selection */}
          <Text style={styles.label}>Select Product</Text>
          <View style={styles.productList}>
            {products.map((product) => (
              <TouchableOpacity
                key={product.id}
                style={[
                  styles.productItem,
                  selectedProduct?.id === product.id && styles.productItemSelected,
                ]}
                onPress={() => setSelectedProduct(product)}
              >
                <Text style={[
                  styles.productName,
                  selectedProduct?.id === product.id && styles.productNameSelected,
                ]}>
                  {product.name}
                </Text>
                <Text style={styles.productQty}>Current: {product.quantity}</Text>
              </TouchableOpacity>
            ))}
          </View>

          {/* Stock Type Selection */}
          <Text style={styles.label}>Stock Operation</Text>
          <View style={styles.typeContainer}>
            <TouchableOpacity
              style={[
                styles.typeButton,
                stockType === 'in' && styles.typeButtonActive,
              ]}
              onPress={() => setStockType('in')}
            >
              <Text style={[
                styles.typeButtonText,
                stockType === 'in' && styles.typeButtonTextActive,
              ]}>
                📥 Stock IN
              </Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={[
                styles.typeButton,
                stockType === 'out' && styles.typeButtonActiveOut,
              ]}
              onPress={() => setStockType('out')}
            >
              <Text style={[
                styles.typeButtonText,
                stockType === 'out' && styles.typeButtonTextActive,
              ]}>
                📤 Stock OUT
              </Text>
            </TouchableOpacity>
          </View>

          {/* Quantity Input */}
          <View style={styles.inputContainer}>
            <Text style={styles.label}>Quantity</Text>
            <TextInput
              style={styles.input}
              placeholder="Enter quantity"
              placeholderTextColor={colors.textLight}
              value={quantity}
              onChangeText={setQuantity}
              keyboardType="number-pad"
            />
          </View>

          {/* Confirm Button */}
          <TouchableOpacity 
            style={[
              styles.confirmButton,
              stockType === 'out' && styles.confirmButtonOut,
            ]} 
            onPress={handleConfirm}
          >
            <Text style={styles.confirmButtonText}>
              Confirm {stockType === 'in' ? 'Stock In' : 'Stock Out'}
            </Text>
          </TouchableOpacity>

          {/* Back Button */}
          <TouchableOpacity 
            style={styles.backButton} 
            onPress={() => navigation.goBack()}
          >
            <Text style={styles.backButtonText}>Cancel</Text>
          </TouchableOpacity>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background,
  },
  scrollContent: {
    flexGrow: 1,
    padding: 16,
  },
  formContainer: {
    backgroundColor: colors.card,
    borderRadius: 16,
    padding: 24,
    shadowColor: colors.black,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 4,
  },
  sectionTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: colors.text,
    marginBottom: 20,
  },
  label: {
    fontSize: 14,
    fontWeight: '600',
    color: colors.text,
    marginBottom: 8,
  },
  productList: {
    marginBottom: 20,
  },
  productItem: {
    backgroundColor: colors.background,
    borderRadius: 8,
    padding: 14,
    marginBottom: 8,
    borderWidth: 2,
    borderColor: 'transparent',
  },
  productItemSelected: {
    borderColor: colors.primary,
    backgroundColor: '#EBF5FF',
  },
  productName: {
    fontSize: 16,
    fontWeight: '600',
    color: colors.text,
  },
  productNameSelected: {
    color: colors.primary,
  },
  productQty: {
    fontSize: 12,
    color: colors.textLight,
    marginTop: 4,
  },
  typeContainer: {
    flexDirection: 'row',
    marginBottom: 20,
  },
  typeButton: {
    flex: 1,
    padding: 14,
    borderRadius: 8,
    backgroundColor: colors.background,
    marginHorizontal: 4,
    alignItems: 'center',
    borderWidth: 2,
    borderColor: 'transparent',
  },
  typeButtonActive: {
    borderColor: colors.success,
    backgroundColor: '#E8F8F5',
  },
  typeButtonActiveOut: {
    borderColor: colors.danger,
    backgroundColor: '#FDEDEC',
  },
  typeButtonText: {
    fontSize: 16,
    fontWeight: '600',
    color: colors.textLight,
  },
  typeButtonTextActive: {
    color: colors.text,
  },
  inputContainer: {
    marginBottom: 20,
  },
  input: {
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 8,
    padding: 14,
    fontSize: 16,
    color: colors.text,
    backgroundColor: colors.background,
  },
  confirmButton: {
    backgroundColor: colors.success,
    borderRadius: 8,
    padding: 16,
    alignItems: 'center',
  },
  confirmButtonOut: {
    backgroundColor: colors.danger,
  },
  confirmButtonText: {
    color: colors.white,
    fontSize: 16,
    fontWeight: 'bold',
  },
  backButton: {
    backgroundColor: colors.background,
    borderRadius: 8,
    padding: 16,
    alignItems: 'center',
    marginTop: 12,
    borderWidth: 1,
    borderColor: colors.border,
  },
  backButtonText: {
    color: colors.textLight,
    fontSize: 16,
    fontWeight: '600',
  },
});

export default StockScreen;
