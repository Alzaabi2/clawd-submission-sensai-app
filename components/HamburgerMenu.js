import React, { useEffect, useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Modal,
  ScrollView,
  Dimensions,
  Animated,
  Alert,
  Easing,
  InteractionManager,
  Linking
} from 'react-native';
import { useThemeColors, useThemeSpacing } from '../theme/Colors';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { useRevenueCat } from './hooks/useRevenueCat';
import { supabase } from '../utils/supabase';

const { width: screenWidth } = Dimensions.get('window');

export default function HamburgerMenu({
  isVisible,
  onClose,
  // navigation,
  user,

  isPremiumUser,
  onLogout,
  onPresentPaywall,
  isCoachMode,
  setIsCoachMode
}) {
  console.log(user)
  console.log('HamburgerMenu rendered, isVisible:', isVisible);
  const colors = useThemeColors();
  const spacing = useThemeSpacing();
  const [subscriptionStatus, setSubscriptionStatus] = useState(null);
  const { showManageSubscriptions, isPremiumUser: revenueCatPremium, simulatePremiumInDev, disableDevModePremium, setIsPremiumUser, presentPaywall } = useRevenueCat();

  // Animation values
  const slideAnim = React.useRef(new Animated.Value(-screenWidth)).current;
  const opacityAnim = React.useRef(new Animated.Value(0)).current;

  useEffect(() => {
    // Set initial values
    slideAnim.setValue(-screenWidth);
    opacityAnim.setValue(0);
  }, []);

  // Fetch user subscription info and handle animation
  useEffect(() => {
    if (isVisible) {
      console.log('Opening menu animation');
      Animated.timing(slideAnim, {
        toValue: 0,
        duration: 250,
        useNativeDriver: true,
        easing: Easing.out(Easing.ease)  // Add easing
      }).start(() => {
        Animated.timing(opacityAnim, {
          toValue: 0.4,
          duration: 150,
          useNativeDriver: true
        }).start();
      });
    } else {
      console.log('Closing menu animation');
      // Closing animation
      Animated.timing(opacityAnim, {
        toValue: 0,
        duration: 150,
        useNativeDriver: true
      }).start(() => {
        Animated.timing(slideAnim, {
          toValue: -screenWidth,
          duration: 250,
          useNativeDriver: true
        }).start();
      });
    }
  }, [isVisible, user]);

  // Mock implementation for subscription status
  // const _fetchSubscriptionStatus = async () => {
  //   try {
  //     // Simulate API delay
  //     setTimeout(() => {
  //       // For testing, you can toggle this to simulate different states
  //       // In real app, this would get data from RevenueCat
  //       const hasSubscription = user?.isPremium || false;
  //       setSubscriptionStatus(hasSubscription ? 'active' : 'inactive');
  //     }, 500);
  //   } catch (error) {
  //     console.error('Error fetching subscription status:', error);
  //     setSubscriptionStatus('error');
  //   }
  // };

  // Regular navigation handler
  // const handleNavigation = (screen) => {
  //   onClose();
  //   navigation.navigate(screen);
  // };

  // Mock implementation for subscription paywall
  const showSubscriptionOptions = () => {
    onClose();

    // Show a simple dialog to simulate subscription options
    Alert.alert(
      "Subscription Options",
      "Choose a subscription plan:",
      [
        { text: "Cancel", style: "cancel" },
        {
          text: "Monthly Plan ($9.99)",
          onPress: () => {
            Alert.alert("Subscription",
              "In a production app, this would process payment for the monthly plan.",
              [{
                text: "OK",
                onPress: () => {
                  // Simulate successful purchase
                  setSubscriptionStatus('active');
                }
              }]
            );
          }
        },
        {
          text: "Annual Plan ($79.99)",
          onPress: () => {
            Alert.alert("Subscription",
              "In a production app, this would process payment for the annual plan.",
              [{
                text: "OK",
                onPress: () => {
                  // Simulate successful purchase
                  setSubscriptionStatus('active');
                }
              }]
            );
          }
        }
      ]
    );
  };

  // Mock implementation for restoring purchases
  const handleRestorePurchases = () => {
    onClose();
    Alert.alert(
      "Restore Purchases",
      "In a production app, this would contact the App Store to restore your purchases.",
      [
        {
          text: "Simulate Successful Restore",
          onPress: () => {
            Alert.alert("Success", "Your purchases have been restored!");
            setSubscriptionStatus('active');
          }
        },
        {
          text: "Simulate Failed Restore",
          onPress: () => {
            Alert.alert("Info", "No previous purchases found");
            setSubscriptionStatus('inactive');
          }
        },
        { text: "Cancel", style: "cancel" }
      ]
    );
  };

  return (
    <Modal
      transparent={true}
      visible={isVisible}
      animationType="fade"
      onRequestClose={onClose}
      statusBarTranslucent={true}
    >
      <View style={styles.overlay}>
        {/* Menu slides in from left side */}
        <Animated.View
          style={[
            styles.menuContainer(colors, spacing),
            { transform: [{ translateX: slideAnim }] }
          ]}
        >
          <View style={styles.header(colors)}>
            <TouchableOpacity style={styles.closeButton} onPress={onClose}>
              <Text style={styles.closeButtonText(colors)}>✕</Text>
            </TouchableOpacity>
            <Text style={styles.headerTitle(colors)}>Menu</Text>
          </View>

          <ScrollView style={styles.menuContent}>
            {/* User Profile Section */}
            <View style={styles.userSection(colors, spacing)}>
              <View style={styles.avatarContainer(colors)}>
                <Text style={styles.avatarText(colors)}>
                  {user?.name ? user.name.charAt(0).toUpperCase() : '?'}
                </Text>
              </View>
              <View style={styles.userInfo}>
                <Text style={styles.userName(colors)}>
                  {user?.name || 'Guest User'}
                </Text>
                <Text style={styles.userEmail(colors)}>
                  {user?.email || 'Sign in to access all features'}
                </Text>
              </View>
            </View>

            {/* Subscription Badge */}
            {subscriptionStatus && (
              <View style={styles.subscriptionBadge(colors, subscriptionStatus)}>
                <Text style={styles.subscriptionText(colors)}>
                  {subscriptionStatus === 'active'
                    ? 'Premium Subscription Active'
                    : 'Free Plan'}
                </Text>
              </View>
            )}

            {/* Menu Items */}
            {/* <TouchableOpacity
              style={styles.menuItem(colors, spacing)}
              onPress={() => handleNavigation('Home')}
            >
              <Text style={styles.menuItemText(colors)}>Home</Text>
            </TouchableOpacity> */}

            {/* <TouchableOpacity
              style={styles.menuItem(colors, spacing)}
              onPress={() => handleNavigation('ScoutCoach')}
            >
              <Text style={styles.menuItemText(colors)}>Coach SensAI</Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={styles.menuItem(colors, spacing)}
              onPress={() => handleNavigation('Account')}
            >
              <Text style={styles.menuItemText(colors)}>Account Settings</Text>
            </TouchableOpacity> */}



            {/* <TouchableOpacity
              style={styles.menuItem(colors, spacing)}
              onPress={() => handleNavigation('SavedTechniques')}
            >
              <Text style={styles.menuItemText(colors)}>Saved Techniques</Text>
            </TouchableOpacity> */}

            {/* Subscription Action Button */}
            <TouchableOpacity
              style={[
                styles.menuItem(colors, spacing),
                !isPremiumUser && { backgroundColor: 'rgba(255, 215, 0, 0.1)' } // Gold tint only for upgrade
              ]}
              onPress={() => {
                if (isPremiumUser) {
                  showManageSubscriptions();
                } else {
                  onClose();
                  // Wait for menu to close before presenting paywall to avoid Modal conflicts
                  setTimeout(() => {
                    InteractionManager.runAfterInteractions(() => {
                      if (onPresentPaywall) {
                        onPresentPaywall();
                      } else {
                        Alert.alert('Error', 'Paywall not available');
                      }
                    });
                  }, 1000);
                }
              }}
            >
              <Text style={[
                styles.menuItemText(colors),
                !isPremiumUser && { color: '#FFD700', fontWeight: 'bold' }
              ]}>
                {isPremiumUser ? 'Manage Subscription' : 'Upgrade to Pro+'}
              </Text>
            </TouchableOpacity>
            {/* Coach Mode Toggle */}
            <TouchableOpacity
              style={styles.menuItem(colors, spacing)}
              onPress={() => setIsCoachMode && setIsCoachMode(!isCoachMode)}
            >
              <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', width: '100%' }}>
                <Text style={styles.menuItemText(colors)}>Coach Mode</Text>
                <Text style={{ color: isCoachMode ? colors.primary : colors.secondaryText, fontWeight: '600' }}>
                  {isCoachMode ? 'ON' : 'OFF'}
                </Text>
              </View>
            </TouchableOpacity>

            {/* Legal Links */}
            <TouchableOpacity
              style={styles.menuItem(colors, spacing)}
              onPress={() => Linking.openURL('https://submissionsensai.com/privacy-policy-2/#:~:text=2.%20Terms%20of%20Service')}
            >
              <Text style={styles.menuItemText(colors)}>Terms of Use</Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={styles.menuItem(colors, spacing)}
              onPress={() => Linking.openURL('https://submissionsensai.com/privacy-policy-2/')}
            >
              <Text style={styles.menuItemText(colors)}>Privacy Policy</Text>
            </TouchableOpacity>

            {/* Dev Mode Section - Only show in development */}
            {/* eslint-disable-next-line no-undef */}
            {typeof __DEV__ !== 'undefined' && __DEV__ && (
              <View style={styles.section}>
                <Text style={[styles.sectionTitle, { color: colors.secondaryText, marginBottom: 15 }]}>
                  Development
                </Text>
                
                {/* Dev Premium Toggle */}
                <TouchableOpacity
                  style={styles.menuItem(colors, spacing)}
                  onPress={() => {
                    // Use the prop if available, otherwise use the hook value
                    const currentPremiumStatus = isPremiumUser !== undefined ? isPremiumUser : revenueCatPremium;
                    if (currentPremiumStatus) {
                      // Turn off premium
                      if (disableDevModePremium) {
                        disableDevModePremium();
                      } else if (setIsPremiumUser) {
                        setIsPremiumUser(false);
                      }
                      Alert.alert('Dev Mode', 'Premium subscription disabled');
                    } else {
                      // Turn on premium
                      if (simulatePremiumInDev) {
                        simulatePremiumInDev();
                        Alert.alert('Dev Mode', 'Premium subscription enabled');
                      }
                    }
                  }}
                >
                  <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', width: '100%' }}>
                    <Text style={styles.menuItemText(colors)}>🎭 Simulate Premium</Text>
                    <Text style={{ 
                      color: (isPremiumUser !== undefined ? isPremiumUser : revenueCatPremium) ? '#4CAF50' : colors.secondaryText, 
                      fontWeight: '600' 
                    }}>
                      {(isPremiumUser !== undefined ? isPremiumUser : revenueCatPremium) ? 'ON' : 'OFF'}
                    </Text>
                  </View>
                </TouchableOpacity>

                {/* Test Paywall Button */}
                <TouchableOpacity
                  style={styles.menuItem(colors, spacing)}
                  onPress={() => {
                     onClose();
                     setTimeout(() => {
                        presentPaywall();
                     }, 1000);
                  }}
                >
                  <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', width: '100%' }}>
                    <Text style={styles.menuItemText(colors)}>💰 Test Paywall</Text>
                    <Text style={{ color: colors.primary, fontWeight: '600' }}>OPEN</Text>
                  </View>
                </TouchableOpacity>
              </View>
            )}
            {/* Sign Out Button */}
            {user?.id && (
              <>
                <TouchableOpacity
                  style={styles.signOutButton(colors, spacing)}
                  onPress={() => {
                    onClose();
                    onLogout();
                    // Handle sign out logic
                  }}
                >
                  <Text style={styles.signOutText(colors)}>Sign Out</Text>
                </TouchableOpacity>

                <TouchableOpacity
                  style={styles.deleteAccountButton(colors, spacing)}
                  onPress={() => {
                    onClose();
                    Alert.alert(
                      'Delete Account',
                      'Are you sure you want to delete your account? This action cannot be undone. All your data will be permanently deleted.',
                      [
                        {
                          text: 'Cancel',
                          style: 'cancel',
                        },
                        {
                          text: 'Delete',
                          style: 'destructive',
                          onPress: async () => {
                            try {
                              const userId = user?.id;
                              if (!userId) {
                                Alert.alert('Error', 'No user found to delete.');
                                return;
                              }

                              // Delete user data from database tables
                              // Delete training logs
                              const { error: trainingLogsError } = await supabase
                                .from('training_logs')
                                .delete()
                                .eq('user_id', userId);
                              
                              if (trainingLogsError) {
                                console.error('Error deleting training logs:', trainingLogsError);
                              }

                              // Delete techniques
                              const { error: techniquesError } = await supabase
                                .from('techniques')
                                .delete()
                                .eq('user_id', userId);
                              
                              if (techniquesError) {
                                console.error('Error deleting techniques:', techniquesError);
                              }

                              // Clear all local storage data
                              try {
                                await AsyncStorage.multiRemove([
                                  'savedTechniques',
                                  'chatSessionId',
                                  'scoutChatSessionId',
                                ]);
                                // Also clear everything as a fallback
                                await AsyncStorage.clear();
                              } catch (storageError) {
                                console.error('Error clearing local storage:', storageError);
                              }

                              // Sign out from Supabase (this will clear the session)
                              const { error: signOutError } = await supabase.auth.signOut();
                              
                              if (signOutError) {
                                console.error('Error signing out:', signOutError);
                              }
                              
                              // Call logout handler to update app state
                              onLogout();
                              
                              Alert.alert(
                                'Account Deleted',
                                'Your account data has been deleted and you have been signed out.',
                                [{ text: 'OK' }]
                              );
                            } catch (error) {
                              console.error('Error deleting account:', error);
                              Alert.alert(
                                'Error',
                                'Failed to delete account. Please try again or contact support.',
                                [{ text: 'OK' }]
                              );
                            }
                          },
                        },
                      ]
                    );
                  }}
                >
                  <Text style={styles.deleteAccountText(colors)}>Delete Account</Text>
                </TouchableOpacity>
              </>
            )}
          </ScrollView>
        </Animated.View>

        {/* Animated background opacity */}
        <Animated.View
          style={[
            styles.dismissArea,
            { opacity: opacityAnim }
          ]}
        >
          <TouchableOpacity
            style={styles.touchableArea}
            activeOpacity={1}
            onPress={onClose}
          />
        </Animated.View>
      </View>
    </Modal>
  );
}

