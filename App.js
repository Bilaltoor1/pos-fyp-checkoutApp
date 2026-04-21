// App.js
import React from "react";
import { AuthProvider } from "./contexts/AuthContext";
import { CartProvider } from "./contexts/CartContext";
import { ProductProvider } from "./contexts/ProductContext";
import { SafeAreaProvider } from "react-native-safe-area-context";
import Navigation from "./navigation"; // Import your navigation/index.js

export default function App() {
  return (
    <SafeAreaProvider>
      <AuthProvider>
        <CartProvider>
          <ProductProvider>
            <Navigation /> 
          </ProductProvider>
        </CartProvider>
      </AuthProvider>
    </SafeAreaProvider>
  );
}