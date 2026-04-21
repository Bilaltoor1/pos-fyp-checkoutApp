// screens/tabs/ScannerScreen.js
import React, { useState, useEffect } from "react";
import {
  StyleSheet,
  TouchableOpacity,
  ActivityIndicator,
  Alert,
  View,
  StatusBar,
  Platform,
} from "react-native";
import { useNavigation } from "@react-navigation/native";
import { Camera } from "expo-camera";
import { ThemedText } from "../../components/ThemedText";
import { ThemedView } from "../../components/ThemedView";
import { useProduct } from "../../contexts/ProductContext";
import { useCart } from "../../contexts/CartContext";
import { CameraScanner } from "../../components/camera/CameraScanner";
import { ProductRecognizer } from "../../components/camera/ProductRecognizer";
import { LinearGradient } from "expo-linear-gradient";
import { Ionicons } from "@expo/vector-icons";

export default function ScannerScreen() {
  const [hasPermission, setHasPermission] = useState(null);
  const [scannedProduct, setScannedProduct] = useState(null);
  const [isCameraActive, setIsCameraActive] = useState(true);
  const [requiresVariationSelection, setRequiresVariationSelection] =
    useState(false);
  const [selectedVariation, setSelectedVariation] = useState(null);
  const [detectedSize, setDetectedSize] = useState(null);
  const [recognizingProduct, setRecognizingProduct] = useState(false);

  const { getProductByImage, isLoading } = useProduct();
  const { addItem } = useCart();
  const navigation = useNavigation();

  useEffect(() => {
    (async () => {
      const { status } = await Camera.requestCameraPermissionsAsync();
      setHasPermission(status === "granted");
    })();
  }, []);

  const handleScan = async (imageUri) => {
    setIsCameraActive(false);
    setRequiresVariationSelection(false);
    setSelectedVariation(null);
    setDetectedSize(null);
    setRecognizingProduct(true);
    setScannedProduct(null);

    try {
      // Call the enhanced product recognition service
      const result = await getProductByImage(imageUri);

      // Check if we have a successful response
      if (result.success && result.product) {
        setScannedProduct(result.product);
        setRequiresVariationSelection(
          result.requiresVariationSelection || false
        );
        setSelectedVariation(result.product.selectedVariation || null);
        setDetectedSize(result.detectedSize || null);
      } else {
        // We got a response, but no product was found
        if (result.extractedText) {
          // Show alert with the extracted text
          Alert.alert(
            "Product Not Found",
            `Text detected: "${result.extractedText}"\n\nNo matching product was found in our database. Please try again or scan another product.`,
            [{ text: "OK", onPress: () => setIsCameraActive(true) }]
          );
        } else {
          // No text was extracted at all
          Alert.alert(
            "Product Not Recognized",
            "No text could be extracted from this image. Please ensure the product name is clearly visible and try again.",
            [{ text: "OK", onPress: () => setIsCameraActive(true) }]
          );
        }
      }
    } catch (error) {
      console.error("Error scanning product:", error);
      Alert.alert(
        "Error",
        "An error occurred while scanning. Please try again.",
        [{ text: "OK", onPress: () => setIsCameraActive(true) }]
      );
    } finally {
      setRecognizingProduct(false);
    }
  };

  const handleAddToCart = (productWithVariation) => {
    if (productWithVariation) {
      // Ensure we're passing the correct product format
      const productToAdd = productWithVariation.selectedVariation
        ? productWithVariation
        : { ...productWithVariation, price: productWithVariation.price || 0 };

      addItem(productToAdd);

      // Always show feedback regardless of variation
      const itemName = productWithVariation.selectedVariation
        ? `${productWithVariation.name} (${productWithVariation.selectedVariation.name})`
        : productWithVariation.name;

      Alert.alert("Added to Cart", `${itemName} has been added to your cart.`, [
        {
          text: "Continue Shopping",
          onPress: () => {
            setScannedProduct(null);
            setRequiresVariationSelection(false);
            setSelectedVariation(null);
            setDetectedSize(null);
            setIsCameraActive(true);
          },
        },
        {
          text: "Go to Cart",
          onPress: () => navigation.navigate("Cart"),
          style: "default",
        },
      ]);
    }
  };

  const handleRetry = () => {
    setScannedProduct(null);
    setRequiresVariationSelection(false);
    setSelectedVariation(null);
    setDetectedSize(null);
    setIsCameraActive(true);
  };

  if (hasPermission === null) {
    return (
      <ThemedView style={styles.centerContainer}>
        <StatusBar barStyle="light-content" />
        <ActivityIndicator size="large" color="#7C3AED" />
        <ThemedText style={styles.loadingText}>
          Requesting camera permission...
        </ThemedText>
      </ThemedView>
    );
  }

  if (hasPermission === false) {
    return (
      <ThemedView style={styles.centerContainer}>
        <StatusBar barStyle="dark-content" />
        <Ionicons
          name="camera-off-outline"
          size={64}
          color="#7C3AED"
          style={styles.noCameraIcon}
        />
        <ThemedText style={styles.noCameraText}>No access to camera</ThemedText>
        <TouchableOpacity onPress={() => navigation.goBack()}>
          <LinearGradient
            colors={["#4F46E5", "#7C3AED"]}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 1 }}
            style={styles.button}
          >
            <ThemedText style={styles.buttonText}>Go Back</ThemedText>
          </LinearGradient>
        </TouchableOpacity>
      </ThemedView>
    );
  }

  return (
    <View style={styles.fullContainer}>
      <StatusBar 
        barStyle={isCameraActive ? "light-content" : "dark-content"} 
        backgroundColor="transparent"
        translucent={true}
      />
      {isCameraActive ? (
        <CameraScanner onScan={handleScan} />
      ) : (
        <View style={[
          styles.productContainer, 
          { paddingTop: Platform.OS === 'android' ? StatusBar.currentHeight || 0 : 0 }
        ]}>
          {recognizingProduct ? (
            <ThemedView style={styles.recognizingContainer}>
              <ActivityIndicator size="large" color="#7C3AED" />
              <ThemedText style={styles.recognizingText}>
                Recognizing product...
              </ThemedText>
            </ThemedView>
          ) : scannedProduct ? (
            <View style={{ flex: 1, paddingBottom: Platform.OS === 'ios' ? 0 : 60 }}>
              <ProductRecognizer
                product={scannedProduct}
                isLoading={isLoading}
                error={null}
                onAddToCart={handleAddToCart}
                onRetry={handleRetry}
                requiresVariationSelection={requiresVariationSelection}
                selectedVariation={selectedVariation}
                detectedSize={detectedSize}
              />
            </View>
          ) : null}
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  fullContainer: {
    flex: 1,
    backgroundColor: "#FFFFFF",
  },
  centerContainer: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    padding: 20,
  },
  recognizingContainer: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    padding: 20,
    backgroundColor: "#FFFFFF",
  },
  recognizingText: {
    marginTop: 16,
    fontSize: 18,
    fontWeight: "600",
    color: "#6D28D9",
  },
  productContainer: {
    flex: 1,
    backgroundColor: "#FFFFFF",
  },
  loadingText: {
    marginTop: 20,
    fontSize: 16,
    fontWeight: "500",
  },
  noCameraIcon: {
    marginBottom: 20,
  },
  noCameraText: {
    fontSize: 18,
    fontWeight: "600",
    marginBottom: 24,
  },
  button: {
    borderRadius: 16,
    paddingVertical: 16,
    paddingHorizontal: 32,
    alignItems: "center",
    marginTop: 20,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 4,
  },
  buttonText: {
    color: "white",
    fontSize: 16,
    fontWeight: "700",
  },
});