export function HamburgerButton({ isMenuVisible, setIsMenuVisible }) {
  return (
    <View>
      <TouchableOpacity
        style={{
          position: 'absolute',
          top: 60,
          left: 20,
          zIndex: 100,
          width: 35,
          height: 30,
          justifyContent: 'space-around',
          backgroundColor: 'rgba(179, 41, 34, 0.2)', // Red theme
          borderRadius: 6,
          paddingVertical: 6,
          paddingHorizontal: 5,
        }}
        onPress={() => {
          console.log('🍔 Hamburger menu opening');
          setIsMenuVisible(true);
        }}
      >
        <View style={{ width: 22, height: 2.5, backgroundColor: '#B32922', borderRadius: 1 }} />
        <View style={{ width: 22, height: 2.5, backgroundColor: '#B32922', borderRadius: 1 }} />
        <View style={{ width: 22, height: 2.5, backgroundColor: '#B32922', borderRadius: 1 }} />
      </TouchableOpacity>


    </View>
  );
}

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    flexDirection: 'row',
  },
  dismissArea: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: 'rgb(0, 0, 0)',
    zIndex: 1, // Lower than menuContainer
  },
  touchableArea: {
    width: '100%',
    height: '100%',
  },
  menuContainer: (colors, _spacing) => ({
    width: screenWidth * 0.75,
    height: '100%', // Add this line
    backgroundColor: colors.background,
    shadowColor: '#000',
    shadowOffset: { width: 2, height: 0 },
    shadowOpacity: 0.25,
    shadowRadius: 5,
    elevation: 5,
    borderTopRightRadius: 10,
    borderBottomRightRadius: 10,
    position: 'absolute', // Try adding this
    left: 0, // Try adding this
    top: 0, // Try adding this
    zIndex: 999, // Try adding this
  }),
  header: (colors) => ({
    height: 90,
    borderBottomWidth: 1,
    borderBottomColor: colors.muted,
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 15,
    paddingTop: 40,
    justifyContent: 'center',
  }),
  headerTitle: (colors) => ({
    fontSize: 18,
    fontWeight: '600',
    color: colors.text,
    flex: 1,
    textAlign: 'center',
  }),
  closeButton: {
    padding: 10,
    position: 'absolute',
    left: 10,
    top: 45,
    zIndex: 10,
  },
  closeButtonText: (colors) => ({
    fontSize: 20,
    color: colors.secondaryText,
  }),
  menuContent: {
    flex: 1,
  },
  userSection: (colors, spacing) => ({
    padding: spacing.md,
    flexDirection: 'row',
    alignItems: 'center',
    borderBottomWidth: 1,
    borderBottomColor: colors.muted,
  }),
  avatarContainer: (colors) => ({
    width: 50,
    height: 50,
    borderRadius: 25,
    backgroundColor: colors.primary,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 15,
  }),
  avatarText: (_colors) => ({
    fontSize: 22,
    fontWeight: 'bold',
    color: '#fff',
  }),
  userInfo: {
    flex: 1,
  },
  userName: (colors) => ({
    fontSize: 18,
    fontWeight: '600',
    color: colors.text,
    marginBottom: 2,
  }),
  userEmail: (colors) => ({
    fontSize: 14,
    color: colors.secondaryText,
  }),
  subscriptionBadge: (colors, status) => ({
    margin: 15,
    padding: 8,
    borderRadius: 5,
    backgroundColor: status === 'active' ? '#4CAF50' : colors.muted,
    alignItems: 'center',
  }),
  subscriptionText: (_colors) => ({
    color: '#FFFFFF',
    fontSize: 14,
    fontWeight: '600',
  }),
  menuItem: (colors, spacing) => ({
    paddingVertical: spacing.sm,
    paddingHorizontal: spacing.md,
    borderBottomWidth: 1,
    borderBottomColor: colors.muted,
  }),
  menuItemText: (colors) => ({
    fontSize: 16,
    color: colors.text,
  }),
  signOutButton: (colors, spacing) => ({
    margin: spacing.md,
    marginBottom: spacing.sm,
    padding: spacing.sm,
    borderRadius: spacing.sm,
    backgroundColor: 'rgba(255, 59, 48, 0.1)',
    alignItems: 'center',
  }),
  signOutText: (_colors) => ({
    color: '#FF3B30',
    fontWeight: '600',
  }),
  deleteAccountButton: (colors, spacing) => ({
    margin: spacing.md,
    marginTop: 0,
    padding: spacing.sm,
    borderRadius: spacing.sm,
    backgroundColor: 'rgba(142, 142, 147, 0.1)',
    alignItems: 'center',
  }),
  deleteAccountText: (_colors) => ({
    color: '#8E8E93',
    fontWeight: '600',
  }),
  section: {
    marginBottom: 25,
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: '600',
    marginBottom: 10,
    textTransform: 'uppercase',
    letterSpacing: 1,
  },
  statusContainer: {
    padding: 12,
    borderRadius: 8,
    marginBottom: 8,
  },
  statusText: {
    fontSize: 14,
    textAlign: 'center',
  },
  devControls: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    gap: 10,
  },
  devButton: {
    flex: 1,
    padding: 10,
    borderRadius: 6,
    alignItems: 'center',
  },
  devButtonText: {
    color: 'white',
    fontSize: 12,
    fontWeight: 'bold',
  },
});
