// screens/CheckoutScreen.js
import React, { useState, useEffect } from "react";
import {
  View,
  StyleSheet,
  ScrollView,
  TextInput,
  TouchableOpacity,
  Text,
  Alert,
  ActivityIndicator,
  StatusBar,
  Dimensions,
} from "react-native";
import { useNavigation } from "@react-navigation/native";
import { ThemedText } from "../components/ThemedText";
import { ThemedView } from "../components/ThemedView";
import { useCart } from "../contexts/CartContext";
import { useAuth } from "../contexts/AuthContext";
import { PAYMENT_METHODS } from "../constants/ApiConstants";
import { api } from "../services/api/apiService";
import { LinearGradient } from "expo-linear-gradient";
import { Ionicons } from "@expo/vector-icons";

const { width } = Dimensions.get("window");

export default function CheckoutScreen() {
  const { items, getTotals, clearCart } = useCart();
  const { user, isGuest } = useAuth();
  const navigation = useNavigation();
  const totals = getTotals();

  const [selectedPayment, setSelectedPayment] = useState(PAYMENT_METHODS.CASH);
  const [notes, setNotes] = useState("");
  const [loading, setLoading] = useState(false);

  const handlePlaceOrder = async () => {
    if (items.length === 0) {
      Alert.alert(
        "Empty Cart",
        "Your cart is empty. Please add items before checking out."
      );
      return;
    }

    setLoading(true);

    try {
      // Prepare order data with correct structure
      const orderData = {
        items: items.map((item) => {
          const orderItem = {
            productId: item.product._id,
            quantity: item.quantity,
          };

          // If the product has a selected variation, include variationId at root level
          if (item.product.selectedVariation) {
            orderItem.variationId = item.product.selectedVariation._id;
            orderItem.price = item.product.selectedVariation.price;
          } else {
            // For products without variations, include the price
            orderItem.price = item.price || item.product.price;
          }

          return orderItem;
        }),
        paymentMethod: selectedPayment,
        notes: notes,
        // If user is logged in, use their ID, otherwise use a session ID
        customerId: !isGuest && user ? user._id : null,
        sessionId: isGuest ? `guest_${Date.now()}` : null,
      };


      // Call the API to create the order
      const response = await api.post("/orders", orderData);

      if (response.success) {
        // Clear the cart
        clearCart();

        // Navigate to receipt screen
        navigation.navigate("OrderReceipt", {
          orderData: {
            ...response.data,
            paymentMethod: selectedPayment,
            notes: notes,
            createdAt: new Date().toISOString(),
          },
          items: items,
          totals: totals,
        });
      } else {
        // Handle API error response
        Alert.alert(
          "Order Failed",
          response.error ||
            response.data?.error?.message ||
            "Failed to place order. Please try again."
        );
      }
    } catch (error) {
      console.error("Error placing order:", error);
      console.error("Error details:", error.response?.data || error);

      // Handle specific errors
      if (error.status === 400) {
        const errorMessage =
          error.data?.error?.message ||
          error.message ||
          "One or more products may be out of stock.";
        Alert.alert("Error", errorMessage);
      } else {
        // General error
        Alert.alert(
          "Error",
          "Failed to place order. Please check your connection and try again."
        );
      }
    } finally {
      setLoading(false);
    }
  };

  const PaymentOption = ({ method, title, icon }) => (
    <TouchableOpacity
      style={[
        styles.paymentOption,
        selectedPayment === method && styles.selectedPayment,
      ]}
      onPress={() => setSelectedPayment(method)}
    >
      {selectedPayment === method && (
        <View style={styles.selectedIcon}>
          <Ionicons name="checkmark" size={14} color="white" />
        </View>
      )}
      <Text
        style={[
          styles.paymentText,
          selectedPayment === method && styles.selectedPaymentText,
        ]}
      >
        {title}
      </Text>
    </TouchableOpacity>
  );

  return (
    <ThemedView style={styles.container}>
      <StatusBar barStyle="dark-content" />
      <View style={styles.header}>
        <TouchableOpacity
          style={styles.backButton}
          onPress={() => navigation.goBack()}
        >
          <Ionicons name="chevron-back" size={24} color="#7C3AED" />
          <Text style={styles.backButtonText}>Back</Text>
        </TouchableOpacity>
        <ThemedText type="title" style={styles.headerTitle}>
          Checkout
        </ThemedText>
      </View>

      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.scrollContent}
      >
        <View style={styles.section}>
          <ThemedText type="subtitle" style={styles.sectionTitle}>
            Payment Method
          </ThemedText>
          <View style={styles.paymentOptions}>
            <PaymentOption method={PAYMENT_METHODS.CASH} title="Cash" />
            <PaymentOption method={PAYMENT_METHODS.CARD} title="Card" />
            <PaymentOption
              method={PAYMENT_METHODS.MOBILE_WALLET}
              title="Wallet"
            />
          </View>
        </View>

        <View style={styles.section}>
          <ThemedText type="subtitle" style={styles.sectionTitle}>
            Order Notes (Optional)
          </ThemedText>
          <TextInput
            style={[styles.input, styles.notesInput]}
            placeholder="Add any special instructions..."
            value={notes}
            onChangeText={setNotes}
            multiline
          />
        </View>

        <View style={styles.summary}>
          <ThemedText type="subtitle" style={styles.sectionTitle}>
            Order Summary
          </ThemedText>
          <View style={styles.summaryRow}>
            <ThemedText style={styles.summaryLabel}>
              Items ({items.length})
            </ThemedText>
            <ThemedText style={styles.summaryValue}>
              ₨{(totals.subtotal || 0).toFixed(2)}
            </ThemedText>
          </View>
          <View style={styles.summaryRow}>
            <ThemedText style={styles.summaryLabel}>Tax (17%)</ThemedText>
            <ThemedText style={styles.summaryValue}>
              ₨{(totals.tax || 0).toFixed(2)}
            </ThemedText>
          </View>
          <View style={[styles.summaryRow, styles.totalRow]}>
            <ThemedText style={styles.totalText}>Total</ThemedText>
            <ThemedText style={styles.totalAmount}>
              ₨{(totals.total || 0).toFixed(2)}
            </ThemedText>
          </View>
        </View>

        {/* Order items list */}
        <View style={styles.section}>
          <ThemedText type="subtitle" style={styles.sectionTitle}>
            Items in Cart
          </ThemedText>
          {items.map((item, index) => {
            console.log("Cart item:", {
              productId: item.product._id,
              productName: item.product.name,
              selectedVariation: item.product.selectedVariation,
              quantity: item.quantity,
              price: item.price,
            });

            return (
              <View
                key={item.cartItemId || item.product._id}
                style={styles.cartItem}
              >
                <View style={styles.itemDetails}>
                  <ThemedText style={styles.itemName}>
                    {item.product.name}
                    {item.product.selectedVariation && (
                      <ThemedText style={styles.variationName}>
                        {" "}
                        ({item.product.selectedVariation.name})
                      </ThemedText>
                    )}
                  </ThemedText>
                  <ThemedText style={styles.itemQuantity}>
                    Qty: {item.quantity} × ₨{(item.price || 0).toFixed(2)}
                  </ThemedText>
                </View>
                <ThemedText style={styles.itemPrice}>
                  ₨{(item.subtotal || 0).toFixed(2)}
                </ThemedText>
              </View>
            );
          })}
        </View>
      </ScrollView>

      <View style={styles.footer}>
        <TouchableOpacity onPress={handlePlaceOrder} disabled={loading}>
          <LinearGradient
            colors={loading ? ["#A5B4FC", "#C4B5FD"] : ["#4F46E5", "#7C3AED"]}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 1 }}
            style={styles.placeOrderButton}
          >
            {loading ? (
              <ActivityIndicator color="white" size="small" />
            ) : (
              <Text style={styles.placeOrderText}>Place Order</Text>
            )}
          </LinearGradient>
        </TouchableOpacity>
      </View>
    </ThemedView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  scrollContent: {
    paddingHorizontal: 20,
    paddingBottom: 40,
  },
  header: {
    marginTop: 60,
    marginBottom: 24,
    paddingHorizontal: 20,
  },
  headerTitle: {
    fontSize: 28,
    fontWeight: "700",
    marginTop: 8,
  },
  backButton: {
    flexDirection: "row",
    alignItems: "center",
  },
  backButtonText: {
    fontSize: 16,
    color: "#7C3AED",
    fontWeight: "600",
  },
  section: {
    marginBottom: 24,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: "700",
    marginBottom: 16,
  },
  input: {
    backgroundColor: "white",
    borderRadius: 16,
    borderWidth: 1,
    borderColor: "#E5E7EB",
    padding: 16,
    fontSize: 16,
  },
  notesInput: {
    height: 120,
    textAlignVertical: "top",
  },
  paymentOptions: {
    flexDirection: "row",
    flexWrap: "wrap",
    justifyContent: "space-between",
  },
  paymentOption: {
    paddingVertical: 16,
    paddingHorizontal: 10,
    borderRadius: 16,
    borderWidth: 2,
    borderColor: "#E5E7EB",
    marginBottom: 16,
    width: "31%",
    alignItems: "center",
    justifyContent: "center",
    minHeight: 70,
    position: "relative",
  },
  selectedPayment: {
    borderColor: "#7C3AED",
    backgroundColor: "rgba(124, 58, 237, 0.05)",
  },
  selectedIcon: {
    position: "absolute",
    top: -8,
    right: -8,
    backgroundColor: "#7C3AED",
    borderRadius: 12,
    width: 24,
    height: 24,
    justifyContent: "center",
    alignItems: "center",
  },
  paymentText: {
    fontWeight: "600",
    fontSize: 15,
    color: "#6B7280",
  },
  selectedPaymentText: {
    color: "#7C3AED",
    fontWeight: "700",
  },
  summary: {
    backgroundColor: "white",
    borderRadius: 24,
    padding: 24,
    marginBottom: 24,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.1,
    shadowRadius: 24,
    elevation: 4,
  },
  summaryRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginBottom: 12,
  },
  summaryLabel: {
    fontSize: 15,
    opacity: 0.7,
  },
  summaryValue: {
    fontSize: 15,
    fontWeight: "500",
  },
  totalRow: {
    borderTopWidth: 1,
    borderTopColor: "#E5E7EB",
    paddingTop: 12,
    marginTop: 8,
  },
  totalText: {
    fontWeight: "700",
    fontSize: 18,
  },
  totalAmount: {
    fontWeight: "700",
    fontSize: 20,
    color: "#7C3AED",
  },
  cartItem: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    backgroundColor: "white",
    padding: 16,
    borderRadius: 16,
    marginBottom: 12,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 8,
    elevation: 2,
  },
  itemDetails: {
    flex: 1,
  },
  itemName: {
    fontWeight: "600",
    fontSize: 16,
    marginBottom: 4,
  },
  itemQuantity: {
    color: "#6B7280",
    fontSize: 14,
  },
  itemPrice: {
    fontWeight: "700",
    fontSize: 16,
    color: "#7C3AED",
  },
  variationName: {
    color: "#6B7280",
    fontSize: 14,
  },
  footer: {
    padding: 20,
    paddingBottom: 40,
    borderTopWidth: 1,
    borderTopColor: "#F3F4F6",
  },
  placeOrderButton: {
    borderRadius: 16,
    paddingVertical: 16,
    alignItems: "center",
  },
  placeOrderText: {
    color: "white",
    fontSize: 16,
    fontWeight: "700",
  },
});
