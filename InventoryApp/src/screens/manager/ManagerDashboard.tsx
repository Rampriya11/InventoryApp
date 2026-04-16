import React, { useEffect, useMemo, useState } from 'react';
import { ScrollView, StyleSheet, Text, View } from 'react-native';
import { useIsFocused } from '@react-navigation/native';
import { Button, Card, ScreenWrapper } from '../../components/common';
import { useAuth } from '../../context/AuthContext';
import { productService } from '../../services/productService';
import { salesService } from '../../services/salesService';
import { stockService } from '../../services/stockService';
import { theme } from '../../theme';
import { SCREENS } from '../../navigation/screens';
import { navigateSafely } from '../../utils/navigation';

export const ManagerDashboard = ({ navigation }: any) => {
  const { user, logout } = useAuth();
  const isFocused = useIsFocused();

  const [products, setProducts] = useState<any[]>([]);
  const [sales, setSales] = useState<any[]>([]);
  const [staffAlerts, setStaffAlerts] = useState<any[]>([]);
  const [pendingOrders, setPendingOrders] = useState(0);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const loadDashboard = async () => {
      try {
        setLoading(true);

        const [productList, saleList, lowStockResponse, movementList] =
          await Promise.all([
            productService.getProducts(),
            salesService.getSales(10),
            stockService.getLowStockAlerts(),
            stockService.getStockMovements(20),
          ]);

        setProducts(productList);
        setSales(saleList);
        setPendingOrders(lowStockResponse.data.length);

        setStaffAlerts(
          movementList.filter(
            (movement) =>
              movement.userRole === 'staff' &&
              movement.type === 'out'
          )
        );
      } catch (error) {
        console.log('Manager dashboard error:', error);
      } finally {
        setLoading(false);
      }
    };

    if (isFocused) loadDashboard();
  }, [isFocused]);

  const lowStockCount = useMemo(
    () =>
      products.filter(
        (product) => product.stock <= product.minStockLevel
      ).length,
    [products]
  );

  const lowStockColor =
    lowStockCount === 0 ? theme.colors.success : theme.colors.error;

  return (
    <ScreenWrapper>
      <View style={styles.header}>
        <View>
          <Text style={styles.greeting}>Manager Portal</Text>
          <Text style={styles.username}>{user?.name}</Text>
        </View>
        <Button
          title="Logout"
          onPress={logout}
          variant="outline"
          style={styles.logoutBtn}
        />
      </View>

      <ScrollView showsVerticalScrollIndicator={false}>
        {!loading && (
          <View style={styles.statsGrid}>
            <Card style={styles.statCard}>
              <Text style={styles.statLabel}>Total Products</Text>
              <Text style={styles.statValue}>{products.length}</Text>
            </Card>

            <Card style={styles.statCard}>
              <Text style={styles.statLabel}>Low Stock</Text>
              <Text style={[styles.statValue, { color: lowStockColor }]}>
                {lowStockCount}
              </Text>
            </Card>

            <Card style={styles.statCard}>
              <Text style={styles.statLabel}>Pending Orders</Text>
              <Text style={styles.statValue}>{pendingOrders}</Text>
            </Card>

            <Card style={styles.statCard}>
              <Text style={styles.statLabel}>Staff Alerts</Text>
              <Text style={styles.statValue}>{staffAlerts.length}</Text>
            </Card>
          </View>
        )}

        <Text style={styles.sectionTitle}>Actions</Text>

        <View style={styles.actionsRow}>
          <Button
            title="Update Stock Levels"
            onPress={() =>
              navigateSafely(
                navigation,
                SCREENS.MANAGER.PRODUCTS_TAB,
                SCREENS.MANAGER.UPDATE_STOCK
              )
            }
            style={styles.actionButton}
          />
          <Button
            title="Create Purchase Order"
            onPress={() =>
              navigateSafely(
                navigation,
                SCREENS.MANAGER.ORDERS_TAB,
                SCREENS.MANAGER.CREATE_ORDER
              )
            }
            variant="secondary"
            style={styles.actionButton}
          />
        </View>

        <Text style={styles.sectionTitle}>Staff Stock Notifications</Text>

        {staffAlerts.length === 0 ? (
          <Card>
            <Text style={styles.emptyText}>
              No staff stock-out notifications yet.
            </Text>
          </Card>
        ) : (
          staffAlerts.slice(0, 5).map((movement) => (
            <Card key={movement.id} style={styles.notificationCard}>
              <View style={styles.notificationTextWrap}>
                <Text style={styles.notificationTitle}>
                  {movement.userName} recorded stock out for {movement.productName}
                </Text>
                <Text style={styles.notificationMeta}>
                  {movement.quantity} unit(s) • {new Date(movement.createdAt).toLocaleString()}
                </Text>
                <Text style={styles.notificationNote}>{movement.notes}</Text>
              </View>
            </Card>
          ))
        )}

        <Text style={styles.sectionTitle}>Recent Activity</Text>

        {sales.length === 0 ? (
          <Card>
            <Text style={styles.emptyText}>No sales activity yet.</Text>
          </Card>
        ) : (
          sales.slice(0, 5).map((sale) => (
            <Card key={sale.id} style={styles.activityCard}>
              <View>
                <Text style={styles.activityTitle}>
                  {sale.saleNumber || sale.id}
                </Text>
                <Text style={styles.activityMeta}>
                  {new Date(sale.createdAt).toLocaleDateString()} • {sale.staffName}
                </Text>
              </View>
              <Text style={styles.activityAmount}>
                Rs {sale.total.toLocaleString()}
              </Text>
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
  statsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
  },
  statCard: {
    width: '48%',
    marginBottom: theme.spacing.m,
  },
  statLabel: {
    fontSize: 13,
    color: theme.colors.textSecondary,
    marginBottom: 6,
  },
  statValue: {
    fontSize: 26,
    fontWeight: '700',
    color: theme.colors.primary,
  },
  sectionTitle: {
    fontSize: theme.typography.h3.fontSize,
    fontWeight: '700',
    color: theme.colors.text,
    marginBottom: theme.spacing.m,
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
  activityCard: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  notificationCard: {
    flexDirection: 'row',
  },
  notificationTextWrap: {
    flex: 1,
  },
  notificationTitle: {
    fontWeight: '700',
    color: theme.colors.text,
  },
  notificationMeta: {
    marginTop: 4,
    fontSize: 12,
    color: theme.colors.textSecondary,
  },
  notificationNote: {
    marginTop: 4,
    color: theme.colors.primary,
    fontSize: 12,
  },
  activityTitle: {
    fontWeight: '700',
    color: theme.colors.text,
  },
  activityMeta: {
    marginTop: 4,
    fontSize: 12,
    color: theme.colors.textSecondary,
  },
  activityAmount: {
    fontWeight: '700',
    color: theme.colors.success,
  },
  emptyText: {
    color: theme.colors.textSecondary,
    textAlign: 'center',
  },
});