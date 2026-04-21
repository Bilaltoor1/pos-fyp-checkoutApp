// components/cart/EmptyCart.js
import React from "react";
import { View, StyleSheet, TouchableOpacity, Text, StatusBar, Dimensions } from "react-native";
import { useNavigation } from "@react-navigation/native";
import { ThemedText } from "../ThemedText";
import { ThemedView } from "../ThemedView";
import { LinearGradient } from "expo-linear-gradient";
import { Ionicons } from "@expo/vector-icons";

const { width } = Dimensions.get("window");

export function EmptyCart() {
  const navigation = useNavigation();

  return (
    <ThemedView style={styles.container}>
      <StatusBar barStyle="dark-content" />
      <View style={styles.content}>
        <View style={styles.iconContainer}>
          <Ionicons name="cart-outline" size={48} color="#7C3AED" />
        </View>
        <ThemedText type="subtitle" style={styles.title}>
          Your cart is empty
        </ThemedText>
        <ThemedText style={styles.description}>
          Add items to your cart by scanning products or browsing the app
        </ThemedText>
        <TouchableOpacity
          onPress={() => navigation.navigate("Scanner")}
        >
          <LinearGradient
            colors={["#4F46E5", "#7C3AED"]}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 1 }}
            style={styles.button}
          >
            <Ionicons name="scan-outline" size={20} color="white" style={styles.buttonIcon} />
            <Text style={styles.buttonText}>Start Scanning</Text>
          </LinearGradient>
        </TouchableOpacity>
      </View>
    </ThemedView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: 20,
    justifyContent: "center",
    alignItems: "center",
  },
  content: {
    alignItems: "center",
    maxWidth: width * 0.8,
  },
  iconContainer: {
    width: 100,
    height: 100,
    borderRadius: 50,
    backgroundColor: "rgba(124, 58, 237, 0.1)",
    justifyContent: "center",
    alignItems: "center",
    marginBottom: 32,
  },
  title: {
    marginBottom: 16,
    textAlign: "center",
    fontSize: 24,
    fontWeight: "700",
  },
  description: {
    textAlign: "center",
    marginBottom: 32,
    color: "#6B7280",
    fontSize: 16,
    lineHeight: 24,
  },
  button: {
    borderRadius: 16,
    paddingVertical: 14,
    paddingHorizontal: 28,
    alignItems: "center",
    flexDirection: "row",
  },
  buttonIcon: {
    marginRight: 8,
  },
  buttonText: {
    color: "white",
    fontSize: 16,
    fontWeight: "700",
  },
});
