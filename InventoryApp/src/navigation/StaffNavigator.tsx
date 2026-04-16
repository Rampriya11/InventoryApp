import React from 'react';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { LayoutDashboard, ShoppingCart, PackageMinus } from 'lucide-react-native';
import { StaffDashboard } from '../screens/staff/StaffDashboard';
import { SalesScreen } from '../screens/staff/SalesScreen';
import { CartScreen } from '../screens/staff/CartScreen';
import { theme } from '../theme';
import { PosProvider } from '../context/PosContext';
import { SCREENS } from './screens';
import { StockOutScreen } from '../screens/staff/StockOutScreen';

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
    <Stack.Screen name={SCREENS.STAFF.DASHBOARD} component={StaffDashboard} />
  </Stack.Navigator>
);

const SalesStack = () => (
  <PosProvider>
    <Stack.Navigator screenOptions={{ headerShown: false }}>
      <Stack.Screen name={SCREENS.STAFF.POS} component={SalesScreen} />
      <Stack.Screen name={SCREENS.STAFF.CART} component={CartScreen} />
    </Stack.Navigator>
  </PosProvider>
);

const StockOutStack = () => (
  <Stack.Navigator screenOptions={{ headerShown: false }}>
    <Stack.Screen name={SCREENS.STAFF.STOCK_OUT} component={StockOutScreen} />
  </Stack.Navigator>
);

export const StaffNavigator = () => {
  return (
    <Tab.Navigator screenOptions={sharedTabOptions}>
      <Tab.Screen
        name={SCREENS.STAFF.DASHBOARD_TAB}
        component={DashboardStack}
        options={{
          tabBarLabel: 'Dashboard',
          tabBarIcon: ({ color, size }) => <LayoutDashboard color={color} size={size} />,
        }}
      />
      <Tab.Screen
        name={SCREENS.STAFF.SALES_TAB}
        component={SalesStack}
        options={{
          tabBarLabel: 'Sales',
          tabBarIcon: ({ color, size }) => <ShoppingCart color={color} size={size} />,
        }}
      />
      <Tab.Screen
        name={SCREENS.STAFF.STOCK_OUT_TAB}
        component={StockOutStack}
        options={{
          tabBarLabel: 'Stock Out',
          tabBarIcon: ({ color, size }) => <PackageMinus color={color} size={size} />,
        }}
      />
    </Tab.Navigator>
  );
};
