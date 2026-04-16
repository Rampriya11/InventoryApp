import React, { useEffect, useState } from 'react';
import { ScrollView, StyleSheet, Text, View } from 'react-native';
import { useIsFocused } from '@react-navigation/native';
import { Button, Card, ScreenWrapper } from '../../components/common';
import { useAuth } from '../../context/AuthContext';
import { reportService, SalesReportItem, SummaryReport } from '../../services/reportService';
import { theme } from '../../theme';

const EMPTY_SUMMARY: SummaryReport = {
  totalProducts: 0,
  lowStockProducts: 0,
  totalSales: 0,
  totalRevenue: 0,
  avgOrderValue: 0,
};

export const AdminDashboard = ({ navigation }: any) => {
  const { logout, user } = useAuth();
  const isFocused = useIsFocused();
  const [summary, setSummary] = useState<SummaryReport>(EMPTY_SUMMARY);
  const [recentSales, setRecentSales] = useState<SalesReportItem[]>([]);

  useEffect(() => {
    const loadDashboard = async () => {
      try {
        const [summaryResponse, salesResponse] = await Promise.all([
          reportService.getSummary(),
          reportService.getSalesReport(),
        ]);

        setSummary(summaryResponse.data);
        setRecentSales(reportService.mapSalesRecords(salesResponse.data).slice(0, 3));
      } catch (error) {
        console.log('Dashboard load failed:', error);
      }
    };

    if (isFocused) {
      loadDashboard();
    }
  }, [isFocused]);

  return (
    <ScreenWrapper>
      <View style={styles.hero}>
        <View>
          <Text style={styles.greeting}>Welcome back</Text>
          <Text style={styles.username}>{user?.name}</Text>
        </View>
        <Button title="Logout" onPress={logout} variant="outline" style={styles.logoutBtn} textStyle={styles.logoutText} />
      </View>

      <ScrollView showsVerticalScrollIndicator={false}>
        <View style={styles.statsGrid}>
          <Card style={styles.statCard}>
            <Text style={styles.statLabel}>Products</Text>
            <Text style={styles.statValue}>{summary.totalProducts}</Text>
          </Card>
          <Card style={[styles.statCard, styles.revenueCard]}>
            <Text style={[styles.statLabel, styles.revenueLabel]}>Revenue</Text>
            <Text style={[styles.statValue, styles.revenueValue]}>Rs {Math.round(summary.totalRevenue).toLocaleString()}</Text>
          </Card>
          <Card style={styles.statCard}>
            <Text style={[styles.statLabel, { color: theme.colors.error }]}>Low Stock</Text>
            <Text style={[styles.statValue, { color: theme.colors.error }]}>{summary.lowStockProducts}</Text>
          </Card>
          <Card style={styles.statCard}>
            <Text style={styles.statLabel}>Sales</Text>
            <Text style={styles.statValue}>{summary.totalSales}</Text>
          </Card>
        </View>

        <Text style={styles.sectionTitle}>Quick Actions</Text>
        <View style={styles.actionsContainer}>
          <Button title="Add Product" onPress={() => navigation.navigate('Products', { screen: 'AddProduct' })} style={styles.actionButton} />
          <Button title="View Reports" onPress={() => navigation.navigate('Reports')} variant="secondary" style={styles.actionButton} />
        </View>
        <View style={styles.actionsContainer}>
          <Button title="Open Management" onPress={() => navigation.navigate('Management')} style={styles.actionButton} />
          <Button title="System Settings" onPress={() => navigation.getParent()?.navigate('SystemSettings')} variant="outline" style={styles.actionButton} />
        </View>

        <Text style={styles.sectionTitle}>Recent Activity</Text>
        {recentSales.length === 0 ? (
          <Card>
            <Text style={styles.emptyText}>No completed sales yet.</Text>
          </Card>
        ) : (
          recentSales.map((sale) => (
            <Card key={sale.id} style={styles.activityCard}>
              <View style={styles.activityTextWrap}>
                <Text style={styles.activityText}>{sale.saleNumber || sale.id}</Text>
                <Text style={styles.activityDate}>
                  {new Date(sale.createdAt).toLocaleDateString()} • {sale.staffName}
                </Text>
              </View>
              <Text style={styles.activityAmount}>Rs {sale.total.toLocaleString()}</Text>
            </Card>
          ))
        )}
      </ScrollView>
    </ScreenWrapper>
  );
};

const styles = StyleSheet.create({
  hero: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: theme.colors.primary,
    borderRadius: theme.borderRadius.xl,
    padding: theme.spacing.m,
    marginBottom: theme.spacing.l,
  },
  greeting: {
    fontSize: 12,
    color: `${theme.colors.white}CC`,
  },
  username: {
    fontSize: 20,
    fontWeight: '700',
    color: theme.colors.white,
    marginTop: 2,
  },
  subtext: {
    marginTop: theme.spacing.xs,
    color: `${theme.colors.white}CC`,
    lineHeight: 18,
    fontSize: 12,
    maxWidth: '70%',
  },
  logoutBtn: {
    paddingVertical: 8,
    paddingHorizontal: 16,
    borderColor: `${theme.colors.white}66`,
  },
  logoutText: {
    color: theme.colors.white,
  },
  statsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
  },
  statCard: {
    width: '48%',
    marginBottom: theme.spacing.m,
  },
  revenueCard: {
    backgroundColor: theme.colors.secondary,
  },
  statLabel: {
    fontSize: 13,
    color: theme.colors.textSecondary,
    marginBottom: 6,
  },
  revenueLabel: {
    color: '#5B3A00',
  },
  statValue: {
    fontSize: 24,
    fontWeight: '700',
    color: theme.colors.primary,
  },
  revenueValue: {
    color: '#5B3A00',
  },
  sectionTitle: {
    fontSize: theme.typography.h3.fontSize,
    fontWeight: '700',
    color: theme.colors.text,
    marginBottom: theme.spacing.m,
  },
  actionsContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: theme.spacing.l,
  },
  actionButton: {
    flex: 1,
    marginHorizontal: 4,
  },
  activityCard: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  activityTextWrap: {
    flex: 1,
    paddingRight: theme.spacing.m,
  },
  activityText: {
    fontWeight: '700',
    color: theme.colors.text,
  },
  activityDate: {
    marginTop: 4,
    color: theme.colors.textSecondary,
    fontSize: 12,
  },
  activityAmount: {
    fontWeight: '700',
    color: theme.colors.success,
  },
  emptyText: {
    textAlign: 'center',
    color: theme.colors.textSecondary,
  },
});
