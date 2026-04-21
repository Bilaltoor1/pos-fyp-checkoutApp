// screens/tabs/CartScreen.js
import React from 'react';
import { View, StyleSheet, FlatList, TouchableOpacity, Text, Alert, StatusBar, SafeAreaView, Platform } from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { ThemedText } from '../../components/ThemedText';
import { ThemedView } from '../../components/ThemedView';
import { useCart } from '../../contexts/CartContext';
import { CartItem } from '../../components/cart/CartItem';
import { EmptyCart } from '../../components/cart/EmptyCart';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from "@expo/vector-icons";

export default function CartScreen() {
  const { items, getTotals, clearCart } = useCart();
  const navigation = useNavigation();
  const totals = getTotals();

  const handleCheckout = () => {
    if (items.length === 0) {
      Alert.alert('Empty Cart', 'Your cart is empty. Please add items before checking out.');
      return;
    }
    
    navigation.navigate('Checkout');
  };

  const handleClearCart = () => {
    if (items.length === 0) return;
    
    Alert.alert(
      'Clear Cart',
      'Are you sure you want to clear all items from your cart?',
      [
        { text: 'Cancel', style: 'cancel' },
        { text: 'Clear', style: 'destructive', onPress: () => clearCart() },
      ]
    );
  };

  // Generate unique key for cart items (considering variations)
  const getCartItemKey = (item) => {
    if (item.cartItemId) {
      return item.cartItemId;
    }
    // Fallback for legacy cart items
    return item.product.selectedVariation
      ? `${item.product._id}-${item.product.selectedVariation._id}`
      : item.product._id;
  };

  if (items.length === 0) {
    return <EmptyCart />;
  }

  return (
    <SafeAreaView style={styles.safeArea}>
      <ThemedView style={styles.container}>
        <StatusBar barStyle="dark-content" />
        <View style={styles.header}>
          <ThemedText type="title" style={styles.headerTitle}>Shopping Cart</ThemedText>
          <TouchableOpacity style={styles.clearButton} onPress={handleClearCart}>
            <Ionicons name="trash-outline" size={18} color="#E11D48" />
            <ThemedText style={styles.clearText}>Clear</ThemedText>
          </TouchableOpacity>
        </View>

        <FlatList
          data={items}
          keyExtractor={getCartItemKey}
          renderItem={({ item }) => <CartItem item={item} />}
          contentContainerStyle={styles.list}
          showsVerticalScrollIndicator={false}
        />

        <View style={styles.summary}>
          <View style={styles.summaryRow}>
            <ThemedText style={styles.summaryLabel}>Subtotal</ThemedText>
            <ThemedText style={styles.summaryValue}>₨{(totals.subtotal || 0).toFixed(2)}</ThemedText>
          </View>
          <View style={styles.summaryRow}>
            <ThemedText style={styles.summaryLabel}>Tax (17%)</ThemedText>
            <ThemedText style={styles.summaryValue}>₨{(totals.tax || 0).toFixed(2)}</ThemedText>
          </View>
          <View style={[styles.summaryRow, styles.totalRow]}>
            <ThemedText style={styles.totalText}>Total</ThemedText>
            <ThemedText style={styles.totalAmount}>₨{(totals.total || 0).toFixed(2)}</ThemedText>
          </View>

          <TouchableOpacity onPress={handleCheckout}>
            <LinearGradient
              colors={['#4F46E5', '#7C3AED']}
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 1 }}
              style={styles.checkoutButton}
            >
              <Text style={styles.checkoutButtonText}>Proceed to Checkout</Text>
            </LinearGradient>
          </TouchableOpacity>
        </View>
      </ThemedView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: '#FFFFFF',
  },
  container: {
    flex: 1,
    padding: 16,
  },
  header: {
    marginTop: Platform.OS === 'ios' ? 10 : 40,
    marginBottom: 20,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  headerTitle: {
    fontSize: 28,
    fontWeight: '700',
  },
  clearButton: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(225, 29, 72, 0.1)',
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 20,
  },
  clearText: {
    color: '#E11D48', // danger-600
    fontWeight: '600',
    marginLeft: 4,
  },
  list: {
    flexGrow: 1,
  },
  summary: {
    backgroundColor: 'white',
    borderRadius: 24,
    padding: 20,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.1,
    shadowRadius: 24,
    elevation: 4,
    marginTop: 10,
    marginBottom: Platform.OS === 'ios' ? 20 : 70,
  },
  summaryRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 12,
  },
  summaryLabel: {
    fontSize: 15,
    opacity: 0.7,
  },
  summaryValue: {
    fontSize: 15,
    fontWeight: '500',
  },
  totalRow: {
    borderTopWidth: 1,
    borderTopColor: '#E5E7EB', // gray-200
    paddingTop: 12,
    marginBottom: 40,
    marginTop: 4,
  },
  totalText: {
    fontWeight: '700',
    fontSize: 18,
  },
  totalAmount: {
    fontWeight: '700',
    fontSize: 20,
    color: '#7C3AED', // primary-600
  },
  checkoutButton: {
    borderRadius: 16,
    paddingVertical: 16,
    marginBottom: 30,
    alignItems: 'center',
  },
  checkoutButtonText: {
    color: 'white',
    fontSize: 16,
    fontWeight: '700',
  },
});