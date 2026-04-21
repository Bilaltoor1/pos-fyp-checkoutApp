// navigation/index.js
import React from "react";
import { NavigationContainer } from "@react-navigation/native";
import { createNativeStackNavigator } from "@react-navigation/native-stack";
import TabNavigator from "./TabNavigator";
import AuthNavigator from "./AuthNavigator";
import CheckoutScreen from "../screens/CheckoutScreen";
import OrderReceiptScreen from "../screens/OrderReceiptScreen";
import CartScreen from "../screens/tabs/CartScreen";
import ScannerScreen from "../screens/tabs/ScannerScreen";
import RecentProducts from "../screens/RecentProducts";
import OrdersScreen from "../screens/OrdersScreen";
import SettingsScreen from "../screens/SettingsScreen";
import { StatusBar } from "expo-status-bar";
import { useColorScheme } from "../hooks/useColorScheme";

const Stack = createNativeStackNavigator();

export default function Navigation() {
  const colorScheme = useColorScheme();

  return (
    <NavigationContainer>
      <StatusBar style={colorScheme === "dark" ? "light" : "dark"} />
      <Stack.Navigator screenOptions={{ headerShown: false }}>
        <Stack.Screen name="Main" component={TabNavigator} />
        <Stack.Screen name="Checkout" component={CheckoutScreen} />
        <Stack.Screen name="Cart" component={CartScreen} />
        <Stack.Screen name="Scanner" component={ScannerScreen} />
        <Stack.Screen name="OrderReceipt" component={OrderReceiptScreen} />
        <Stack.Screen name="Auth" component={AuthNavigator} />
        <Stack.Screen name="RecentProducts" component={RecentProducts} />
        <Stack.Screen name="Orders" component={OrdersScreen} />
        <Stack.Screen name="Settings" component={SettingsScreen} />
      </Stack.Navigator>
    </NavigationContainer>
  );
}
