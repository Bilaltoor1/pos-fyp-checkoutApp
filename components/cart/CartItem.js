// components/cart/CartItem.js
import React from "react";
import { View, StyleSheet, TouchableOpacity, Text } from "react-native";
import { useCart } from "../../contexts/CartContext";
import { ThemedText } from "../ThemedText";
import { Ionicons } from "@expo/vector-icons";

export function CartItem({ item }) {
  const { updateItemQuantity, removeItem } = useCart();
  const { product, quantity, subtotal } = item;

  // Get the appropriate stock quantity
  const getStockQuantity = () => {
    if (product.selectedVariation) {
      return product.selectedVariation.stockQuantity;
    }
    return product.stockQuantity;
  };

  const stockQuantity = getStockQuantity();

  const handleIncrement = () => {
    if (quantity < stockQuantity) {
      const variationId = product.selectedVariation?._id || null;
      updateItemQuantity(product._id, variationId, quantity + 1);
    }
  };

  const handleDecrement = () => {
    const variationId = product.selectedVariation?._id || null;
    if (quantity > 1) {
      updateItemQuantity(product._id, variationId, quantity - 1);
    } else {
      removeItem(product._id, variationId);
    }
  };

  const handleRemove = () => {
    const variationId = product.selectedVariation?._id || null;
    removeItem(product._id, variationId);
  };

  // Get display name with variation
  const getDisplayName = () => {
    if (product.selectedVariation) {
      return `${product.name} - ${product.selectedVariation.name}`;
    }
    return product.name;
  };

  // // Get the correct price
  // const getPrice = () => {
  //   if (product.selectedVariation) {
  //     return product.selectedVariation.price;
  //   }
  //   return product.price || 0;
  // };

  return (
    <View style={styles.container}>
      <View style={styles.detailsContainer}>
        <ThemedText style={styles.name} numberOfLines={2}>
          {getDisplayName()}
        </ThemedText>
        {/* <ThemedText style={styles.price}>
          ₨ {getPrice().toFixed(2)} per {product.unit || 'piece'}
        </ThemedText> */}

        <View style={styles.quantityContainer}>
          <TouchableOpacity
            style={styles.quantityButton}
            onPress={handleDecrement}
          >
            <Ionicons name="remove" size={16} color="#0284c7" />
          </TouchableOpacity>

          <ThemedText style={styles.quantityText}>{quantity}</ThemedText>

          <TouchableOpacity
            style={styles.quantityButton}
            onPress={handleIncrement}
            disabled={quantity >= stockQuantity}
          >
            <Ionicons
              name="add"
              size={16}
              color={quantity >= stockQuantity ? "#9CA3AF" : "#0284c7"}
            />
          </TouchableOpacity>
        </View>
      </View>

      <View style={styles.subtotalContainer}>
        <ThemedText style={styles.subtotal}>
          ₨ {(subtotal || 0).toFixed(2)}
        </ThemedText>
        <TouchableOpacity onPress={handleRemove} style={styles.removeButton}>
          <Ionicons name="trash-outline" size={16} color="#DC2626" />
          <ThemedText style={styles.removeText}>Remove</ThemedText>
        </TouchableOpacity>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: "row",
    padding: 16,
    backgroundColor: "white",
    borderRadius: 16,
    marginBottom: 12,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 8,
    elevation: 2,
  },
  detailsContainer: {
    flex: 1,
    justifyContent: "space-between",
  },
  name: {
    fontSize: 16,
    fontWeight: "600",
    marginBottom: 4,
    color: "#1F2937",
  },
  price: {
    fontSize: 14,
    color: "#6B7280",
    marginBottom: 12,
  },
  quantityContainer: {
    flexDirection: "row",
    alignItems: "center",
  },
  quantityButton: {
    width: 32,
    height: 32,
    backgroundColor: "#F3F4F6",
    borderRadius: 16,
    justifyContent: "center",
    alignItems: "center",
  },
  quantityText: {
    marginHorizontal: 16,
    fontSize: 16,
    fontWeight: "600",
    minWidth: 30,
    textAlign: "center",
  },
  subtotalContainer: {
    justifyContent: "space-between",
    alignItems: "flex-end",
    marginLeft: 16,
  },
  subtotal: {
    fontSize: 18,
    fontWeight: "700",
    color: "#0284c7",
    marginBottom: 8,
  },
  removeButton: {
    flexDirection: "row",
    alignItems: "center",
    padding: 4,
  },
  removeText: {
    fontSize: 12,
    color: "#DC2626",
    marginLeft: 4,
  },
});
