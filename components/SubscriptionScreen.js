import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  ActivityIndicator,
  Alert,
  Image,
  Linking
} from 'react-native';
import { useThemeColors, useThemeSpacing } from '../theme/Colors';
import Purchases from 'react-native-purchases';
import Constants from 'expo-constants';

const SubscriptionScreen = ({ _navigation }) => {
  const colors = useThemeColors();
  const spacing = useThemeSpacing();
  
  const [loading, setLoading] = useState(true);
  const [currentSubscription, setCurrentSubscription] = useState(null);
  const [offerings, setOfferings] = useState(null);
  
  const isExpoGo = Constants.appOwnership === 'expo';
  
  useEffect(() => {
    fetchSubscriptionStatus();
    if (!isExpoGo) {
      fetchOfferings();
    }
  }, []);
  
  // Fetch available subscription packages
  const fetchOfferings = async () => {
    try {
      // Check if Purchases is available
      if (!Purchases) {
        console.log('RevenueCat not available');
        return;
      }
      
      const offerings = await Purchases.getOfferings();
      if (offerings.current) {
        setOfferings(offerings.current);
      }
    } catch (error) {
      console.error('Error fetching offerings:', error);
    }
  };
  
  // Fetch current subscription status
  const fetchSubscriptionStatus = async () => {
    try {
      setLoading(true);
      
      if (isExpoGo || !Purchases) {
        // Mock data for Expo Go or when RevenueCat is not available
        setTimeout(() => {
          setCurrentSubscription(null);
          setLoading(false);
        }, 1000);
        return;
      }
      
      // Real implementation for dev builds
      const customerInfo = await Purchases.getCustomerInfo();
      
      // Check if user has active premium entitlement
      const hasActiveSubscription = 
        customerInfo?.entitlements?.active?.['premium'] != null;
      
      if (hasActiveSubscription) {
        // Get active subscription details
        const activeSubscriptions = customerInfo.activeSubscriptions;
        const latestExpiry = customerInfo.latestExpirationDate;
        
        setCurrentSubscription({
          identifier: 'Premium',
          expirationDate: latestExpiry,
          willRenew: activeSubscriptions && activeSubscriptions.length > 0
        });
      } else {
        setCurrentSubscription(null);
      }
      
      setLoading(false);
    } catch (error) {
      console.error('Error fetching subscription info:', error);
      setLoading(false);
      Alert.alert('Error', 'Failed to load subscription information');
    }
  };
  
  // Present RevenueCat Paywall
  const presentPaywall = async () => {
    if (isExpoGo) {
      // Mock implementation for Expo Go
      Alert.alert(
        "Subscription Options (Demo)",
        "In Expo Go, purchases are simulated.",
        [
          { text: "Cancel", style: "cancel" },
          {
            text: "Monthly ($4.99)",
            onPress: () => simulatePurchase('monthly')
          },
          {
            text: "Annual ($49.99) - *16% Off*",
            onPress: () => simulatePurchase('annual')
          }
        ]
      );
      return;
    }
    
    try {
      // Real implementation for dev builds
      if (!offerings) {
        await fetchOfferings();
      }
      
      if (!offerings || !offerings.availablePackages) {
        Alert.alert('Error', 'No subscription options available');
        return;
      }
      
      // Show options
      Alert.alert(
        "Subscription Options",
        "Choose a subscription plan:",
        [
          { text: "Cancel", style: "cancel" },
          ...offerings.availablePackages.map(pkg => ({
            text: `${pkg.product.title} (${pkg.product.priceString})`,
            onPress: () => purchasePackage(pkg)
          }))
        ]
      );
    } catch (error) {
      console.error('Error presenting paywall:', error);
      Alert.alert('Error', 'Failed to load subscription options');
    }
  };
  
  // Purchase a specific package
  const purchasePackage = async (pkg) => {
    try {
      setLoading(true);
      const { customerInfo } = await Purchases.purchasePackage(pkg);
      
      if (customerInfo.entitlements.active['premium']) {
        Alert.alert('Success', 'Your subscription is now active!');
        fetchSubscriptionStatus();
      }
    } catch (error) {
      if (!error.userCancelled) {
        Alert.alert('Error', error.message || 'Failed to complete purchase');
      }
    } finally {
      setLoading(false);
    }
  };
  
  // Mock function for Expo Go
  const simulatePurchase = (plan) => {
    setCurrentSubscription({
      identifier: plan === 'monthly' ? 'Premium Monthly' : 'Premium Annual',
      expirationDate: new Date(
        Date.now() + (plan === 'monthly' ? 30 : 365) * 24 * 60 * 60 * 1000
      ).toISOString(),
      willRenew: true
    });
    
    Alert.alert('Success', 'Your premium subscription is now active!');
  };
  
  // Handle restore purchases
  const handleRestore = async () => {
    if (isExpoGo) {
      // Mock implementation for Expo Go
      Alert.alert('Restore Purchases', 
        'This is a simulation in Expo Go.',
        [
          { 
            text: "Simulate Restore", 
            onPress: () => {
              // 50% chance of "finding" a subscription
              if (Math.random() > 0.5) {
                simulatePurchase(Math.random() > 0.5 ? 'monthly' : 'annual');
              } else {
                Alert.alert('Info', 'No previous purchases found');
              }
            }
          },
          { text: "Cancel", style: "cancel" }
        ]
      );
      return;
    }
    
    try {
      setLoading(true);
      const { customerInfo } = await Purchases.restorePurchases();
      
      if (customerInfo.entitlements.active['premium']) {
        Alert.alert('Success', 'Your subscription has been restored!');
        fetchSubscriptionStatus();
      } else {
        Alert.alert('Info', 'No previous purchases found');
      }
    } catch (error) {
      Alert.alert('Error', error.message || 'Failed to restore purchases');
    } finally {
      setLoading(false);
    }
  };
  
  if (loading) {
    return (
      <View style={styles.loadingContainer(colors)}>
        <ActivityIndicator size="large" color={colors.primary} />
        <Text style={styles.loadingText(colors)}>Loading subscription options...</Text>
      </View>
    );
  }
  
  return (
    <View style={styles.container(colors)}>
      <Text style={styles.header(colors)}>Subscription</Text>
      
      {currentSubscription ? (
        <View style={styles.currentPlanCard(colors, spacing)}>
          <Text style={styles.currentPlanTitle(colors)}>Current Plan</Text>
          <Text style={styles.currentPlanName(colors)}>
            {currentSubscription.identifier || 'Premium'}
          </Text>
          <Text style={styles.currentPlanExpiry(colors)}>
            {currentSubscription.willRenew ? 
              `Renews on ${new Date(currentSubscription.expirationDate).toLocaleDateString()}` : 
              `Expires on ${new Date(currentSubscription.expirationDate).toLocaleDateString()}`
            }
          </Text>
        </View>
      ) : (
        <View style={styles.subscriptionPrompt(colors, spacing)}>
          <Image 
            source={require('../assets/images/logo.png')} 
            style={styles.premiumIcon}
            resizeMode="contain"
          />
          <Text style={styles.promptTitle(colors)}>Unlock Premium Features</Text>
          <Text style={styles.promptDescription(colors)}>
            Get unlimited technique requests, save your favorite techniques, and more!
          </Text>
          
          <TouchableOpacity
            style={styles.subscribeButton(colors, spacing)}
            onPress={presentPaywall}
          >
            <Text style={styles.subscribeButtonText(colors)}>View Subscription Options</Text>
          </TouchableOpacity>
        </View>
      )}
      
      <TouchableOpacity
        style={styles.restoreButton(colors, spacing)}
        onPress={handleRestore}
      >
        <Text style={styles.restoreButtonText(colors)}>Restore Purchases</Text>
      </TouchableOpacity>

      <View style={styles.legalContainer}>
        <TouchableOpacity onPress={() => Linking.openURL('https://submissionsensai.com/privacy-policy-2/#:~:text=2.%20Terms%20of%20Service')}>
          <Text style={styles.legalText(colors)}>Terms of Use</Text>
        </TouchableOpacity>
        <Text style={styles.legalSeparator(colors)}> • </Text>
        <TouchableOpacity onPress={() => Linking.openURL('https://submissionsensai.com/privacy-policy-2/')}>
          <Text style={styles.legalText(colors)}>Privacy Policy</Text>
        </TouchableOpacity>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  subscriptionPrompt: (colors, spacing) => ({
    backgroundColor: colors.cardBackground,
    borderRadius: spacing.md,
    padding: spacing.lg,
    marginVertical: spacing.md,
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  }),
  premiumIcon: {
    width: 80,
    height: 80,
    marginBottom: 20,
  },
  promptTitle: (colors) => ({
    fontSize: 22,
    fontWeight: 'bold',
    color: colors.text,
    marginBottom: 10,
    textAlign: 'center',
  }),
  promptDescription: (colors) => ({
    fontSize: 16,
    color: colors.secondaryText,
    textAlign: 'center',
    marginBottom: 20,
    paddingHorizontal: 10,
  }),
  subscribeButton: (colors, spacing) => ({
    backgroundColor: colors.primary,
    paddingVertical: spacing.sm,
    paddingHorizontal: spacing.lg,
    borderRadius: spacing.sm,
    marginTop: 10,
  }),
  subscribeButtonText: (_colors) => ({
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: '600',
  }),
  container: (colors) => ({
    flex: 1,
    backgroundColor: colors.background,
    padding: 20,
  }),
  loadingContainer: (colors) => ({
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: colors.background,
  }),
  loadingText: (_colors) => ({
    marginTop: 20,
    fontSize: 16,
    color: '#000000',
  }),
  header: (colors) => ({
    fontSize: 24,
    fontWeight: 'bold',
    color: colors.text,
    marginBottom: 20,
    textAlign: 'center',
  }),
  currentPlanCard: (colors, spacing) => ({
    backgroundColor: colors.primary,
    borderRadius: spacing.md,
    padding: spacing.md,
    marginVertical: spacing.lg,
    alignItems: 'center',
  }),
  currentPlanTitle: (_colors) => ({
    fontSize: 16,
    color: '#FFFFFF',
    marginBottom: 10,
  }),
  currentPlanName: (_colors) => ({
    fontSize: 24,
    fontWeight: 'bold',
    color: '#FFFFFF',
    marginBottom: 5,
  }),
  currentPlanExpiry: (_colors) => ({
    fontSize: 14,
    color: '#FFFFFF',
    opacity: 0.8,
  }),
  restoreButton: (colors, spacing) => ({
    padding: spacing.md,
    alignItems: 'center',
    marginTop: 10,
  }),
  restoreButtonText: (_colors) => ({
    fontSize: 16,
    color: '#007AFF',
    fontWeight: '600',
  }),
  legalContainer: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    marginTop: 20,
    marginBottom: 20,
  },
  legalText: (colors) => ({
    fontSize: 12,
    color: colors.secondaryText,
    textDecorationLine: 'underline',
  }),
  legalSeparator: (colors) => ({
    fontSize: 12,
    color: colors.secondaryText,
  }),
});

export default SubscriptionScreen;