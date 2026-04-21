import React, { useRef } from 'react';
import {
  View,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Text,
  Alert,
  StatusBar,
  Dimensions,
  Platform
} from 'react-native';
import { useNavigation } from '@react-navigation/native';
import * as MediaLibrary from 'expo-media-library';
import * as Sharing from 'expo-sharing';
import ViewShot from 'react-native-view-shot';
import { ThemedText } from '../components/ThemedText';
import { ThemedView } from '../components/ThemedView';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from "@expo/vector-icons";


export default function OrderReceiptScreen({ route }) {
  const { orderData, items, totals } = route.params;
  const navigation = useNavigation();
  const receiptRef = useRef();

  const formatDate = (date) => {
    try {
      // If date is a string (from ISO format), parse it
      const d = typeof date === 'string' ? new Date(date) : date;
      return `${d.toLocaleDateString()} ${d.toLocaleTimeString()}`;
    } catch (error) {
      console.error("Error formatting date:", error);
      return "Unknown date";
    }
  };

  const handleDownload = async () => {
    try {
      // Request permission to access the media library
      const { status } = await MediaLibrary.requestPermissionsAsync();
      
      if (status !== 'granted') {
        Alert.alert('Permission Denied', 'Permission to access gallery was denied. Cannot save receipt.');
        return;
      }
      
      // Set a small delay to ensure the ViewShot has rendered completely
      setTimeout(async () => {
        try {
          // Capture the receipt view as an image with full quality
          const uri = await receiptRef.current.capture({
            format: "png",
            quality: 1,
            result: "tmpfile"
          });
          
          // Save to gallery
          const asset = await MediaLibrary.createAssetAsync(uri);
          const album = await MediaLibrary.getAlbumAsync('SuperSync POS');
          
          if (album) {
            // If the album exists, add the receipt to it
            await MediaLibrary.addAssetsToAlbumAsync([asset], album, false);
          } else {
            // Create a new album and add the receipt to it
            await MediaLibrary.createAlbumAsync('SuperSync POS', asset, false);
          }
          
          Alert.alert('Success', `Receipt for Order #${orderData.orderId || orderData._id} saved to your gallery`);
        } catch (error) {
          console.error('Error saving receipt to gallery:', error);
          Alert.alert('Error', 'Failed to save receipt to gallery. Please try again.');
        }
      }, 500); // Half-second delay for render completion
    } catch (error) {
      console.error('Error capturing receipt:', error);
      Alert.alert('Error', 'Failed to capture receipt');
    }
  };

  const handleShare = async () => {
    try {
      // Capture the receipt view as an image for better sharing experience
      const uri = await receiptRef.current.capture();
      
      await Sharing.shareAsync(uri, {
        mimeType: 'image/png',
        UTI: 'public.png',
        dialogTitle: 'Share Your Receipt'
      });
    } catch (error) {
      console.error('Error sharing receipt:', error);
      Alert.alert('Error', 'Failed to share receipt');
    }
  };

  return (
    <ThemedView style={styles.container}>
      <StatusBar barStyle="dark-content" />
      <View style={styles.header}>
        <TouchableOpacity style={styles.backButton} onPress={() => navigation.navigate('Main')}>
          <Ionicons name="chevron-back" size={24} color="#7C3AED" />
          <Text style={styles.backButtonText}>Home</Text>
        </TouchableOpacity>
        <ThemedText type="title" style={styles.headerTitle}>Order Receipt</ThemedText>
      </View>

      <ViewShot 
        ref={receiptRef} 
        style={styles.receiptContainer} 
        options={{ 
          format: 'png', 
          quality: 1,
          result: 'tmpfile'
        }}
      >
        <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.receiptContent}>
          <View style={styles.receiptHeader}>
            <LinearGradient
              colors={['#4F46E5', '#7C3AED']}
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 1 }}
              style={styles.storeNameBg}
            >
              <Text style={styles.storeName}>SuperSync POS</Text>
            </LinearGradient>
            <Text style={styles.thankYouText}>Thank you for your purchase!</Text>
            <View style={styles.orderInfo}>
              <View style={styles.orderInfoRow}>
                <Ionicons name="receipt-outline" size={16} color="#7C3AED" />
                <Text style={styles.orderDetail}>Order #: {orderData.orderId || orderData._id}</Text>
              </View>
              <View style={styles.orderInfoRow}>
                <Ionicons name="calendar-outline" size={16} color="#7C3AED" />
                <Text style={styles.orderDetail}>Date: {formatDate(orderData.createdAt || new Date())}</Text>
              </View>
              <View style={styles.orderInfoRow}>
                <Ionicons name="card-outline" size={16} color="#7C3AED" />
                <Text style={styles.orderDetail}>Payment: {orderData.paymentMethod}</Text>
              </View>
            </View>
          </View>

          <View style={styles.divider} />

          <View style={styles.itemsContainer}>
            <ThemedText type="subtitle" style={styles.sectionTitle}>Items</ThemedText>
            {items.map((item) => (
              <View key={`${item.product._id}${item.product.selectedVariation ? `-${item.product.selectedVariation._id}` : ''}`} style={styles.item}>
                <View style={styles.itemInfo}>
                  <Text style={styles.itemName}>
                    {item.product.name}
                    {item.product.selectedVariation && (
                      <Text style={styles.variationName}> ({item.product.selectedVariation.name})</Text>
                    )}
                  </Text>
                  <Text style={styles.itemQuantity}>x{item.quantity}</Text>
                </View>
                <Text style={styles.itemPrice}>₨{item.subtotal.toFixed(2)}</Text>
              </View>
            ))}
          </View>

          <View style={styles.divider} />

          <View style={styles.summaryContainer}>
            <View style={styles.summaryRow}>
              <Text style={styles.summaryLabel}>Subtotal</Text>
              <Text style={styles.summaryValue}>₨{totals.subtotal.toFixed(2)}</Text>
            </View>
            <View style={styles.summaryRow}>
              <Text style={styles.summaryLabel}>Tax (17%)</Text>
              <Text style={styles.summaryValue}>₨{totals.tax.toFixed(2)}</Text>
            </View>
            <View style={styles.totalRow}>
              <Text style={styles.totalLabel}>Total</Text>
              <Text style={styles.totalValue}>₨{totals.total.toFixed(2)}</Text>
            </View>
          </View>

          {orderData.notes && (
            <>
              <View style={styles.divider} />
              <View style={styles.notesContainer}>
                <ThemedText type="subtitle" style={styles.sectionTitle}>Notes</ThemedText>
                <View style={styles.notesBox}>
                  <Text style={styles.notesText}>{orderData.notes}</Text>
                </View>
              </View>
            </>
          )}

          <View style={styles.footerContainer}>
            <Ionicons name="shield-checkmark-outline" size={24} color="#7C3AED" style={styles.footerIcon} />
            <Text style={styles.footerText}>Keep this receipt for your records</Text>
            <Text style={styles.footerEmail}>For any issues, contact support@supersync.com</Text>
          </View>
        </ScrollView>
      </ViewShot>

      <View style={styles.actionButtons}>
        <TouchableOpacity onPress={handleDownload} style={styles.actionButtonWrapper}>
          <LinearGradient
            colors={['#4F46E5', '#7C3AED']}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 1 }}
            style={styles.actionButton}
          >
            <Ionicons name="download-outline" size={18} color="white" style={styles.buttonIcon} />
            <Text style={styles.actionButtonText}>Save Receipt</Text>
          </LinearGradient>
        </TouchableOpacity>
        
        <TouchableOpacity onPress={handleShare} style={styles.actionButtonWrapper}>
          <LinearGradient
            colors={['#F59E0B', '#E11D48']}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 1 }}
            style={styles.actionButton}
          >
            <Ionicons name="share-social-outline" size={18} color="white" style={styles.buttonIcon} />
            <Text style={styles.actionButtonText}>Share</Text>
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
  },
  header: {
    marginTop: 60,
    marginBottom: 24,
  },
  headerTitle: {
    fontSize: 28,
    fontWeight: '700',
    marginTop: 8,
  },
  backButton: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  backButtonText: {
    fontSize: 16,
    color: '#7C3AED',
    fontWeight: '600',
  },
  receiptContainer: {
    flex: 1,
    backgroundColor: 'white',
    borderRadius: 24,
    padding: 24,
    marginBottom: 20,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.1,
    shadowRadius: 24,
    elevation: 4,
  },
  receiptHeader: {
    alignItems: 'center',
    marginBottom: 24,
  },
  storeNameBg: {
    paddingHorizontal: 24,
    paddingVertical: 10,
    borderRadius: 16,
    marginBottom: 16,
  },
  storeName: {
    fontSize: 24,
    fontWeight: '700',
    color: 'white',
  },
  thankYouText: {
    fontSize: 18,
    fontWeight: '600',
    color: '#374151',
    marginBottom: 24,
  },
  orderInfo: {
    width: '100%',
    backgroundColor: 'rgba(124, 58, 237, 0.05)',
    borderRadius: 16,
    padding: 16,
  },
  orderInfoRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 8,
  },
  orderDetail: {
    fontSize: 14,
    color: '#4B5563',
    marginLeft: 8,
  },
  divider: {
    height: 1,
    backgroundColor: '#E5E7EB',
    marginVertical: 24,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: '700',
    marginBottom: 16,
  },
  itemsContainer: {
    marginBottom: 8,
  },
  item: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#F3F4F6',
  },
  itemInfo: {
    flex: 1,
  },
  itemName: {
    fontSize: 16,
    fontWeight: '600',
    color: '#1F2937',
    marginBottom: 4,
  },
  itemQuantity: {
    fontSize: 14,
    color: '#6B7280',
  },
  itemPrice: {
    fontSize: 16,
    fontWeight: '700',
    color: '#7C3AED',
  },
  summaryContainer: {
    marginBottom: 8,
  },
  summaryRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 12,
  },
  summaryLabel: {
    fontSize: 15,
    color: '#6B7280',
  },
  summaryValue: {
    fontSize: 15,
    fontWeight: '500',
    color: '#1F2937',
  },
  totalRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginTop: 8,
    paddingTop: 12,
    borderTopWidth: 1,
    borderTopColor: '#E5E7EB',
  },
  totalLabel: {
    fontSize: 18,
    fontWeight: '700',
    color: '#1F2937',
  },
  totalValue: {
    fontSize: 20,
    fontWeight: '700',
    color: '#7C3AED',
  },
  notesContainer: {
    marginBottom: 24,
  },
  notesBox: {
    backgroundColor: 'rgba(124, 58, 237, 0.05)',
    borderRadius: 16,
    padding: 16,
  },
  notesText: {
    fontSize: 15,
    color: '#4B5563',
    lineHeight: 22,
  },
  footerContainer: {
    marginTop: 16,
    alignItems: 'center',
    paddingBottom: 24,
  },
  footerIcon: {
    marginBottom: 12,
  },
  footerText: {
    fontSize: 14,
    color: '#4B5563',
    textAlign: 'center',
    marginBottom: 4,
  },
  footerEmail: {
    fontSize: 14,
    color: '#7C3AED',
    fontWeight: '500',
  },
  actionButtons: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  actionButtonWrapper: {
    width: '48%',
  },
  actionButton: {
    borderRadius: 16,
    paddingVertical: 14,
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
  },
  buttonIcon: {
    marginRight: 8,
  },
  actionButtonText: {
    color: 'white',
    fontSize: 16,
    fontWeight: '600',
  },
  variationName: {
    fontSize: 14,
    fontWeight: '400',
    color: '#6B7280',
  },
  receiptContent: {
    paddingBottom: 20,
    flexGrow: 1,
  },
}); 