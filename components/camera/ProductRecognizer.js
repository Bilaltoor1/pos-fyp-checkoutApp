// components/camera/ProductRecognizer.js
import React, { useState, useEffect } from "react";
import {
  View,
  StyleSheet,
  TouchableOpacity,
  ActivityIndicator,
  Text,
  ScrollView,
  SafeAreaView,
  Platform,
  Dimensions,
} from "react-native";
import { ThemedText } from "../ThemedText";
import { ThemedView } from "../ThemedView";
import { Ionicons } from "@expo/vector-icons";
import { LinearGradient } from "expo-linear-gradient";

const { width } = Dimensions.get("window");

export function ProductRecognizer({
  product,
  isLoading,
  error,
  onAddToCart,
  onRetry,
  requiresVariationSelection,
  selectedVariation,
}) {
  const [selectedProductVariation, setSelectedProductVariation] =
    useState(selectedVariation);

  useEffect(() => {
    setSelectedProductVariation(selectedVariation);
  }, [selectedVariation]);

  useEffect(() => {
    if (
      !selectedProductVariation &&
      product?.hasVariations &&
      product.variations &&
      product.variations.length > 0
    ) {
      const firstInStockVariation = product.variations.find(
        (v) => (v.stockQuantity || 0) > 0
      );

      if (firstInStockVariation) {
        setSelectedProductVariation(firstInStockVariation);
      }
    }
  }, [product]);

  const handleAddToCart = () => {
    let productToAdd;

    if (selectedProductVariation) {
      productToAdd = {
        ...product,
        selectedVariation: selectedProductVariation,
        variationId: selectedProductVariation._id,
        price: selectedProductVariation.price,
      };
    } else {
      productToAdd = {
        ...product,
        price: product.price || 0,
      };
    }
    onAddToCart(productToAdd);
  };

  const handleVariationSelect = (variation) => {
    setSelectedProductVariation(variation);
  };

  // Helper function to get display price safely
  const getDisplayPrice = () => {
    if (selectedProductVariation?.price !== undefined) {
      return selectedProductVariation.price;
    }

    if (product?.hasVariations && product.variations?.length > 0) {
      const prices = product.variations.map((v) => v.price);
      const minPrice = Math.min(...prices);
      const maxPrice = Math.max(...prices);

      if (minPrice !== maxPrice) {
        return { min: minPrice, max: maxPrice };
      }
      return minPrice;
    }

    return product?.price || 0;
  };

  // Helper function to format price display
  const formatPriceDisplay = () => {
    const price = getDisplayPrice();

    if (
      typeof price === "object" &&
      price.min !== undefined &&
      price.max !== undefined
    ) {
      return `₨ ${price.min.toFixed(2)} - ₨ ${price.max.toFixed(2)}`;
    }

    return `₨ ${price.toFixed(2)}`;
  };

  // Get display stock quantity safely
  const getDisplayStock = () => {
    if (selectedProductVariation?.stockQuantity !== undefined) {
      return selectedProductVariation.stockQuantity;
    }

    if (product?.hasVariations && product.variations?.length > 0) {
      return product.variations.reduce(
        (total, v) => total + (v.stockQuantity || 0),
        0
      );
    }

    return product?.stockQuantity || 0;
  };

  // Check if product is in stock
  const isInStock = () => {
    const stock = getDisplayStock();
    return stock > 0;
  };

  if (isLoading) {
    return (
      <ThemedView style={styles.loadingContainer}>
        <ActivityIndicator size="large" color="#4F46E5" />
        <ThemedText style={styles.loadingText}>
          Recognizing product...
        </ThemedText>
      </ThemedView>
    );
  }

  if (error) {
    return (
      <ThemedView style={styles.centerContainer}>
        <Ionicons name="alert-circle" size={64} color="#EF4444" />
        <ThemedText style={styles.errorText}>{error}</ThemedText>
        <TouchableOpacity style={styles.retryButton} onPress={onRetry}>
          <Text style={styles.retryButtonText}>Try Again</Text>
        </TouchableOpacity>
      </ThemedView>
    );
  }

  if (!product) {
    return (
      <ThemedView style={styles.centerContainer}>
        <Ionicons name="search" size={64} color="#9CA3AF" />
        <ThemedText style={styles.notFoundText}>Product not found</ThemedText>
        <TouchableOpacity style={styles.retryButton} onPress={onRetry}>
          <Text style={styles.retryButtonText}>Try Again</Text>
        </TouchableOpacity>
      </ThemedView>
    );
  }

  const inStock = isInStock();

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView
        style={styles.scrollView}
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        {/* Product Name */}
        <View style={styles.header}>
          <ThemedText style={styles.productName} numberOfLines={0}>
            {product.name}
          </ThemedText>
        </View>

        {/* Price and Stock Info in Card */}
        <View style={styles.infoCard}>
          <View style={styles.priceContainer}>
            <ThemedText style={styles.priceLabel}>Price</ThemedText>
            <ThemedText
              style={styles.productPrice}
              numberOfLines={1}
              adjustsFontSizeToFit
            >
              {formatPriceDisplay()}
            </ThemedText>
          </View>

          <View style={styles.divider} />

          <View style={styles.stockContainer}>
            <ThemedText style={styles.stockLabel}>Availability</ThemedText>
            <View
              style={[
                styles.stockBadge,
                inStock ? styles.inStockBadge : styles.outOfStockBadge,
              ]}
            >
              <Ionicons
                name={inStock ? "checkmark-circle" : "close-circle"}
                size={18}
                color={inStock ? "#059669" : "#DC2626"}
              />
              <Text
                style={[
                  styles.stockBadgeText,
                  inStock ? styles.inStockText : styles.outOfStockText,
                ]}
              >
                {inStock
                  ? `${getDisplayStock()} ${product?.unit || "units"} available`
                  : "Out of Stock"}
              </Text>
            </View>
          </View>
        </View>

        {/* Variation Info & Inline Selection */}
        {product.hasVariations &&
          product.variations &&
          product.variations.length > 0 && (
            <View style={styles.variationsContainer}>
              <ThemedText style={styles.variationSelectionTitle}>
                Select Size:
              </ThemedText>
              <View style={styles.variationChipsContainer}>
                {product.variations.map((variation) => {
                  const isSelected =
                    selectedProductVariation?._id === variation._id;
                  const isVariationInStock = (variation.stockQuantity || 0) > 0;
                  return (
                    <TouchableOpacity
                      key={variation._id}
                      style={[
                        styles.variationChip,
                        isSelected && styles.variationChipSelected,
                        !isVariationInStock && styles.variationChipDisabled,
                      ]}
                      onPress={() =>
                        isVariationInStock && handleVariationSelect(variation)
                      }
                      disabled={!isVariationInStock}
                    >
                      <Text
                        style={[
                          styles.variationChipText,
                          isSelected && styles.variationChipTextSelected,
                          !isVariationInStock &&
                            styles.variationChipTextDisabled,
                        ]}
                      >
                        {variation.name}
                      </Text>
                      {!isVariationInStock && (
                        <Text style={styles.outOfStockChipText}>
                          (Out of Stock)
                        </Text>
                      )}
                    </TouchableOpacity>
                  );
                })}
              </View>
            </View>
          )}

        {/* Description */}
        {product.description && (
          <View style={styles.descriptionCard}>
            <ThemedText style={styles.descriptionLabel}>Description</ThemedText>
            <ThemedText style={styles.productDescription}>
              {product.description}
            </ThemedText>
          </View>
        )}
      </ScrollView>

      {/* Bottom Actions */}
      <View style={styles.bottomActions}>
        <View style={styles.buttonContainer}>
          <TouchableOpacity
            style={styles.actionButtonContainer}
            onPress={handleAddToCart}
            disabled={
              !inStock ||
              (product?.hasVariations &&
                requiresVariationSelection &&
                !selectedProductVariation)
            }
          >
            <LinearGradient
              colors={
                !inStock ||
                (product?.hasVariations &&
                  requiresVariationSelection &&
                  !selectedProductVariation)
                  ? ["#E5E7EB", "#E5E7EB"]
                  : ["#4F46E5", "#7C3AED"]
              }
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 1 }}
              style={styles.addButton}
            >
              <Ionicons
                name="cart"
                size={20}
                color={
                  !inStock ||
                  (product?.hasVariations &&
                    requiresVariationSelection &&
                    !selectedProductVariation)
                    ? "#9CA3AF"
                    : "white"
                }
              />
              <Text
                style={[
                  styles.buttonText,
                  (!inStock ||
                    (product?.hasVariations &&
                      requiresVariationSelection &&
                      !selectedProductVariation)) &&
                    styles.disabledButtonText,
                ]}
              >
                {product?.hasVariations &&
                requiresVariationSelection &&
                !selectedProductVariation
                  ? "Select Size First"
                  : !inStock
                  ? "Out of Stock"
                  : "Add to Cart"}
              </Text>
            </LinearGradient>
          </TouchableOpacity>

          <TouchableOpacity style={styles.scanMoreButton} onPress={onRetry}>
            <Ionicons name="scan" size={20} color="#4F46E5" />
            <Text style={styles.scanMoreButtonText}>Scan Another</Text>
          </TouchableOpacity>
        </View>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#FFFFFF",
  },
  loadingContainer: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    padding: 20,
    backgroundColor: "#FFFFFF",
  },
  centerContainer: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    padding: 20,
  },
  scrollView: {
    flex: 1,
  },
  scrollContent: {
    padding: 16,
    paddingBottom: 250,
  },
  header: {
    marginBottom: 20,
    alignItems: "center",
    paddingVertical: 10,
    paddingHorizontal: 16,
  },
  productName: {
    fontSize: width < 350 ? 24 : 26,
    fontWeight: "bold",
    color: "#1A202C",
    textAlign: "center",
    flexWrap: "wrap",
    lineHeight: width < 350 ? 30 : 34,
  },
  infoCard: {
    backgroundColor: "#FFFFFF",
    borderRadius: 16,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 8,
    elevation: 3,
    marginBottom: 24,
    overflow: "hidden",
  },
  divider: {
    height: 1,
    backgroundColor: "#E5E7EB",
    marginHorizontal: 16,
  },
  priceContainer: {
    alignItems: "center",
    paddingVertical: 20,
    paddingHorizontal: 16,
    backgroundColor: "#F9FAFB",
  },
  priceLabel: {
    fontSize: 14,
    color: "#4A5568",
    marginBottom: 12,
    fontWeight: "500",
  },
  productPrice: {
    fontSize: width < 350 ? 24 : width < 400 ? 20 : 24,
    fontWeight: "bold",
    color: "#6D28D9",
    textAlign: "center",
    width: "100%",
    marginTop: 10,
    paddingHorizontal: 8,
  },
  stockContainer: {
    alignItems: "center",
    paddingVertical: 20,
    paddingHorizontal: 16,
  },
  stockLabel: {
    fontSize: 14,
    color: "#4A5568",
    marginBottom: 8,
    fontWeight: "500",
  },
  stockBadge: {
    flexDirection: "row",
    alignItems: "center",
    paddingVertical: 10,
    paddingHorizontal: 16,
    borderRadius: 30,
  },
  inStockBadge: {
    backgroundColor: "#E0F2F7",
  },
  outOfStockBadge: {
    backgroundColor: "#FFF1F2",
  },
  stockBadgeText: {
    fontSize: 15,
    fontWeight: "600",
    marginLeft: 8,
  },
  inStockText: {
    color: "#047857",
  },
  outOfStockText: {
    color: "#C81E1E",
  },
  variationsContainer: {
    marginBottom: 24,
    backgroundColor: "#FFFFFF",
    borderRadius: 16,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 8,
    elevation: 3,
    padding: 16,
  },
  variationSelectionTitle: {
    fontSize: 16,
    fontWeight: "600",
    color: "#374151",
    marginBottom: 16,
  },
  variationChipsContainer: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 12,
  },
  variationChip: {
    paddingVertical: 10,
    paddingHorizontal: 18,
    borderRadius: 20,
    backgroundColor: "#F3F4F6",
    borderWidth: 1,
    borderColor: "#E5E7EB",
    alignItems: "center",
    justifyContent: "center",
    minWidth: 80,
  },
  variationChipSelected: {
    backgroundColor: "#4F46E5",
    borderColor: "#4F46E5",
  },
  variationChipDisabled: {
    backgroundColor: "#E5E7EB",
    borderColor: "#D1D5DB",
  },
  variationChipText: {
    fontSize: 14,
    fontWeight: "500",
    color: "#374151",
    textAlign: "center",
  },
  variationChipTextSelected: {
    color: "#FFFFFF",
  },
  variationChipTextDisabled: {
    color: "#9CA3AF",
  },
  outOfStockChipText: {
    fontSize: 10,
    color: "#9CA3AF",
    marginTop: 4,
    textAlign: "center",
  },
  descriptionCard: {
    backgroundColor: "#FFFFFF",
    borderRadius: 16,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 8,
    elevation: 3,
    padding: 16,
    marginBottom: 24,
  },
  descriptionLabel: {
    fontSize: 16,
    color: "#374151",
    fontWeight: "600",
    marginBottom: 12,
  },
  productDescription: {
    fontSize: 16,
    color: "#4B5563",
    lineHeight: 26,
  },
  bottomActions: {
    backgroundColor: "white",
    paddingHorizontal: 20,
    paddingTop: 16,
    paddingBottom: Platform.OS === "ios" ? 20 : 16,
    borderTopWidth: 1,
    borderTopColor: "#E5E7EB",
    position: "absolute",
    bottom: Platform.OS === "ios" ? 90 : 80,
    left: 0,
    right: 0,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: -3 },
    shadowOpacity: 0.1,
    shadowRadius: 5,
    elevation: 10,
    zIndex: 1000,
  },
  buttonContainer: {
    flexDirection: "column",
    width: "100%",
  },
  actionButtonContainer: {
    width: "100%",
    marginBottom: 10,
  },
  addButton: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    paddingVertical: 16,
    borderRadius: 16,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 4,
  },
  scanMoreButton: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    paddingVertical: 16,
    borderRadius: 16,
    backgroundColor: "#F3F4F6",
    borderWidth: 0,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 4,
    elevation: 2,
  },
  buttonText: {
    color: "white",
    fontSize: 16,
    fontWeight: "700",
    marginLeft: 8,
  },
  disabledButtonText: {
    color: "#9CA3AF",
  },
  scanMoreButtonText: {
    color: "#4B5563",
    fontSize: 16,
    fontWeight: "700",
    marginLeft: 8,
  },
  loadingText: {
    marginTop: 16,
    fontSize: 16,
    color: "#6B7280",
  },
  errorText: {
    color: "#EF4444",
    fontSize: 16,
    marginVertical: 16,
    textAlign: "center",
  },
  notFoundText: {
    fontSize: 18,
    marginVertical: 16,
    textAlign: "center",
    color: "#6B7280",
  },
  retryButton: {
    backgroundColor: "#4F46E5",
    paddingHorizontal: 24,
    paddingVertical: 12,
    borderRadius: 12,
  },
  retryButtonText: {
    color: "white",
    fontSize: 16,
    fontWeight: "600",
  },
});
