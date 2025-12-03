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
  Easing
} from 'react-native';
import { useThemeColors, useThemeSpacing } from '../theme/Colors';
import AsyncStorage from '@react-native-async-storage/async-storage';
import  RevenueCatUI, { PAYWALL_RESULT } from 'react-native-purchases-ui';
import Purchases from 'react-native-purchases';


const { width: screenWidth } = Dimensions.get('window');


export default function HamburgerMenu({
  isVisible,
  onClose,
  navigation,
  user,
  isDevMode,
  toggleDevMode,
  freeResponsesUsed,
  freeResponseLimit,
  simulatePremiumPurchase,
  resetDevLimits,
  isPremiumUser,
  onLogout
}) {
  console.log(user)
  console.log('HamburgerMenu rendered, isVisible:', isVisible);
  const colors = useThemeColors();
  const spacing = useThemeSpacing();
  const [subscriptionStatus, setSubscriptionStatus] = useState(null);
  const simulateRevenueCatPurchase = async () => {
    try {
      console.log("=== STARTING PURCHASE FLOW ===");
      console.log("1. Fetching customer info...");
      
      const customerInfo = await Purchases.getCustomerInfo();
      console.log("Customer info:", JSON.stringify(customerInfo, null, 2));
      
      console.log("2. Fetching offerings...");
      const offerings = await Purchases.getOfferings();
      
      console.log("3. Offerings response:");
      console.log("   - Current offering:", offerings.current);
      console.log("   - All offerings:", Object.keys(offerings.all));
      console.log("   - Full offerings:", JSON.stringify(offerings, null, 2));
      
      // Add more detailed logging
      if (offerings.all && Object.keys(offerings.all).length > 0) {
        Object.keys(offerings.all).forEach(key => {
          const offering = offerings.all[key];
          console.log(`   - Offering '${key}':`, {
            identifier: offering.identifier,
            serverDescription: offering.serverDescription,
            availablePackages: offering.availablePackages?.length || 0,
            packages: offering.availablePackages?.map(pkg => ({
              identifier: pkg.identifier,
              packageType: pkg.packageType,
              product: {
                identifier: pkg.product.identifier,
                title: pkg.product.title,
                description: pkg.product.description,
                price: pkg.product.priceString,
              }
            }))
          });
        });
      }
      
      if (offerings.current !== null && offerings.current.availablePackages.length > 0) {
        console.log("4. Available packages found!");
        const packageToPurchase = offerings.current.availablePackages[0];
        console.log("   - Attempting purchase:", {
          packageIdentifier: packageToPurchase.identifier,
          productIdentifier: packageToPurchase.product.identifier,
          price: packageToPurchase.product.priceString,
        });
        
        const purchaseResult = await Purchases.purchasePackage(packageToPurchase);
        console.log("5. Purchase result:", JSON.stringify(purchaseResult, null, 2));
        
        if (purchaseResult.customerInfo.entitlements.active['pro']) {
          setSubscriptionStatus('active');
          Alert.alert("Purchase Successful", "You now have a premium subscription!");
        }
      } else {
        console.error("❌ NO OFFERINGS FOUND");
        console.error("   - Current offering is:", offerings.current);
        console.error("   - All offerings keys:", Object.keys(offerings.all));
        
        Alert.alert(
          "Configuration Issue", 
          "The product 'ssai_499_1m' couldn't be loaded from the StoreKit Configuration file. Please ensure:\n\n1. The StoreKit file is linked in Xcode scheme\n2. The product ID matches exactly\n3. The app was rebuilt after linking"
        );
      }
    } catch (e) {
      console.error("❌ PURCHASE ERROR:", e);
      console.error("   - Error name:", e.name);
      console.error("   - Error message:", e.message);
      console.error("   - Error code:", e.code);
      console.error("   - User cancelled:", e.userCancelled);
      console.error("   - Full error:", JSON.stringify(e, null, 2));
      
      if (!e.userCancelled) {
        Alert.alert("Purchase Error", e.message || "An error occurred during purchase.");
      }
    }
  };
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

            {/* Modified to use mock implementation */}
            <TouchableOpacity
              style={styles.menuItem(colors, spacing)}
              onPress={showSubscriptionOptions}
            >
              <Text style={styles.menuItemText(colors)}>Manage Subscription</Text>
            </TouchableOpacity>
            <TouchableOpacity
  style={styles.menuItem(colors, spacing)}
  onPress={simulateRevenueCatPurchase}
>
  <Text style={styles.menuItemText(colors)}>Simulate RevenueCat Purchase</Text>
</TouchableOpacity>

            {/* <TouchableOpacity
              style={styles.menuItem(colors, spacing)}
              onPress={() => handleNavigation('SavedTechniques')}
            >
              <Text style={styles.menuItemText(colors)}>Saved Techniques</Text>
            </TouchableOpacity> */}

            {/* Modified to use mock implementation */}
            <TouchableOpacity
              style={styles.menuItem(colors, spacing)}
              onPress={handleRestorePurchases}
            >
              <Text style={styles.menuItemText(colors)}>Restore Purchases</Text>
            </TouchableOpacity>

            {/* Dev Mode Section - Only show in development */}
            {/* eslint-disable-next-line no-undef */}
            {typeof __DEV__ !== 'undefined' && __DEV__ && (
              <View style={styles.section}>
                <Text style={[styles.sectionTitle, { color: colors.secondaryText }]}>
                  Development
                </Text>

                <TouchableOpacity
                  style={[
                    styles.menuItem(colors, spacing),
                    { backgroundColor: isDevMode ? '#ff6b6b' : colors.card }
                  ]}
                  onPress={toggleDevMode}
                >
                  <Text style={[
                    styles.menuItemText(colors),
                    { color: isDevMode ? 'white' : colors.text }
                  ]}>
                    Dev Toggle {isDevMode ? 'ON' : 'OFF'}
                  </Text>
                </TouchableOpacity>

                {isDevMode && (
                  <>
                    <View style={[styles.statusContainer, { backgroundColor: colors.card }]}>
                      <Text style={[styles.statusText, { color: colors.secondaryText }]}>
                        Free responses: {freeResponsesUsed}/{freeResponseLimit}
                      </Text>
                      {isPremiumUser && (
                        <Text style={[styles.statusText, { color: colors.primary }]}>
                          Premium Active (Unlimited)
                        </Text>
                      )}
                    </View>

                    <View style={styles.devControls}>
                      <TouchableOpacity
                        style={[styles.devButton, { backgroundColor: '#28a745' }]}
                        onPress={simulatePremiumPurchase}
                      >
                        <Text style={styles.devButtonText}>Simulate Premium</Text>
                      </TouchableOpacity>

                      <TouchableOpacity
                        style={[styles.devButton, { backgroundColor: '#dc3545' }]}
                        onPress={resetDevLimits}
                      >
                        <Text style={styles.devButtonText}>Reset Limits</Text>
                      </TouchableOpacity>
                    </View>
                  </>
                )}
              </View>
            )}
            <TouchableOpacity
  style={styles.menuItem(colors, spacing)}
  onPress={() => {
    onClose();
    if (navigation) {
      navigation.navigate('VideoUnderstanding');
    } else {
      console.warn('Navigation prop not found!');
    }
  }}
>
  <Text style={styles.menuItemText(colors)}>Video Understanding</Text>
</TouchableOpacity>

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
                      'Are you sure you want to delete your account?',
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
                              // Clear all local storage data
                              await AsyncStorage.multiRemove([
                                'savedTechniques',
                                'chatSessionId',
                                'scoutChatSessionId',
                              ]);
                              // Also clear everything as a fallback
                              await AsyncStorage.clear();
                            } catch (error) {
                              console.error('Error clearing local storage:', error);
                            }
                            // Sign out
                            onLogout();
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

