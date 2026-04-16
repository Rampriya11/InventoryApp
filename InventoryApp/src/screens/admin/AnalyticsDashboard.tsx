import React from 'react';
import { View, Text, StyleSheet, ScrollView } from 'react-native';
import { ScreenWrapper, Card } from '../../components/common';
import { theme } from '../../theme';
import { MOCK_PRODUCTS, MOCK_SALES } from '../../utils/mockData';



export const AnalyticsDashboard = () => {
  const totalRevenue = MOCK_SALES.reduce((sum, sale) => sum + sale.total, 0);
  const totalProducts = MOCK_PRODUCTS.length;
  const lowStock = MOCK_PRODUCTS.filter(p => p.stock <= p.minStockLevel).length;
  const recentSales = MOCK_SALES.slice(0, 5);

  const BarChart = ({ data, label }: { data: number[]; label: string }) => (
    <View style={styles.chartContainer}>
      <Text style={styles.chartLabel}>{label}</Text>
      <View style={styles.barChart}>
        {data.map((value, index) => (
          <View key={index} style={[styles.bar, { height: value * 20, backgroundColor: theme.colors.primary }]} />
        ))}
      </View>
    </View>
  );

  const categoryRevenue = {
    Shirts: 25000,
    Pants: 18000,
    Dresses: 32000,
    Accessories: 12000,
  };

  return (
    <ScreenWrapper>
      <Text style={styles.title}>Analytics</Text>

      <ScrollView style={styles.scroll}>
        {/* KPI Cards */}
        <View style={styles.kpiRow}>
          <Card style={styles.kpiCard}>
            <Text style={styles.kpiNumber}>₹{totalRevenue.toLocaleString()}</Text>
            <Text style={styles.kpiLabel}>Total Revenue</Text>
          </Card>
          <Card style={styles.kpiCard}>
            <Text style={styles.kpiNumber}>{totalProducts}</Text>
            <Text style={styles.kpiLabel}>Products</Text>
          </Card>
          <Card style={styles.kpiCard}>
            <Text style={styles.kpiNumber}>{lowStock}</Text>
            <Text style={[styles.kpiLabel, styles.warningLabel]}>Low Stock</Text>
          </Card>
          <Card style={styles.kpiCard}>
            <Text style={styles.kpiNumber}>87%</Text>
            <Text style={styles.kpiLabel}>Stock Health</Text>
          </Card>
        </View>

        {/* Monthly Revenue Bar */}
        <Card style={styles.chartCard}>
          <BarChart data={[5, 8, 12, 15, 20, 18, 25]} label="Monthly Revenue (₹K)" />
        </Card>

        {/* Category Breakdown */}
        <Card style={styles.chartCard}>
          <Text style={styles.chartTitle}>Category Revenue Breakdown</Text>
          <View style={styles.horizontalBarChart}>
            {Object.entries(categoryRevenue).map(([cat, value]) => (
              <View key={cat} style={styles.hBar}>
                <Text style={styles.hBarLabel}>{cat.slice(0,8)}:</Text>
                <View style={styles.hBarContainer}>
                  <View style={[styles.hBarFill, { width: `${(value / 32000) * 100}%` }]} />
                  <Text style={styles.hBarText}>₹{value.toLocaleString()}</Text>
                </View>
              </View>
            ))}
          </View>
        </Card>

        {/* Recent Sales */}
        <Card style={styles.listCard}>
          <Text style={styles.sectionTitle}>Recent Sales</Text>
          {recentSales.map((sale, index) => (
            <View key={index} style={styles.saleItem}>
              <Text style={styles.saleDate}>Today</Text>
              <Text style={styles.saleTotal}>₹{sale.total.toLocaleString()}</Text>
            </View>
          ))}
        </Card>
      </ScrollView>
    </ScreenWrapper>
  );
};

const styles = StyleSheet.create({
  title: {
    fontSize: theme.typography.h1.fontSize,
    fontWeight: 'bold',
    color: theme.colors.primary,
    marginBottom: theme.spacing.xl,
  },
  scroll: {
    flex: 1,
  },
  kpiRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: theme.spacing.xl,
  },
  kpiCard: {
    flex: 1,
    alignItems: 'center',
    paddingVertical: theme.spacing.l,
    marginHorizontal: 4,
  },
  kpiNumber: {
    fontSize: 28,
    fontWeight: 'bold',
    color: theme.colors.primary,
  },
  kpiLabel: {
    fontSize: 14,
    color: theme.colors.textSecondary,
    marginTop: 4,
  },
  warningLabel: {
    color: theme.colors.warning,
  },
  chartCard: {
    marginBottom: theme.spacing.xl,
  },
  chartContainer: {
    marginBottom: theme.spacing.l,
  },
  chartLabel: {
    fontWeight: '600',
    color: theme.colors.text,
    marginBottom: theme.spacing.s,
  },
  barChart: {
    flexDirection: 'row',
    height: 100,
    alignItems: 'flex-end',
    justifyContent: 'space-around',
  },
  bar: {
    width: 30,
    borderRadius: 4,
    marginHorizontal: 2,
  },
  chartTitle: {
    fontWeight: 'bold',
    fontSize: 18,
    marginBottom: theme.spacing.m,
  },
  horizontalBarChart: {
    gap: theme.spacing.m,
  },
  hBar: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  hBarLabel: {
    width: 80,
    fontSize: 14,
    color: theme.colors.text,
  },
  hBarContainer: {
    flex: 1,
    height: 20,
    backgroundColor: theme.colors.border,
    borderRadius: 10,
    justifyContent: 'center',
    position: 'relative',
  },
  hBarFill: {
    height: '100%',
    borderRadius: 10,
    backgroundColor: theme.colors.primary,
  },
  hBarText: {
    position: 'absolute',
    right: 8,
    fontSize: 12,
    fontWeight: 'bold',
    color: theme.colors.primary,
  },
  listCard: {
    paddingBottom: theme.spacing.xl,
  },
  sectionTitle: {
    fontWeight: 'bold',
    fontSize: 18,
    marginBottom: theme.spacing.m,
  },
  saleItem: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingVertical: theme.spacing.s,
    borderBottomWidth: 1,
    borderBottomColor: theme.colors.border,
  },
  saleDate: {
    color: theme.colors.textSecondary,
  },
  saleTotal: {
    fontWeight: 'bold',
    color: theme.colors.primary,
  },
});

