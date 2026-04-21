// screens/tabs/HomeScreen.js
import React from "react";
import {
  View,
  StyleSheet,
  TouchableOpacity,
  ScrollView,
  Dimensions,
  StatusBar,
} from "react-native";
import { useNavigation } from "@react-navigation/native";
import { ThemedText } from "../../components/ThemedText";
import { ThemedView } from "../../components/ThemedView";
import { useAuth } from "../../contexts/AuthContext";
import { useProduct } from "../../contexts/ProductContext";
import { Text } from "react-native";
import { LinearGradient } from "expo-linear-gradient";

const { width } = Dimensions.get("window");

export default function HomeScreen() {
  const { user, isGuest } = useAuth();
  const { recentProducts } = useProduct();
  const navigation = useNavigation();

  const navigateToScanner = () => {
    navigation.navigate("Scanner");
  };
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

  // Helper function to format the price display
  const formatPriceDisplay = (product) => {
    const price = getProductPrice(product);

    if (
      typeof price === "object" &&
      price.min !== undefined &&
      price.max !== undefined
    ) {
      // Display price range for products with variations
      return `₨${price.min.toFixed(2)} - ₨${price.max.toFixed(2)}`;
    }

    // Display single price
    return `₨${(price || 0).toFixed(2)}`;
  };
  return (
    <ThemedView style={styles.container}>
      <StatusBar barStyle="dark-content" />
      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.scrollContent}
      >
        <View style={styles.header}>
          <View>
            <ThemedText type="title" style={styles.welcomeText}>
              Hey {isGuest ? "Guest" : user?.name?.split(" ")[0]}! 👋
            </ThemedText>
            <ThemedText style={styles.subText}>
              Ready to scan & shop?
            </ThemedText>
          </View>
        </View>

        <LinearGradient
          colors={["#4F46E5", "#7C3AED"]}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 1 }}
          style={styles.actionCard}
        >
          <View style={styles.actionCardContent}>
            <ThemedText type="subtitle" style={styles.actionTitle}>
              Scan & Shop
            </ThemedText>
            <ThemedText style={styles.actionDescription}>
              Quickly scan products to add them to your cart
            </ThemedText>
            <TouchableOpacity
              style={styles.scanButton}
              onPress={navigateToScanner}
            >
              <Text style={styles.scanButtonText}>Start Scanning</Text>
            </TouchableOpacity>
          </View>
        </LinearGradient>

        {recentProducts.length > 0 && (
          <View style={styles.recentSection}>
            <View style={styles.sectionHeader}>
              <ThemedText type="subtitle" style={styles.sectionTitle}>
                Recently Scanned
              </ThemedText>
              {recentProducts.length > 3 && (
                <TouchableOpacity
                  onPress={() => navigation.navigate("RecentProducts")}
                >
                  <ThemedText style={styles.viewAllText}>View all</ThemedText>
                </TouchableOpacity>
              )}
            </View>
            <ScrollView
              horizontal
              showsHorizontalScrollIndicator={false}
              style={styles.recentList}
              contentContainerStyle={styles.recentListContent}
            >
              {recentProducts.map((product) => (
                <TouchableOpacity
                  key={product._id}
                  style={styles.recentItem}
                  onPress={() => navigation.navigate("RecentProducts")}
                >
                  <ThemedText style={styles.productName} numberOfLines={1}>
                    {product.name}
                    {product.selectedVariation && (
                      <ThemedText style={styles.variationLabel}>
                        {` - ${product.selectedVariation.name}`}
                      </ThemedText>
                    )}
                  </ThemedText>
                  <ThemedText style={styles.productPrice}>
                    {formatPriceDisplay(product)}
                  </ThemedText>
                  {product.hasVariations && !product.selectedVariation && (
                    <ThemedText style={styles.variationInfo}>
                      {product.variations.length} variations
                    </ThemedText>
                  )}
                </TouchableOpacity>
              ))}
            </ScrollView>
          </View>
        )}

        <View style={styles.infoSection}>
          <ThemedText type="subtitle" style={styles.sectionTitle}>
            How It Works
          </ThemedText>

          <View style={styles.stepsContainer}>
            <View style={styles.stepCard}>
              <View style={styles.stepNumberContainer}>
                <ThemedText style={styles.stepNumber}>1</ThemedText>
              </View>
              <View>
                <ThemedText style={styles.stepTitle}>Scan Products</ThemedText>
                <ThemedText style={styles.stepDescription}>
                  Use your camera to scan product barcodes
                </ThemedText>
              </View>
            </View>

            <View style={styles.stepCard}>
              <View
                style={[styles.stepNumberContainer, styles.stepNumberPurple]}
              >
                <ThemedText style={styles.stepNumber}>2</ThemedText>
              </View>
              <View>
                <ThemedText style={styles.stepTitle}>Review Cart</ThemedText>
                <ThemedText style={styles.stepDescription}>
                  Check your cart and adjust quantities
                </ThemedText>
              </View>
            </View>

            <View style={styles.stepCard}>
              <View style={[styles.stepNumberContainer, styles.stepNumberPink]}>
                <ThemedText style={styles.stepNumber}>3</ThemedText>
              </View>
              <View>
                <ThemedText style={styles.stepTitle}>Checkout</ThemedText>
                <ThemedText style={styles.stepDescription}>
                  Complete purchase and get digital receipt
                </ThemedText>
              </View>
            </View>
          </View>
        </View>
      </ScrollView>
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
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  welcomeText: {
    fontSize: 28,
    fontWeight: "700",
    marginBottom: 4,
  },
  subText: {
    fontSize: 16,
    opacity: 0.7,
  },
  actionCard: {
    borderRadius: 24,
    marginBottom: 32,
    overflow: "hidden",
  },
  variationLabel: {
    fontSize: 12,
    color: "#7C3AED",
    fontWeight: "500",
  },
  variationInfo: {
    fontSize: 12,
    color: "#9CA3AF",
    fontStyle: "italic",
    paddingHorizontal: 12,
    paddingBottom: 4,
  },
  actionCardContent: {
    padding: 24,
  },
  actionTitle: {
    fontSize: 22,
    fontWeight: "700",
    color: "white",
    marginBottom: 8,
  },
  actionDescription: {
    fontSize: 16,
    color: "rgba(255, 255, 255, 0.9)",
    marginBottom: 8,
  },
  scanButton: {
    backgroundColor: "rgba(255, 255, 255, 0.25)",
    borderRadius: 12,
    paddingVertical: 14,
    alignItems: "center",
    marginTop: 16,
    borderWidth: 1,
    borderColor: "rgba(255, 255, 255, 0.3)",
  },
  scanButtonText: {
    color: "white",
    fontSize: 16,
    fontWeight: "600",
  },
  recentSection: {
    marginBottom: 32,
  },
  sectionHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 16,
  },
  sectionTitle: {
    fontSize: 20,
    fontWeight: "700",
  },
  viewAllText: {
    color: "#7C3AED",
    fontWeight: "600",
  },
  recentList: {
    overflow: "visible",
  },
  recentListContent: {
    paddingRight: 20,
  },
  recentItem: {
    width: width * 0.38,
    marginRight: 16,
    borderRadius: 20,
    overflow: "hidden",
    backgroundColor: "white",
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.1,
    shadowRadius: 24,
    elevation: 4,
  },
  productImage: {
    width: "100%",
    height: width * 0.38,
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
    overflow: "hidden",
  },
  image: {
    width: "100%",
    height: "100%",
    resizeMode: "cover",
  },
  imagePlaceholder: {
    width: "100%",
    height: "100%",
    backgroundColor: "#F3F4F6",
    justifyContent: "center",
    alignItems: "center",
  },
  noImageText: {
    color: "#9CA3AF",
  },
  productName: {
    fontWeight: "600",
    fontSize: 14,
    paddingHorizontal: 12,
    paddingTop: 12,
    paddingBottom: 4,
  },
  productPrice: {
    color: "#7C3AED",
    fontWeight: "700",
    paddingHorizontal: 12,
    paddingBottom: 12,
    fontSize: 15,
  },
  infoSection: {
    marginBottom: 20,
  },
  stepsContainer: {
    marginTop: 16,
    gap: 16,
  },
  stepCard: {
    flexDirection: "row",
    backgroundColor: "white",
    borderRadius: 20,
    padding: 16,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.08,
    shadowRadius: 16,
    elevation: 2,
    alignItems: "center",
  },
  stepNumberContainer: {
    width: 40,
    height: 40,
    borderRadius: 12,
    backgroundColor: "#4F46E5",
    justifyContent: "center",
    alignItems: "center",
    marginRight: 16,
  },
  stepNumberPurple: {
    backgroundColor: "#7C3AED",
  },
  stepNumberPink: {
    backgroundColor: "#E11D48",
  },
  stepNumber: {
    color: "white",
    textAlign: "center",
    fontWeight: "bold",
    fontSize: 16,
  },
  stepTitle: {
    fontWeight: "700",
    marginBottom: 4,
    fontSize: 16,
  },
  stepDescription: {
    fontSize: 14,
    opacity: 0.7,
    maxWidth: width - 120,
  },
});
