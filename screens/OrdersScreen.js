import React, { useState, useEffect } from "react";
import {
  View,
  StyleSheet,
  TouchableOpacity,
  FlatList,
  StatusBar,
  ActivityIndicator,
} from "react-native";
import { useNavigation } from "@react-navigation/native";
import { ThemedText } from "../components/ThemedText";
import { ThemedView } from "../components/ThemedView";
import { Ionicons } from "@expo/vector-icons";
import { LinearGradient } from "expo-linear-gradient";
import { useAuth } from "../contexts/AuthContext";
import { api } from "../services/api/apiService";
import { formatDate } from "../utils/dateUtils";

export default function OrdersScreen() {
  const navigation = useNavigation();
  const { user } = useAuth();
  const [orders, setOrders] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    fetchOrders();
  }, []);

  const fetchOrders = async () => {
    setIsLoading(true);
    setError(null);
    try {
      if (!user || !user.id) {
        setIsLoading(false);
        return;
      }

      const response = await api.get(`/orders/customer/${user.id}`);
      
      if (response.success) {
        setOrders(response.data || []);
      } else {
        setError("Failed to load orders");
      }
    } catch (err) {
      console.error("Error fetching orders:", err);
      setError("An error occurred while loading your orders");
    } finally {
      setIsLoading(false);
    }
  };

  const renderItem = ({ item }) => (
    <TouchableOpacity 
      style={styles.orderCard}
      onPress={() => {}}
    >
      <View style={styles.orderHeader}>
        <ThemedText style={styles.orderNumber}>Order #{item.orderId || item._id.slice(-6)}</ThemedText>
        <View style={styles.statusBadge}>
          <ThemedText style={styles.statusText}>{item.status || item.orderStatus}</ThemedText>
        </View>
      </View>
      
      <View style={styles.orderDetails}>
        <View style={styles.detailRow}>
          <Ionicons name="calendar-outline" size={16} color="#7C3AED" />
          <ThemedText style={styles.detailText}>
            {formatDate(item.createdAt)}
          </ThemedText>
        </View>
        
        <View style={styles.detailRow}>
          <Ionicons name="card-outline" size={16} color="#7C3AED" />
          <ThemedText style={styles.detailText}>
            Paid with {item.paymentMethod || 'card'}
          </ThemedText>
        </View>

        {item.cashierId && (
          <View style={styles.detailRow}>
            <Ionicons name="person-outline" size={16} color="#7C3AED" />
            <ThemedText style={styles.detailText}>
              Cashier: {item.cashierId.name}
            </ThemedText>
          </View>
        )}
      </View>

      {/* Products list */}
      <View style={styles.productsContainer}>
        <ThemedText style={styles.productsTitle}>Products</ThemedText>
        {item.items && item.items.map((orderItem, index) => (
          <View key={index} style={styles.productItem}>
            <View style={styles.productInfo}>
              <ThemedText style={styles.productName} numberOfLines={1}>
                {orderItem.name}
              </ThemedText>
              <ThemedText style={styles.productQuantity}>
                {orderItem.quantity} × ₨{orderItem.price?.toFixed(2) || '0.00'}
              </ThemedText>
            </View>
            <ThemedText style={styles.productTotal}>
              ₨{orderItem.subtotal?.toFixed(2) || (orderItem.quantity * orderItem.price).toFixed(2) || '0.00'}
            </ThemedText>
          </View>
        ))}
      </View>
      
      <View style={styles.orderFooter}>
        <View>
          <View style={styles.footerRow}>
            <ThemedText style={styles.footerLabel}>Subtotal</ThemedText>
            <ThemedText style={styles.footerValue}>₨{item.subtotal?.toFixed(2) || '0.00'}</ThemedText>
          </View>
          
          <View style={styles.footerRow}>
            <ThemedText style={styles.footerLabel}>Tax</ThemedText>
            <ThemedText style={styles.footerValue}>₨{item.tax?.toFixed(2) || '0.00'}</ThemedText>
          </View>
          
          {item.discount > 0 && (
            <View style={styles.footerRow}>
              <ThemedText style={styles.footerLabel}>Discount</ThemedText>
              <ThemedText style={styles.discountValue}>-₨{item.discount?.toFixed(2) || '0.00'}</ThemedText>
            </View>
          )}
        </View>
        
        <View style={styles.totalRow}>
          <ThemedText style={styles.totalLabel}>Total</ThemedText>
          <ThemedText style={styles.totalAmount}>₨{item.totalPrice?.toFixed(2) || '0.00'}</ThemedText>
        </View>
      </View>
    </TouchableOpacity>
  );

  const renderContent = () => {
    if (isLoading) {
      return (
        <View style={styles.centerContainer}>
          <ActivityIndicator size="large" color="#7C3AED" />
          <ThemedText style={styles.loadingText}>Loading your orders...</ThemedText>
        </View>
      );
    }

    if (error) {
      return (
        <View style={styles.centerContainer}>
          <Ionicons name="alert-circle-outline" size={64} color="#7C3AED" />
          <ThemedText style={styles.errorText}>{error}</ThemedText>
          <TouchableOpacity style={styles.retryButton} onPress={fetchOrders}>
            <ThemedText style={styles.retryText}>Try Again</ThemedText>
          </TouchableOpacity>
        </View>
      );
    }

    if (orders.length === 0) {
      return (
        <View style={styles.emptyContainer}>
          <Ionicons name="receipt-outline" size={64} color="#7C3AED" />
          <ThemedText style={styles.emptyText}>
            You don't have any orders yet
          </ThemedText>
          <TouchableOpacity
            style={styles.shopButton}
            onPress={() => navigation.navigate("Scanner")}
          >
            <LinearGradient
              colors={["#4F46E5", "#7C3AED"]}
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 1 }}
              style={styles.gradientButton}
            >
              <ThemedText style={styles.buttonText}>Start Shopping</ThemedText>
            </LinearGradient>
          </TouchableOpacity>
        </View>
      );
    }

    return (
      <FlatList
        data={orders}
        renderItem={renderItem}
        keyExtractor={(item) => item._id}
        contentContainerStyle={styles.listContent}
        showsVerticalScrollIndicator={false}
        refreshing={isLoading}
        onRefresh={fetchOrders}
      />
    );
  };

  return (
    <ThemedView style={styles.container}>
      <StatusBar barStyle="dark-content" />
      <View style={styles.header}>
        <TouchableOpacity
          style={styles.backButton}
          onPress={() => navigation.goBack()}
        >
          <Ionicons name="chevron-back" size={24} color="#7C3AED" />
        </TouchableOpacity>
        <ThemedText type="title" style={styles.headerTitle}>
          Order History
        </ThemedText>
        <View style={styles.emptySpace} />
      </View>

      {renderContent()}
    </ThemedView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  header: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: 16,
    paddingTop: 60,
    paddingBottom: 20,
  },
  backButton: {
    padding: 8,
  },
  headerTitle: {
    fontSize: 20,
    fontWeight: "700",
  },
  emptySpace: {
    width: 40,
  },
  listContent: {
    padding: 16,
    paddingBottom: 40,
  },
  centerContainer: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    padding: 32,
  },
  loadingText: {
    marginTop: 16,
    fontSize: 16,
    color: "#6B7280",
  },
  errorText: {
    marginTop: 16,
    marginBottom: 24,
    fontSize: 16,
    textAlign: "center",
    color: "#EF4444",
  },
  retryButton: {
    backgroundColor: "rgba(124, 58, 237, 0.1)",
    paddingHorizontal: 24,
    paddingVertical: 12,
    borderRadius: 12,
  },
  retryText: {
    color: "#7C3AED",
    fontWeight: "600",
  },
  orderCard: {
    backgroundColor: "white",
    borderRadius: 20,
    marginBottom: 16,
    padding: 16,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.1,
    shadowRadius: 24,
    elevation: 4,
  },
  orderHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 12,
  },
  orderNumber: {
    fontSize: 16,
    fontWeight: "700",
  },
  statusBadge: {
    backgroundColor: "rgba(124, 58, 237, 0.1)",
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 12,
  },
  statusText: {
    color: "#7C3AED",
    fontSize: 12,
    fontWeight: "600",
  },
  orderDetails: {
    marginBottom: 16,
  },
  detailRow: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 8,
  },
  detailText: {
    marginLeft: 8,
    fontSize: 14,
    color: "#6B7280",
  },
  productsContainer: {
    marginBottom: 16,
    borderTopWidth: 1,
    borderTopColor: "#F3F4F6",
    paddingTop: 12,
  },
  productsTitle: {
    fontSize: 15,
    fontWeight: "600",
    marginBottom: 8,
  },
  productItem: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingVertical: 8,
    borderBottomWidth: 1,
    borderBottomColor: "#F3F4F6",
  },
  productInfo: {
    flex: 1,
    marginRight: 8,
  },
  productName: {
    fontSize: 14,
    fontWeight: "500",
  },
  productQuantity: {
    fontSize: 13,
    color: "#6B7280",
    marginTop: 2,
  },
  productTotal: {
    fontSize: 14,
    fontWeight: "600",
  },
  orderFooter: {
    borderTopWidth: 1,
    borderTopColor: "#F3F4F6",
    paddingTop: 12,
  },
  footerRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginBottom: 4,
  },
  footerLabel: {
    fontSize: 14,
    color: "#6B7280",
  },
  footerValue: {
    fontSize: 14,
    color: "#1F2937",
  },
  discountValue: {
    fontSize: 14,
    color: "#10B981",
  },
  totalRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginTop: 8,
    paddingTop: 8,
    borderTopWidth: 1,
    borderTopColor: "#F3F4F6",
  },
  totalLabel: {
    fontSize: 16,
    fontWeight: "600",
  },
  totalAmount: {
    fontSize: 18,
    fontWeight: "700",
    color: "#7C3AED",
  },
  emptyContainer: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    padding: 32,
  },
  emptyText: {
    marginTop: 16,
    marginBottom: 32,
    fontSize: 16,
    textAlign: "center",
    color: "#6B7280",
  },
  shopButton: {
    width: "60%",
  },
  gradientButton: {
    borderRadius: 16,
    paddingVertical: 14,
    alignItems: "center",
  },
  buttonText: {
    color: "white",
    fontSize: 16,
    fontWeight: "600",
  },
}); 