import React from 'react';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { ClipboardList, LayoutDashboard, Package, Truck } from 'lucide-react-native';
import { theme } from '../theme';
import { ManagerDashboard } from '../screens/manager/ManagerDashboard';
import { StockUpdateScreen } from '../screens/manager/StockUpdateScreen';
import { SupplierListScreen } from '../screens/manager/SupplierListScreen';
import { PurchaseOrdersScreen } from '../screens/manager/PurchaseOrdersScreen';
import { AddEditSupplierScreen } from '../screens/admin/AddEditSupplierScreen';
import { SCREENS } from './screens';

const Tab = createBottomTabNavigator();
const Stack = createNativeStackNavigator();

const sharedTabOptions = {
  headerShown: false,
  tabBarActiveTintColor: theme.colors.secondary,
  tabBarInactiveTintColor: theme.colors.textSecondary,
  tabBarStyle: {
    paddingBottom: 6,
    height: 62,
    backgroundColor: theme.colors.primary,
  },
};

const DashboardStack = () => (
  <Stack.Navigator screenOptions={{ headerShown: false }}>
    <Stack.Screen name={SCREENS.MANAGER.DASHBOARD} component={ManagerDashboard} />
  </Stack.Navigator>
);

const ProductStack = () => (
  <Stack.Navigator screenOptions={{ headerShown: false }}>
    <Stack.Screen name={SCREENS.MANAGER.UPDATE_STOCK} component={StockUpdateScreen} />
  </Stack.Navigator>
);

const SupplierStack = () => (
  <Stack.Navigator screenOptions={{ headerShown: false }}>
    <Stack.Screen name={SCREENS.MANAGER.SUPPLIERS} component={SupplierListScreen} />
    <Stack.Screen name={SCREENS.MANAGER.SUPPLIER_DETAIL} component={AddEditSupplierScreen} />
  </Stack.Navigator>
);

const OrdersStack = () => (
  <Stack.Navigator screenOptions={{ headerShown: false }}>
    <Stack.Screen name={SCREENS.MANAGER.CREATE_ORDER} component={PurchaseOrdersScreen} />
  </Stack.Navigator>
);

export const ManagerNavigator = () => {
  return (
    <Tab.Navigator screenOptions={sharedTabOptions}>
      <Tab.Screen
        name={SCREENS.MANAGER.DASHBOARD_TAB}
        component={DashboardStack}
        options={{
          tabBarLabel: 'Dashboard',
          tabBarIcon: ({ color, size }) => <LayoutDashboard color={color} size={size} />,
        }}
      />
      <Tab.Screen
        name={SCREENS.MANAGER.PRODUCTS_TAB}
        component={ProductStack}
        options={{
          tabBarLabel: 'Products',
          tabBarIcon: ({ color, size }) => <Package color={color} size={size} />,
        }}
      />
      <Tab.Screen
        name={SCREENS.MANAGER.SUPPLIERS_TAB}
        component={SupplierStack}
        options={{
          tabBarLabel: 'Suppliers',
          tabBarIcon: ({ color, size }) => <Truck color={color} size={size} />,
        }}
      />
      <Tab.Screen
        name={SCREENS.MANAGER.ORDERS_TAB}
        component={OrdersStack}
        options={{
          tabBarLabel: 'Orders',
          tabBarIcon: ({ color, size }) => <ClipboardList color={color} size={size} />,
        }}
      />
    </Tab.Navigator>
  );
};
