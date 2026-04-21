// components/product/VariationSelector.js
import React, { useState } from 'react';
import {
  View,
  StyleSheet,
  TouchableOpacity,
  Modal,
  ScrollView,
  Text,
} from 'react-native';
import { ThemedText } from '../ThemedText';
import { Ionicons } from '@expo/vector-icons';

export function VariationSelector({ visible, product, onSelect, onClose }) {
  const [selectedVariation, setSelectedVariation] = useState(null);

  const handleSelect = () => {
    if (selectedVariation) {
      onSelect(selectedVariation);
      onClose();
    }
  };

  return (
    <Modal
      animationType="slide"
      transparent={true}
      visible={visible}
      onRequestClose={onClose}
    >
      <View style={styles.modalOverlay}>
        <View style={styles.modalContent}>
          <View style={styles.header}>
            <ThemedText style={styles.title}>Select {product?.name} Variation</ThemedText>
            <TouchableOpacity onPress={onClose}>
              <Ionicons name="close" size={24} color="#666" />
            </TouchableOpacity>
          </View>

          <ScrollView style={styles.variationsList}>
            {product?.variations?.map((variation) => (
              <TouchableOpacity
                key={variation._id}
                style={[
                  styles.variationItem,
                  selectedVariation?._id === variation._id && styles.selectedVariation
                ]}
                onPress={() => setSelectedVariation(variation)}
              >
                <View style={styles.variationInfo}>
                  <ThemedText style={styles.variationName}>{variation.name}</ThemedText>
                  <ThemedText style={styles.variationPrice}>
                    ₨{variation.price.toFixed(2)}
                  </ThemedText>
                  <Text style={styles.stockText}>
                    Stock: {variation.stockQuantity} {product.unit}
                  </Text>
                </View>
                {selectedVariation?._id === variation._id && (
                  <Ionicons name="checkmark-circle" size={24} color="#0284c7" />
                )}
              </TouchableOpacity>
            ))}
          </ScrollView>

          <View style={styles.footer}>
            <TouchableOpacity
              style={[styles.button, styles.cancelButton]}
              onPress={onClose}
            >
              <Text style={styles.cancelButtonText}>Cancel</Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={[styles.button, styles.selectButton, !selectedVariation && styles.disabledButton]}
              onPress={handleSelect}
              disabled={!selectedVariation}
            >
              <Text style={styles.selectButtonText}>Select</Text>
            </TouchableOpacity>
          </View>
        </View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    justifyContent: 'flex-end',
  },
  modalContent: {
    backgroundColor: 'white',
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
    paddingTop: 16,
    maxHeight: '80%',
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingBottom: 16,
    borderBottomWidth: 1,
    borderBottomColor: '#E5E7EB',
  },
  title: {
    fontSize: 18,
    fontWeight: '600',
  },
  variationsList: {
    paddingVertical: 8,
  },
  variationItem: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: 16,
    borderBottomWidth: 1,
    borderBottomColor: '#F3F4F6',
  },
  selectedVariation: {
    backgroundColor: '#F3F4F6',
  },
  variationInfo: {
    flex: 1,
  },
  variationName: {
    fontSize: 16,
    fontWeight: '600',
    marginBottom: 4,
  },
  variationPrice: {
    fontSize: 16,
    color: '#0284c7',
    fontWeight: '500',
    marginBottom: 2,
  },
  stockText: {
    fontSize: 12,
    color: '#6B7280',
  },
  footer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    padding: 16,
    borderTopWidth: 1,
    borderTopColor: '#E5E7EB',
  },
  button: {
    flex: 1,
    paddingVertical: 12,
    borderRadius: 8,
    alignItems: 'center',
    marginHorizontal: 8,
  },
  cancelButton: {
    backgroundColor: '#F3F4F6',
  },
  selectButton: {
    backgroundColor: '#0284c7',
  },
  disabledButton: {
    backgroundColor: '#9CA3AF',
  },
  cancelButtonText: {
    color: '#374151',
    fontSize: 16,
    fontWeight: '600',
  },
  selectButtonText: {
    color: 'white',
    fontSize: 16,
    fontWeight: '600',
  },
});