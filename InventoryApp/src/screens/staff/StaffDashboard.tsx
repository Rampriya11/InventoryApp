import React, { useEffect, useMemo, useState } from 'react';
import { ScrollView, StyleSheet, Text, View } from 'react-native';
import { useIsFocused } from '@react-navigation/native';
import { Button, Card, ScreenWrapper, SkeletonBlock } from '../../components/common';
import { useAuth } from '../../context/AuthContext';
import { salesService } from '../../services/salesService';
import { theme } from '../../theme';
import { SCREENS } from '../../navigation/screens';
import { navigateSafely } from '../../utils/navigation';

export const StaffDashboard = ({ navigation }: any) => {
  const { user, logout } = useAuth();
  const isFocused = useIsFocused();
  const [sales, setSales] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const loadSales = async () => {
      try {
        setLoading(true);
        const data = await salesService.getSales(10);
        setSales(data);
      } catch (error) {
        console.log('Staff dashboard error:', error);
      } finally {
        setLoading(false);
      }
    };

    if (isFocused) {
      loadSales();
    }
  }, [isFocused]);

  const today = new Date().toDateString();
  const todaySales = useMemo(() => sales.filter((sale) => new Date(sale.createdAt).toDateString() === today), [sales, today]);
  const todayRevenue = useMemo(() => todaySales.reduce((sum, sale) => sum + sale.total, 0), [todaySales]);

  return (
    <ScreenWrapper>
      <View style={styles.header}>
        <View>
          <Text style={styles.greeting}>Hello</Text>
          <Text style={styles.username}>{user?.name}</Text>
        </View>
        <Button title="Logout" onPress={logout} variant="outline" style={styles.logoutBtn} />
      </View>

      <ScrollView showsVerticalScrollIndicator={false}>
        <View style={styles.statsRow}>
          {loading ? (
            <>
              <Card style={styles.statCard}><SkeletonBlock height={72} /></Card>
              <Card style={styles.statCard}><SkeletonBlock height={72} /></Card>
            </>
          ) : (
            <>
              <Card style={styles.statCard}>
                <Text style={styles.statLabel}>Today Sales</Text>
                <Text style={styles.statValue}>{todaySales.length}</Text>
              </Card>
              <Card style={styles.statCard}>
                <Text style={styles.statLabel}>Today Revenue</Text>
                <Text style={styles.statValue}>Rs {Math.round(todayRevenue).toLocaleString()}</Text>
              </Card>
            </>
          )}
        </View>

        <View style={styles.actionsRow}>
          <Button
            title="New Sale"
            onPress={() => navigateSafely(navigation, SCREENS.STAFF.SALES_TAB, SCREENS.STAFF.POS)}
            style={styles.actionButton}
          />
          <Button
            title="Stock Out"
            onPress={() => navigateSafely(navigation, SCREENS.STAFF.STOCK_OUT_TAB, SCREENS.STAFF.STOCK_OUT)}
            variant="secondary"
            style={styles.actionButton}
          />
        </View>

        <Text style={styles.sectionTitle}>Recent Activity</Text>
        {todaySales.length === 0 ? (
          <Card>
            <Text style={styles.emptyText}>No sales yet today.</Text>
          </Card>
        ) : (
          todaySales.slice(0, 5).map((sale) => (
            <Card key={sale.id} style={styles.activityCard}>
              <View>
                <Text style={styles.activityTitle}>{sale.saleNumber || sale.id}</Text>
                <Text style={styles.activityMeta}>{new Date(sale.createdAt).toLocaleTimeString()}</Text>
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
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: theme.spacing.l,
  },
  greeting: {
    fontSize: 14,
    color: theme.colors.textSecondary,
  },
  username: {
    fontSize: theme.typography.h2.fontSize,
    fontWeight: '700',
    color: theme.colors.primary,
  },
  logoutBtn: {
    paddingVertical: 6,
  },
  statsRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: theme.spacing.l,
  },
  statCard: {
    width: '48%',
  },
  statLabel: {
    color: theme.colors.textSecondary,
    fontSize: 13,
    marginBottom: 6,
  },
  statValue: {
    fontSize: 24,
    fontWeight: '700',
    color: theme.colors.primary,
  },
  actionsRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: theme.spacing.l,
  },
  actionButton: {
    flex: 1,
    marginHorizontal: 4,
  },
  sectionTitle: {
    fontSize: theme.typography.h3.fontSize,
    fontWeight: '700',
    color: theme.colors.text,
    marginBottom: theme.spacing.m,
  },
  activityCard: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  activityTitle: {
    fontWeight: '700',
    color: theme.colors.text,
  },
  activityMeta: {
    marginTop: 4,
    color: theme.colors.textSecondary,
    fontSize: 12,
  },
  activityAmount: {
    color: theme.colors.success,
    fontWeight: '700',
  },
  emptyText: {
    color: theme.colors.textSecondary,
    textAlign: 'center',
  },
});
