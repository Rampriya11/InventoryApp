import React from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  ScrollView,
} from 'react-native';
import colors from '../theme/colors';

// Dummy data for dashboard
const dashboardData = {
  totalProducts: 156,
  lowStockItems: 12,
  totalStockValue: 45000,
  transactionsToday: 28,
};

const DashboardScreen = ({ navigation }) => {
  return (
    <ScrollView style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.headerTitle}>Inventory Dashboard</Text>
        <Text style={styles.headerSubtitle}>Welcome back!</Text>
      </View>

      {/* Stats Cards */}
      <View style={styles.statsContainer}>
        <View style={styles.statsRow}>
          <View style={[styles.statCard, { backgroundColor: colors.primary }]}>
            <Text style={styles.statNumber}>{dashboardData.totalProducts}</Text>
            <Text style={styles.statLabel}>Total Products</Text>
          </View>
          <View style={[styles.statCard, { backgroundColor: colors.danger }]}>
            <Text style={styles.statNumber}>{dashboardData.lowStockItems}</Text>
            <Text style={styles.statLabel}>Low Stock Items</Text>
          </View>
        </View>
        <View style={styles.statsRow}>
          <View style={[styles.statCard, { backgroundColor: colors.success }]}>
            <Text style={styles.statNumber}>${dashboardData.totalStockValue.toLocaleString()}</Text>
            <Text style={styles.statLabel}>Stock Value</Text>
          </View>
          <View style={[styles.statCard, { backgroundColor: colors.warning }]}>
            <Text style={styles.statNumber}>{dashboardData.transactionsToday}</Text>
            <Text style={styles.statLabel}>Today's Transactions</Text>
          </View>
        </View>
      </View>

      {/* Navigation Buttons */}
      <View style={styles.navigationContainer}>
        <Text style={styles.sectionTitle}>Quick Actions</Text>
        
        <TouchableOpacity 
          style={styles.navButton}
          onPress={() => navigation.navigate('ProductList')}
        >
          <View style={styles.navButtonContent}>
            <Text style={styles.navButtonIcon}>📦</Text>
            <View style={styles.navButtonTextContainer}>
              <Text style={styles.navButtonTitle}>Manage Products</Text>
              <Text style={styles.navButtonSubtitle}>View and edit inventory</Text>
            </View>
          </View>
          <Text style={styles.navButtonArrow}>›</Text>
        </TouchableOpacity>

        <TouchableOpacity 
          style={styles.navButton}
          onPress={() => navigation.navigate('AddProduct')}
        >
          <View style={styles.navButtonContent}>
            <Text style={styles.navButtonIcon}>➕</Text>
            <View style={styles.navButtonTextContainer}>
              <Text style={styles.navButtonTitle}>Add New Product</Text>
              <Text style={styles.navButtonSubtitle}>Add items to inventory</Text>
            </View>
          </View>
          <Text style={styles.navButtonArrow}>›</Text>
        </TouchableOpacity>

        <TouchableOpacity 
          style={styles.navButton}
          onPress={() => navigation.navigate('Stock')}
        >
          <View style={styles.navButtonContent}>
            <Text style={styles.navButtonIcon}>🔄</Text>
            <View style={styles.navButtonTextContainer}>
              <Text style={styles.navButtonTitle}>Update Stock</Text>
              <Text style={styles.navButtonSubtitle}>Stock in / Stock out</Text>
            </View>
          </View>
          <Text style={styles.navButtonArrow}>›</Text>
        </TouchableOpacity>

        <TouchableOpacity 
          style={styles.navButton}
          onPress={() => navigation.navigate('Analytics')}
        >
          <View style={styles.navButtonContent}>
            <Text style={styles.navButtonIcon}>📊</Text>
            <View style={styles.navButtonTextContainer}>
              <Text style={styles.navButtonTitle}>View Analytics</Text>
              <Text style={styles.navButtonSubtitle}>Sales and inventory reports</Text>
            </View>
          </View>
          <Text style={styles.navButtonArrow}>›</Text>
        </TouchableOpacity>
      </View>
    </ScrollView>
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
  statsContainer: {
    padding: 16,
  },
  statsRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 12,
  },
  statCard: {
    flex: 1,
    borderRadius: 12,
    padding: 16,
    marginHorizontal: 6,
    alignItems: 'center',
  },
  statNumber: {
    fontSize: 24,
    fontWeight: 'bold',
    color: colors.white,
  },
  statLabel: {
    fontSize: 12,
    color: colors.white,
    opacity: 0.9,
    marginTop: 4,
    textAlign: 'center',
  },
  navigationContainer: {
    padding: 16,
    paddingTop: 0,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: colors.text,
    marginBottom: 16,
  },
  navButton: {
    backgroundColor: colors.card,
    borderRadius: 12,
    padding: 16,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 12,
    shadowColor: colors.black,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 2,
  },
  navButtonContent: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
  },
  navButtonIcon: {
    fontSize: 24,
    marginRight: 16,
  },
  navButtonTextContainer: {
    flex: 1,
  },
  navButtonTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: colors.text,
  },
  navButtonSubtitle: {
    fontSize: 12,
    color: colors.textLight,
    marginTop: 2,
  },
  navButtonArrow: {
    fontSize: 24,
    color: colors.textLight,
  },
});

export default DashboardScreen;
