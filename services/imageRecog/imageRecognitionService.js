// services/imageRecog/imageRecognitionService.js
import * as FileSystem from "expo-file-system";
import * as ImageManipulator from "expo-image-manipulator";
import { API_URL } from "../../constants/ApiConstants";
import { api } from "../api/apiService";

class ImageRecognitionService {
  // Recognize product from image using Gemini API
  async recognizeProduct(imageUri) {
    try {
      // First compress the image to reduce upload size
      const compressedImage = await this.compressImage(imageUri);

      // Create form data for the image upload
      const formData = new FormData();
      formData.append("image", {
        uri: compressedImage,
        name: "product_image.jpg",
        type: "image/jpeg",
      });

      // Send the image to our new product recognition endpoint
      const response = await fetch(`${API_URL}/products/recognize`, {
        method: "POST",
        body: formData,
        headers: {
          "Content-Type": "multipart/form-data",
        },
      });

      // Parse the response
      const data = await response.json();
      
      if (response.ok && data.success) {
        // Check if a product was found
        if (data.product) {
          return {
            success: true,
            product: data.product,
            extractedText: data.extractedText,
            allMatches: data.allMatches || [data.product],
            matchCount: data.matchCount || 1
          };
        } else {
          // Text was extracted, but no matching product was found
          return {
            success: false,
            error: "No matching product found",
            extractedText: data.extractedText,
            matchCount: 0
          };
        }
      } else {
        return {
          success: false,
          error: data.error || "Failed to recognize product",
        };
      }
    } catch (error) {
      console.error("Error recognizing product:", error);
      return {
        success: false,
        error: error.message || "An error occurred during image recognition",
      };
    }
  }

  // Extract text only from product image (if needed separately)
  async extractTextFromImage(imageUri) {
    try {
      // First compress the image to reduce upload size
      const compressedImage = await this.compressImage(imageUri);

      // Create form data for the image upload
      const formData = new FormData();
      formData.append("image", {
        uri: compressedImage,
        name: "product_image.jpg",
        type: "image/jpeg",
      });

      // You can create a separate endpoint just for text extraction if needed
      const response = await fetch(`${API_URL}/products/extract-text`, {
        method: "POST",
        body: formData,
        headers: {
          "Content-Type": "multipart/form-data",
        },
      });

      // Parse the response
      const data = await response.json();
      
      if (response.ok && data.success) {
        return {
          success: true,
          text: data.text
        };
      } else {
        return {
          success: false,
          error: data.error || "Failed to extract text from image",
        };
      }
    } catch (error) {
      console.error("Error extracting text:", error);
      return {
        success: false,
        error: error.message || "An error occurred during text extraction",
      };
    }
  }

  // Helper function to compress image - keeping your existing function
  async compressImage(uri) {
    try {
      const fileInfo = await FileSystem.getInfoAsync(uri);

      // If the image is already small, don't compress
      if (!fileInfo.exists) {
        throw new Error("File does not exist");
      }

      if (fileInfo.size && fileInfo.size < 300000) {
        return uri;
      }

      // Determine the compression quality based on file size
      let quality = 0.8;
      if (fileInfo.size && fileInfo.size > 1000000) {
        quality = 0.5;
      } else if (fileInfo.size && fileInfo.size > 500000) {
        quality = 0.7;
      }

      // Use ImageManipulator for compression
      const result = await ImageManipulator.manipulateAsync(
        uri,
        [], // no operations like resize or rotate
        {
          compress: quality,
          format: ImageManipulator.SaveFormat.JPEG,
        }
      );

      return result.uri;
    } catch (error) {
      console.error("Error compressing image:", error);
      return uri; // Return original URI if compression fails
    }
  }

  // Alternative: Use the api service for calls
  async recognizeProductUsingApiService(imageUri) {
    try {
      // First compress the image to reduce upload size
      const compressedImage = await this.compressImage(imageUri);
      
      // Create form data for the image upload
      const formData = new FormData();
      formData.append("image", {
        uri: compressedImage,
        name: "product_image.jpg",
        type: "image/jpeg",
      });

      // Use a custom axios instance for the file upload
      // Since our api service doesn't natively handle FormData
      const customConfig = {
        headers: {
          'Content-Type': 'multipart/form-data',
        }
      };

      // You'd need to extend your API service to handle FormData, or use fetch directly
      const response = await api.postFormData('/products/recognize', formData, customConfig);
      
      if (response.success) {
        if (response.product) {
          return {
            success: true,
            product: response.product,
            extractedText: response.extractedText,
            allMatches: response.allMatches || [response.product],
            matchCount: response.matchCount || 1
          };
        } else {
          return {
            success: false,
            error: "No matching product found",
            extractedText: response.extractedText,
            matchCount: 0
          };
        }
      } else {
        return {
          success: false,
          error: response.error || "Failed to recognize product",
        };
      }
    } catch (error) {
      console.error("Error recognizing product:", error);
      return {
        success: false,
        error: error.message || "An error occurred during image recognition",
      };
    }
  }
}

export const imageRecognitionService = new ImageRecognitionService();
export default imageRecognitionService;