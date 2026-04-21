// contexts/ProductContext.js
import React, { createContext, useContext, useState } from "react";
import { api } from "../services/api/apiService";
import { imageRecognitionService } from "../services/imageRecog/imageRecognitionService";

const ProductContext = createContext(undefined);

export function ProductProvider({ children }) {
  const [recentProducts, setRecentProducts] = useState([]);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState(null);

  // Get product by ID
  const getProductById = async (productId) => {
    setIsLoading(true);
    setError(null);

    try {
      const response = await api.get(`/products/${productId}`);

      if (response.success) {
        // Add to recent products cache
        updateRecentProducts(response.data);
        return response.data;
      } else {
        setError(response.error || "Failed to fetch product");
        return null;
      }
    } catch (error) {
      setError(error.message || "An error occurred while fetching the product");
      return null;
    } finally {
      setIsLoading(false);
    }
  };

  // Get product by barcode - Updated to handle variations
  const getProductByBarcode = async (barcode) => {
    setIsLoading(true);
    setError(null);

    try {
      const response = await api.get(`/products/barcode/${barcode}`);

      if (response.success) {
        // Check if the response contains variation information
        let productData = response.data;

        // If the barcode matched a specific variation, structure the response accordingly
        if (response.data.selectedVariation) {
          productData = {
            ...response.data.product,
            selectedVariation: response.data.selectedVariation,
            variationId: response.data.selectedVariation._id,
            variationName: response.data.selectedVariation.name,
          };
        }

        // Add to recent products cache
        updateRecentProducts(productData);
        return productData;
      } else {
        setError(response.error || "Failed to fetch product");
        return null;
      }
    } catch (error) {
      setError(error.message || "An error occurred while fetching the product");
      return null;
    } finally {
      setIsLoading(false);
    }
  };

  // Get product by image - Updated for variations
  const getProductByImage = async (imageUri) => {
    setIsLoading(true);
    setError(null);

    try {
      // Send image to the enhanced recognition service
      const recognitionResult = await imageRecognitionService.recognizeProduct(
        imageUri
      );

      if (recognitionResult.success) {
        // If the recognition service returned a product directly
        if (recognitionResult.product) {
          // Process the product data to include variation information
          let productData = recognitionResult.product;

          // Check if a specific variation was identified
          if (recognitionResult.product.selectedVariation) {
            productData = {
              ...recognitionResult.product,
              selectedVariation: recognitionResult.product.selectedVariation,
              requiresVariationSelection: false,
            };
          } else if (
            recognitionResult.product.hasVariations &&
            recognitionResult.requiresVariationSelection
          ) {
            productData = {
              ...recognitionResult.product,
              requiresVariationSelection: true,
            };
          }

          // Add to recent products cache
          updateRecentProducts(productData);

          // Return enhanced result with product and variation information
          return {
            success: true,
            product: productData,
            extractedText: recognitionResult.extractedText || null,
            detectedSize: recognitionResult.detectedSize || null,
            requiresVariationSelection:
              recognitionResult.requiresVariationSelection || false,
            allMatches: recognitionResult.allMatches || [productData],
            matchCount: recognitionResult.matchCount || 1,
          };
        }
        // If barcode was found in image - legacy support
        else if (recognitionResult.barcode) {
          const product = await getProductByBarcode(recognitionResult.barcode);
          if (product) {
            return {
              success: true,
              product: product,
              extractedText: recognitionResult.extractedText || null,
              requiresVariationSelection:
                product.hasVariations && !product.selectedVariation,
            };
          }
        }
        // If product ID was found directly - legacy support
        else if (recognitionResult.productId) {
          const product = await getProductById(recognitionResult.productId);
          if (product) {
            return {
              success: true,
              product: product,
              extractedText: recognitionResult.extractedText || null,
              requiresVariationSelection: product.hasVariations,
            };
          }
        }

        // If we got here, we have extracted text but no matching product
        if (recognitionResult.extractedText) {
          setError("No matching product found for the extracted text");
          return {
            success: false,
            extractedText: recognitionResult.extractedText,
            detectedSize: recognitionResult.detectedSize || null,
            error: "No matching product found",
            matchCount: 0,
          };
        } else {
          setError("Product not recognized");
          return {
            success: false,
            error: "Product not recognized",
            extractedText: null,
          };
        }
      } else {
        // Recognition failed for some reason
        setError(recognitionResult.error || "Failed to recognize product");
        return {
          success: false,
          error: recognitionResult.error || "Failed to recognize product",
          extractedText: recognitionResult.extractedText || null,
          detectedSize: recognitionResult.detectedSize || null,
        };
      }
    } catch (error) {
      console.error("Error in getProductByImage:", error);
      setError(error.message || "An error occurred during image recognition");
      return {
        success: false,
        error: error.message || "An error occurred during image recognition",
        extractedText: null,
      };
    } finally {
      setIsLoading(false);
    }
  };

  // Search products
  const searchProducts = async (query) => {
    setIsLoading(true);
    setError(null);

    try {
      const response = await api.get("/products", {
        name: query,
      });

      if (response.success) {
        // Process products to include variation information
        const processedProducts = response.data.map((product) => {
          if (product.hasVariations && product.variations?.length > 0) {
            // Add price range information for display
            const prices = product.variations.map((v) => v.price);
            const minPrice = Math.min(...prices);
            const maxPrice = Math.max(...prices);

            return {
              ...product,
              priceRange: {
                min: minPrice,
                max: maxPrice,
              },
            };
          }
          return product;
        });

        return processedProducts;
      } else {
        setError(response.error || "Failed to search products");
        return [];
      }
    } catch (error) {
      setError(error.message || "An error occurred while searching products");
      return [];
    } finally {
      setIsLoading(false);
    }
  };

  // Update recent products cache
  const updateRecentProducts = (product) => {
    if (!product || !product._id) return; // Guard clause for invalid products

    setRecentProducts((prevProducts) => {
      // Create a unique identifier for products with variations
      const getProductIdentifier = (p) => {
        if (p.selectedVariation) {
          return `${p._id}-${p.selectedVariation._id}`;
        }
        return p._id;
      };

      const newProductId = getProductIdentifier(product);

      // Remove product if it already exists in the cache
      const filteredProducts = prevProducts.filter(
        (p) => getProductIdentifier(p) !== newProductId
      );

      // Add product to the beginning of the array (most recent)
      // Make sure to keep the full product structure including variations
      const productToCache = {
        ...product,
        // Ensure variations array is preserved
        variations: product.variations || [],
        // Preserve hasVariations flag
        hasVariations: product.hasVariations || false,
      };

      return [productToCache, ...filteredProducts].slice(0, 10);
    });
  };

  const value = {
    recentProducts,
    isLoading,
    error,
    getProductById,
    getProductByBarcode,
    getProductByImage,
    searchProducts,
  };

  return (
    <ProductContext.Provider value={value}>{children}</ProductContext.Provider>
  );
}

export function useProduct() {
  const context = useContext(ProductContext);
  if (context === undefined) {
    throw new Error("useProduct must be used within a ProductProvider");
  }
  return context;
}
