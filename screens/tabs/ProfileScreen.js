// screens/tabs/ProfileScreen.js
import React from 'react';
import { View, StyleSheet, TouchableOpacity, Text, Alert, StatusBar } from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { ThemedText } from '../../components/ThemedText';
import { ThemedView } from '../../components/ThemedView';
import { useAuth } from '../../contexts/AuthContext';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from "@expo/vector-icons";


export default function ProfileScreen() {
  const { user, isGuest, logout } = useAuth();
  const navigation = useNavigation();

  const handleLogout = () => {
    Alert.alert(
      'Logout',
      'Are you sure you want to logout?',
      [
        { text: 'Cancel', style: 'cancel' },
        { 
          text: 'Logout', 
          style: 'destructive', 
          onPress: async () => {
            await logout();
          }
        },
      ]
    );
  };

  const loginOrRegister = () => {
    navigation.navigate('Auth');
  };

  return (
    <ThemedView style={styles.container}>
      <StatusBar barStyle="dark-content" />
      <View style={styles.header}>
        <ThemedText type="title" style={styles.headerTitle}>Profile</ThemedText>
      </View>

      <View style={styles.profileCard}>
        <LinearGradient
          colors={['#4F46E5', '#7C3AED']}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 1 }}
          style={styles.avatarPlaceholder}
        >
          <ThemedText style={styles.avatarText}>
            {isGuest ? 'G' : user?.name?.charAt(0).toUpperCase()}
          </ThemedText>
        </LinearGradient>
        <ThemedText type="subtitle" style={styles.name}>
          {isGuest ? 'Guest User' : user?.name}
        </ThemedText>
        {!isGuest && user?.email && (
          <ThemedText style={styles.email}>{user.email}</ThemedText>
        )}
      </View>

      {isGuest ? (
        <View style={styles.actionCard}>
          <View style={styles.actionTextContainer}>
            <Ionicons name="person-add-outline" size={24} color="#7C3AED" style={styles.actionIcon} />
            <View style={styles.actionTextWrapper}>
              <ThemedText style={styles.actionTitle}>Sign in to your account</ThemedText>
              <ThemedText style={styles.actionDescription}>
                Create an account or sign in to save your cart and order history
              </ThemedText>
            </View>
          </View>
          <TouchableOpacity onPress={loginOrRegister}>
            <LinearGradient
              colors={['#4F46E5', '#7C3AED']}
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 1 }}
              style={styles.actionButton}
            >
              <Text style={styles.actionButtonText}>Login / Register</Text>
            </LinearGradient>
          </TouchableOpacity>
        </View>
      ) : (
        <View style={styles.menuSection}>
          <TouchableOpacity style={styles.menuItem} onPress={() => navigation.navigate('Orders')}>
            <Ionicons name="time-outline" size={22} color="#7C3AED" />
            <ThemedText style={styles.menuText}>Order History</ThemedText>
            <Ionicons name="chevron-forward" size={20} color="#9CA3AF" style={styles.menuIcon} />
          </TouchableOpacity>
          
          <TouchableOpacity style={styles.menuItem} onPress={() => navigation.navigate('Settings')}>
            <Ionicons name="settings-outline" size={22} color="#7C3AED" />
            <ThemedText style={styles.menuText}>Account Settings</ThemedText>
            <Ionicons name="chevron-forward" size={20} color="#9CA3AF" style={styles.menuIcon} />
          </TouchableOpacity>
          
          <TouchableOpacity style={styles.menuItem}>
            <Ionicons name="help-circle-outline" size={22} color="#7C3AED" />
            <ThemedText style={styles.menuText}>Help & Support</ThemedText>
            <ThemedText style={styles.contactText}>support@supersync.com</ThemedText>
          </TouchableOpacity>
        </View>
      )}

      {!isGuest && (
        <TouchableOpacity onPress={handleLogout}>
          <LinearGradient
            colors={['#FCA5A5', '#EF4444']}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 0 }}
            style={styles.logoutButton}
          >
            <Ionicons name="log-out-outline" size={20} color="white" style={styles.logoutIcon} />
            <Text style={styles.logoutButtonText}>Logout</Text>
          </LinearGradient>
        </TouchableOpacity>
      )}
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
    marginBottom: 32,
  },
  headerTitle: {
    fontSize: 28,
    fontWeight: '700',
  },
  profileCard: {
    backgroundColor: 'white',
    borderRadius: 24,
    padding: 24,
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.1,
    shadowRadius: 24,
    elevation: 4,
    marginBottom: 24,
  },
  avatarPlaceholder: {
    width: 96,
    height: 96,
    borderRadius: 48,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 20,
  },
  avatarText: {
    color: 'white',
    fontSize: 36,
    fontWeight: 'bold',
  },
  name: {
    marginBottom: 8,
    textAlign: 'center',
    fontSize: 20,
    fontWeight: '700',
  },
  email: {
    color: '#6B7280',
    textAlign: 'center',
    fontSize: 15,
  },
  actionCard: {
    backgroundColor: 'white',
    borderRadius: 24,
    padding: 24,
    marginBottom: 24,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.1,
    shadowRadius: 24,
    elevation: 4,
  },
  actionTextContainer: {
    flexDirection: 'row',
    marginBottom: 20,
  },
  actionTextWrapper: {
    flex: 1,
  },
  actionIcon: {
    marginRight: 16,
    marginTop: 2,
  },
  actionTitle: {
    fontWeight: '700',
    fontSize: 18,
    marginBottom: 8,
  },
  actionDescription: {
    color: '#6B7280',
    fontSize: 15,
    lineHeight: 22,
    flexWrap: 'wrap',
  },
  actionButton: {
    borderRadius: 16,
    paddingVertical: 14,
    alignItems: 'center',
    marginTop: 8,
  },
  actionButtonText: {
    color: 'white',
    fontSize: 16,
    fontWeight: '700',
  },
  menuSection: {
    backgroundColor: 'white',
    borderRadius: 24,
    overflow: 'hidden',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.1,
    shadowRadius: 24,
    elevation: 4,
    marginBottom: 32,
  },
  menuItem: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 16,
    paddingHorizontal: 20,
    borderBottomWidth: 1,
    borderBottomColor: '#F3F4F6',
  },
  menuText: {
    fontSize: 16,
    fontWeight: '500',
    marginLeft: 16,
    flex: 1,
  },
  menuIcon: {
    marginLeft: 'auto',
  },
  logoutButton: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    borderRadius: 16,
    paddingVertical: 14,
  },
  logoutIcon: {
    marginRight: 8,
  },
  logoutButtonText: {
    color: 'white',
    fontSize: 16,
    fontWeight: '700',
  },
  contactText: {
    color: '#6B7280',
    fontSize: 15,
  },
});