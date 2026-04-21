// contexts/CartContext.js
import React, { createContext, useContext, useState, useEffect } from "react";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { useAuth } from "./AuthContext";

const CartContext = createContext(undefined);

export function CartProvider({ children }) {
  const { isAuthenticated, user, isGuest } = useAuth();
  const [items, setItems] = useState([]);
  const [isLoading, setIsLoading] = useState(true);

  // Create a unique cart ID for the session (for guest users)
  const [cartId, setCartId] = useState(null);

  useEffect(() => {
    const initCart = async () => {
      setIsLoading(true);
      try {
        // Generate or load cart ID for guest users
        if (isGuest) {
          let savedCartId = await AsyncStorage.getItem("guestCartId");
          if (!savedCartId) {
            savedCartId = `guest_${Date.now()}_${Math.random()
              .toString(36)
              .substring(2, 9)}`;
            await AsyncStorage.setItem("guestCartId", savedCartId);
          }
          setCartId(savedCartId);
        } else if (isAuthenticated && user) {
          // Use user ID as cart ID for authenticated users
          setCartId(user._id);
        }

        // Load cart items from storage
        if (cartId) {
          const savedCart = await AsyncStorage.getItem(`cart_${cartId}`);
          if (savedCart) {
            setItems(JSON.parse(savedCart));
          }
        }
      } catch (error) {
        console.error("Error initializing cart:", error);
      } finally {
        setIsLoading(false);
      }
    };

    initCart();
  }, [isAuthenticated, user, isGuest, cartId]);

  // Save cart to storage whenever it changes
  useEffect(() => {
    const saveCart = async () => {
      if (cartId && items.length > 0) {
        try {
          await AsyncStorage.setItem(`cart_${cartId}`, JSON.stringify(items));
        } catch (error) {
          console.error("Error saving cart:", error);
        }
      }
    };

    if (!isLoading) {
      saveCart();
    }
  }, [items, cartId, isLoading]);

  const addItem = (product, quantity = 1) => {
    setItems((prevItems) => {
      // Create a unique identifier for the cart item
      const cartItemId = product.selectedVariation
        ? `${product._id}-${product.selectedVariation._id}`
        : product._id;

      // Check if product/variation is already in cart
      const existingItemIndex = prevItems.findIndex((item) => {
        const itemId = item.product.selectedVariation
          ? `${item.product._id}-${item.product.selectedVariation._id}`
          : item.product._id;
        return itemId === cartItemId;
      });

      if (existingItemIndex !== -1) {
        // Update quantity if product/variation already exists
        const updatedItems = [...prevItems];
        const existingItem = updatedItems[existingItemIndex];
        const itemPrice = existingItem.product.selectedVariation?.price || existingItem.product.price || 0;
        
        updatedItems[existingItemIndex] = {
          ...existingItem,
          quantity: existingItem.quantity + quantity,
          price: itemPrice,
          subtotal: (existingItem.quantity + quantity) * itemPrice,
        };
        return updatedItems;
      } else {
        // Add new item if product/variation doesn't exist in cart
        const itemPrice = product.selectedVariation?.price || product.price || 0;
        return [
          ...prevItems,
          {
            product: {
              ...product,
              // Ensure variation data is preserved
              selectedVariation: product.selectedVariation,
              variationId: product.variationId,
              variationName: product.variationName,
            },
            quantity,
            price: itemPrice,
            subtotal: quantity * itemPrice,
            // Store unique identifier
            cartItemId,
          },
        ];
      }
    });
  };

  const updateItemQuantity = (productId, variationId, quantity) => {
    setItems((prevItems) => {
      return prevItems
        .map((item) => {
          // Match by unique identifier
          const itemId = item.product.selectedVariation
            ? `${item.product._id}-${item.product.selectedVariation._id}`
            : item.product._id;
          
          const searchId = variationId
            ? `${productId}-${variationId}`
            : productId;

          if (itemId === searchId) {
            return {
              ...item,
              quantity,
              subtotal: quantity * item.price,
            };
          }
          return item;
        })
        .filter((item) => item.quantity > 0); // Remove items with quantity 0
    });
  };

  const removeItem = (productId, variationId = null) => {
    setItems((prevItems) =>
      prevItems.filter((item) => {
        const itemId = item.product.selectedVariation
          ? `${item.product._id}-${item.product.selectedVariation._id}`
          : item.product._id;
        
        const searchId = variationId
          ? `${productId}-${variationId}`
          : productId;

        return itemId !== searchId;
      })
    );
  };

  const clearCart = async () => {
    setItems([]);
    if (cartId) {
      try {
        await AsyncStorage.removeItem(`cart_${cartId}`);
      } catch (error) {
        console.error("Error clearing cart from storage:", error);
      }
    }
  };

  const getTotals = () => {
    const subtotal = items.reduce((sum, item) => sum + (item.subtotal || 0), 0);
    const taxRate = 0.17; // 17% GST
    const tax = subtotal * taxRate;
    const total = subtotal + tax;
    const itemCount = items.reduce((sum, item) => sum + item.quantity, 0);

    return { subtotal, tax, total, itemCount };
  };

  // Get unique cart items count (considering variations as separate items)
  const getUniqueItemsCount = () => {
    return items.length;
  };

  // Find specific item in cart (including variation)
  const findCartItem = (productId, variationId = null) => {
    return items.find((item) => {
      const itemId = item.product.selectedVariation
        ? `${item.product._id}-${item.product.selectedVariation._id}`
        : item.product._id;
      
      const searchId = variationId
        ? `${productId}-${variationId}`
        : productId;

      return itemId === searchId;
    });
  };

  const value = {
    items,
    isLoading,
    addItem,
    updateItemQuantity,
    removeItem,
    clearCart,
    getTotals,
    getUniqueItemsCount,
    findCartItem,
  };

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
}

export function useCart() {
  const context = useContext(CartContext);
  if (context === undefined) {
    throw new Error("useCart must be used within a CartProvider");
  }
  return context;
}