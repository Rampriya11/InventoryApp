import React from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  SafeAreaView,
} from 'react-native';
import colors from '../theme/colors';

// Dummy analytics data
const analyticsData = {
  totalSales: 12500,
  totalOrders: 145,
  averageOrderValue: 86,
  topProducts: [
    { name: 'Laptop', sales: 45 },
    { name: 'Mouse', sales: 32 },
    { name: 'Keyboard', sales: 28 },
    { name: 'Monitor', sales: 22 },
    { name: 'Headphones', sales: 18 },
  ],
  stockSummary: {
    totalItems: 156,
    lowStock: 12,
    outOfStock: 3,
    healthy: 141,
  },
  monthlyData: [
    { month: 'Jan', sales: 8000 },
    { month: 'Feb', sales: 9500 },
    { month: 'Mar', sales: 8700 },
    { month: 'Apr', sales: 11000 },
    { month: 'May', sales: 12500 },
  ],
};

const AnalyticsScreen = ({ navigation }) => {
  const maxSales = Math.max(...analyticsData.monthlyData.map(d => d.sales));

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView style={styles.scrollView}>
        {/* Header Stats */}
        <View style={styles.header}>
          <Text style={styles.headerTitle}>Analytics Overview</Text>
          <Text style={styles.headerSubtitle}>Performance metrics</Text>
        </View>

        {/* Key Metrics */}
        <View style={styles.metricsContainer}>
          <View style={styles.metricCard}>
            <Text style={styles.metricValue}>${analyticsData.totalSales.toLocaleString()}</Text>
            <Text style={styles.metricLabel}>Total Sales</Text>
          </View>
          <View style={styles.metricCard}>
            <Text style={styles.metricValue}>{analyticsData.totalOrders}</Text>
            <Text style={styles.metricLabel}>Total Orders</Text>
          </View>
          <View style={styles.metricCard}>
            <Text style={styles.metricValue}>${analyticsData.averageOrderValue}</Text>
            <Text style={styles.metricLabel}>Avg Order Value</Text>
          </View>
        </View>

        {/* Monthly Sales Chart */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Monthly Sales</Text>
          <View style={styles.chartContainer}>
            {analyticsData.monthlyData.map((item, index) => (
              <View key={index} style={styles.barContainer}>
                <View 
                  style={[
                    styles.bar, 
                    { height: (item.sales / maxSales) * 100 }
                  ]} 
                />
                <Text style={styles.barLabel}>{item.month}</Text>
              </View>
            ))}
          </View>
        </View>

        {/* Top Products */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Top Selling Products</Text>
          <View style={styles.topProductsContainer}>
            {analyticsData.topProducts.map((product, index) => (
              <View key={index} style={styles.productRow}>
                <View style={styles.productRank}>
                  <Text style={styles.rankText}>{index + 1}</Text>
                </View>
                <Text style={styles.productName}>{product.name}</Text>
                <View style={styles.salesContainer}>
                  <View 
                    style={[
                      styles.salesBar, 
                      { width: `${(product.sales / 45) * 100}%` }
                    ]} 
                  />
                </View>
                <Text style={styles.salesText}>{product.sales} sold</Text>
              </View>
            ))}
          </View>
        </View>

        {/* Stock Summary */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Stock Summary</Text>
          <View style={styles.stockSummaryContainer}>
            <View style={styles.stockItem}>
              <View style={[styles.stockDot, { backgroundColor: colors.success }]} />
              <Text style={styles.stockLabel}>Healthy</Text>
              <Text style={styles.stockValue}>{analyticsData.stockSummary.healthy}</Text>
            </View>
            <View style={styles.stockItem}>
              <View style={[styles.stockDot, { backgroundColor: colors.warning }]} />
              <Text style={styles.stockLabel}>Low Stock</Text>
              <Text style={styles.stockValue}>{analyticsData.stockSummary.lowStock}</Text>
            </View>
            <View style={styles.stockItem}>
              <View style={[styles.stockDot, { backgroundColor: colors.danger }]} />
              <Text style={styles.stockLabel}>Out of Stock</Text>
              <Text style={styles.stockValue}>{analyticsData.stockSummary.outOfStock}</Text>
            </View>
          </View>
        </View>

        <View style={styles.bottomPadding} />
      </ScrollView>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background,
  },
  scrollView: {
    flex: 1,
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
  metricsContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    padding: 16,
  },
  metricCard: {
    flex: 1,
    backgroundColor: colors.card,
    borderRadius: 12,
    padding: 16,
    marginHorizontal: 4,
    alignItems: 'center',
    shadowColor: colors.black,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 2,
  },
  metricValue: {
    fontSize: 18,
    fontWeight: 'bold',
    color: colors.primary,
  },
  metricLabel: {
    fontSize: 11,
    color: colors.textLight,
    marginTop: 4,
    textAlign: 'center',
  },
  section: {
    padding: 16,
    paddingTop: 0,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: colors.text,
    marginBottom: 16,
  },
  chartContainer: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    alignItems: 'flex-end',
    height: 150,
    backgroundColor: colors.card,
    borderRadius: 12,
    padding: 16,
  },
  barContainer: {
    alignItems: 'center',
    flex: 1,
  },
  bar: {
    width: 24,
    backgroundColor: colors.primary,
    borderRadius: 4,
    marginBottom: 8,
  },
  barLabel: {
    fontSize: 12,
    color: colors.textLight,
  },
  topProductsContainer: {
    backgroundColor: colors.card,
    borderRadius: 12,
    padding: 16,
  },
  productRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 12,
  },
  productRank: {
    width: 24,
    height: 24,
    borderRadius: 12,
    backgroundColor: colors.primary,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 12,
  },
  rankText: {
    color: colors.white,
    fontSize: 12,
    fontWeight: 'bold',
  },
  productName: {
    flex: 1,
    fontSize: 14,
    color: colors.text,
    fontWeight: '500',
  },
  salesContainer: {
    width: 80,
    height: 8,
    backgroundColor: colors.background,
    borderRadius: 4,
    marginRight: 8,
  },
  salesBar: {
    height: '100%',
    backgroundColor: colors.success,
    borderRadius: 4,
  },
  salesText: {
    fontSize: 12,
    color: colors.textLight,
    width: 60,
    textAlign: 'right',
  },
  stockSummaryContainer: {
    backgroundColor: colors.card,
    borderRadius: 12,
    padding: 16,
  },
  stockItem: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 12,
  },
  stockDot: {
    width: 12,
    height: 12,
    borderRadius: 6,
    marginRight: 12,
  },
  stockLabel: {
    flex: 1,
    fontSize: 14,
    color: colors.text,
  },
  stockValue: {
    fontSize: 16,
    fontWeight: 'bold',
    color: colors.text,
  },
  bottomPadding: {
    height: 24,
  },
});

export default AnalyticsScreen;
