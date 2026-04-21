import React, { useState } from "react";
import {
  View,
  StyleSheet,
  TouchableOpacity,
  FlatList,
  Dimensions,
  StatusBar,
  Alert,
} from "react-native";
import { useNavigation } from "@react-navigation/native";
import { ThemedText } from "../components/ThemedText";
import { ThemedView } from "../components/ThemedView";
import { useProduct } from "../contexts/ProductContext";
import { useCart } from "../contexts/CartContext";
import { Ionicons } from "@expo/vector-icons";
import { VariationSelector } from "../components/product/VariationSelector";

const { width } = Dimensions.get("window");
const numColumns = 2;
const itemWidth = width / numColumns - 24;

export default function RecentProducts() {
  const { recentProducts } = useProduct();
  const { addItem } = useCart();
  const navigation = useNavigation();
  
  const [showVariationModal, setShowVariationModal] = useState(false);
  const [selectedProduct, setSelectedProduct] = useState(null);

  // Helper function to get display price for a product
  const getProductPrice = (product) => {
    // For products with a selected variation
    if (product.selectedVariation?.price !== undefined) {
      return product.selectedVariation.price;
    }

    // For regular products without variations
    if (!product.hasVariations && product.price !== undefined) {
      return product.price;
    }

    // For products with variations but no selection, show price range
    if (product.hasVariations && product.variations?.length > 0) {
      const prices = product.variations.map((v) => v.price || 0);
      const minPrice = Math.min(...prices);
      const maxPrice = Math.max(...prices);

      if (minPrice === maxPrice) {
        return minPrice;
      }

      return { min: minPrice, max: maxPrice };
    }

    // Fallback
    return 0;
  };

  // Helper function to format price display
  const formatPriceDisplay = (product) => {
    const price = getProductPrice(product);

    if (
      typeof price === "object" &&
      price.min !== undefined &&
      price.max !== undefined
    ) {
      return `₨${price.min.toFixed(2)} - ₨${price.max.toFixed(2)}`;
    }

    return `₨${price.toFixed(2)}`;
  };

  const handleAddToCart = (product) => {
    // If product has variations and no variation is selected, show variation selector
    if (product.hasVariations && !product.selectedVariation) {
      setSelectedProduct(product);
      setShowVariationModal(true);
    } else {
      // Add directly to cart
      addItem(product);
      
      const itemName = product.selectedVariation 
        ? `${product.name} (${product.selectedVariation.name})`
        : product.name;
      
      Alert.alert(
        "Added to Cart",
        `${itemName} has been added to your cart.`,
        [
          { text: "OK" },
          {
            text: "View Cart",
            onPress: () => navigation.navigate("Cart"),
          },
        ]
      );
    }
  };

  const handleVariationSelect = (variation) => {
    const productWithVariation = {
      ...selectedProduct,
      selectedVariation: variation,
      price: variation.price,
    };
    
    setShowVariationModal(false);
    addItem(productWithVariation);
    
    Alert.alert(
      "Added to Cart",
      `${productWithVariation.name} (${variation.name}) has been added to your cart.`,
      [
        { text: "OK" },
        {
          text: "View Cart",
          onPress: () => navigation.navigate("Cart"),
        },
      ]
    );
  };

  const renderItem = ({ item }) => (
    <TouchableOpacity 
      style={styles.productItem} 
      onPress={() => {
        // You could navigate to a product detail screen here
        // navigation.navigate('ProductDetail', { product: item });
      }}
    >
      <View style={styles.productInfo}>
        <ThemedText style={styles.productName} numberOfLines={2}>
          {item.name}
          {item.selectedVariation && (
            <ThemedText style={styles.variationLabel}>
              {` - ${item.selectedVariation.name}`}
            </ThemedText>
          )}
        </ThemedText>
        <ThemedText style={styles.productPrice}>
          {formatPriceDisplay(item)}
        </ThemedText>
        {item.hasVariations && !item.selectedVariation && (
          <ThemedText style={styles.variationCount}>
            {item.variations.length} variations
          </ThemedText>
        )}
        
        <TouchableOpacity
          style={styles.addToCartButton}
          onPress={(e) => {
            e.stopPropagation(); // Prevent parent touchable from triggering
            handleAddToCart(item);
          }}
        >
          <Ionicons name="cart" size={16} color="white" />
          <ThemedText style={styles.addToCartText}>Add to Cart</ThemedText>
        </TouchableOpacity>
      </View>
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
        </TouchableOpacity>
        <ThemedText type="title" style={styles.headerTitle}>
          Recently Scanned
        </ThemedText>
        <View style={styles.emptySpace} />
      </View>

      {recentProducts.length > 0 ? (
        <FlatList
          data={recentProducts}
          renderItem={renderItem}
          keyExtractor={(item, index) => {
            // Create unique key for products with variations
            if (item.selectedVariation) {
              return `${item._id}-${item.selectedVariation._id}`;
            }
            return item._id;
          }}
          numColumns={numColumns}
          contentContainerStyle={styles.listContent}
          showsVerticalScrollIndicator={false}
        />
      ) : (
        <View style={styles.emptyContainer}>
          <Ionicons name="scan-outline" size={64} color="#7C3AED" />
          <ThemedText style={styles.emptyText}>
            You haven't scanned any products yet
          </ThemedText>
          <TouchableOpacity
            style={styles.scanButton}
            onPress={() => navigation.navigate("Scanner")}
          >
            <ThemedText style={styles.scanButtonText}>
              Start Scanning
            </ThemedText>
          </TouchableOpacity>
        </View>
      )}

      {selectedProduct?.hasVariations && (
        <VariationSelector
          visible={showVariationModal}
          product={selectedProduct}
          onSelect={handleVariationSelect}
          onClose={() => setShowVariationModal(false)}
        />
      )}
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
  productItem: {
    width: itemWidth,
    margin: 8,
    borderRadius: 20,
    backgroundColor: "white",
    overflow: "hidden",
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.1,
    shadowRadius: 24,
    elevation: 4,
  },
  productInfo: {
    padding: 12,
  },
  productName: {
    fontWeight: "600",
    fontSize: 14,
    marginBottom: 4,
    minHeight: 34,
  },
  productPrice: {
    color: "#7C3AED",
    fontWeight: "700",
    fontSize: 15,
    marginBottom: 4,
  },
  variationLabel: {
    fontSize: 12,
    color: "#7C3AED",
    fontWeight: "500",
  },
  variationCount: {
    fontSize: 12,
    color: "#9CA3AF",
    fontStyle: "italic",
    marginBottom: 8,
  },
  addToCartButton: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: "#4F46E5",
    borderRadius: 8,
    paddingVertical: 8,
    paddingHorizontal: 12,
    marginTop: 8,
  },
  addToCartText: {
    color: "white",
    fontSize: 12,
    fontWeight: "600",
    marginLeft: 4,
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
    opacity: 0.7,
  },
  scanButton: {
    backgroundColor: "#4F46E5",
    borderRadius: 12,
    paddingVertical: 14,
    paddingHorizontal: 32,
    alignItems: "center",
  },
  scanButtonText: {
    color: "white",
    fontSize: 16,
    fontWeight: "600",
  },
});