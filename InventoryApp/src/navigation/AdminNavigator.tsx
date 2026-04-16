import React from 'react';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { AdminDashboard } from '../screens/admin/AdminDashboard';
import { ProductListScreen } from '../screens/admin/ProductListScreen';
import { AddEditProductScreen } from '../screens/admin/AddEditProductScreen';
import { ProductDetailScreen } from '../screens/admin/ProductDetailScreen';
import { ManagementScreen } from '../screens/admin/ManagementScreen';
import { ReportsScreen } from '../screens/admin/ReportsScreen';
import { AnalyticsDashboard } from '../screens/admin/AnalyticsDashboard';
import { SettingsScreen } from '../screens/admin/SettingsScreen';
import { AdminProfileScreen } from '../screens/admin/AdminProfileScreen';
import { BarChart3, Cog, LayoutDashboard, Package, UserCircle } from 'lucide-react-native';
import { theme } from '../theme';

const Tab = createBottomTabNavigator();
const Stack = createNativeStackNavigator();

 
 
// Product Stack Nested Navigator
const ProductStack = () => {
    return (
        <Stack.Navigator screenOptions={{ headerShown: false }}>
            <Stack.Screen name="ProductList" component={ProductListScreen} />
            <Stack.Screen name="AddProduct" component={AddEditProductScreen} />
            <Stack.Screen name="ProductDetail" component={ProductDetailScreen} />
        </Stack.Navigator>
    )
}

const AdminTabNavigator = () => {
    return (
        <Tab.Navigator
            screenOptions={{
                headerShown: false,
                tabBarActiveTintColor: theme.colors.secondary,
                tabBarInactiveTintColor: theme.colors.textSecondary,
                tabBarStyle: {
                    paddingBottom: 5,
                    height: 60,
                    backgroundColor: theme.colors.primary,
                },
            }}
        >
            <Tab.Screen 
              name="Dashboard" 
              component={AdminDashboard} 
              options={{
                tabBarLabel: 'Dashboard',
                tabBarIcon: ({ color, size }) => <LayoutDashboard color={color} size={size} />
              }} 
            />
            <Tab.Screen 
              name="Products" 
              component={ProductStack}
              listeners={({ navigation }) => ({
                tabPress: () => {
                  navigation.navigate('Products', { screen: 'ProductList' });
                },
              })}
              options={{
                tabBarLabel: 'Products',
                tabBarIcon: ({ color, size }) => <Package color={color} size={size} />
              }} 
            />
            <Tab.Screen 
              name="Management" 
              component={ManagementScreen}
              options={{
                tabBarLabel: 'Management',
                tabBarIcon: ({ color, size }) => <Cog color={color} size={size} />
              }} 
            />
            <Tab.Screen 
              name="Reports" 
              component={ReportsScreen}
              options={{
                tabBarLabel: 'Reports',
                tabBarIcon: ({ color, size }) => <BarChart3 color={color} size={size} />
              }} 
            />
            <Tab.Screen 
              name="Profile" 
              component={AdminProfileScreen}
              options={{
                tabBarLabel: 'Profile',
                tabBarIcon: ({ color, size }) => <UserCircle color={color} size={size} />
              }} 
            />
        </Tab.Navigator>
    );
};

export const AdminNavigator = () => {
    return (
        <Stack.Navigator screenOptions={{ headerShown: false }}>
            <Stack.Screen name="AdminTabs" component={AdminTabNavigator} />
            <Stack.Screen name="AnalyticsDashboard" component={AnalyticsDashboard} />
            <Stack.Screen name="SystemSettings" component={SettingsScreen} />
        </Stack.Navigator>
    );
};