export function HamburgerButton({ isMenuVisible, 
  devModeValues, 
  setIsMenuVisible,
  navigation
 }) {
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

      {/* ✅ SETTINGS MODAL WITH SAFE ACCESS */}
      <Modal
        visible={isMenuVisible}
        transparent={true}
        animationType="slide"
        onRequestClose={() => setIsMenuVisible(false)}
      >
        <View style={{
          flex: 1,
          backgroundColor: 'rgba(0,0,0,0.5)',
          justifyContent: 'center',
          alignItems: 'center'
        }}>
          <View style={{
            backgroundColor: 'white',
            padding: 30,
            borderRadius: 10,
            width: '80%'
          }}>
            <Text style={{ fontSize: 20, fontWeight: 'bold', marginBottom: 20, textAlign: 'center' }}>
              Settings
            </Text>

            <TouchableOpacity
              style={{ padding: 15, borderBottomWidth: 1, borderBottomColor: '#eee' }}
              onPress={() => {
                if (devModeValues?.toggleDevMode) {
                  devModeValues.toggleDevMode();
                }
                setIsMenuVisible(false);
              }}
            >
              <Text style={{ fontSize: 16 }}>
                Dev Mode: {devModeValues?.isDevMode
                  ? `🟢 ON (Testing: ${devModeValues?.freeResponsesUsed || 0}/${devModeValues?.FREE_RESPONSE_LIMIT || 3} used)`
                  : '🔴 OFF (Production: Unlimited)'
                }
              </Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={{ backgroundColor: '#B32922', padding: 15, borderRadius: 8, marginTop: 20 }} // Red theme
              onPress={() => setIsMenuVisible(false)}
            >
              <Text style={{ color: 'white', textAlign: 'center', fontWeight: 'bold' }}>
                Close
              </Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>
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
