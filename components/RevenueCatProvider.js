import React, { createContext, useState, useEffect } from 'react';
import { Platform, Alert, Linking } from 'react-native';
import Constants from 'expo-constants';
import * as Device from 'expo-device';

// Create Context
export const RevenueCatContext = createContext(null);

let Purchases, LOG_LEVEL;
let RevenueCatUI, PAYWALL_RESULT;

try {
  const PurchasesModule = require('react-native-purchases');
  Purchases = PurchasesModule.default || PurchasesModule;
  LOG_LEVEL = PurchasesModule.LOG_LEVEL;

  const UIModule = require('react-native-purchases-ui');
  RevenueCatUI = UIModule.default || UIModule;
  PAYWALL_RESULT = UIModule.PAYWALL_RESULT;

  console.log('RevenueCat and UI loaded successfully');
} catch (error) {
  console.log('RevenueCat modules not available:', error);
}

export const RevenueCatProvider = ({ children }) => {
  const [isPremiumUser, setIsPremiumUser] = useState(false);
  const [isLoadingPurchases, setIsLoadingPurchases] = useState(false);
  const [customerInfo, setCustomerInfo] = useState(null);
  const [isInitialized, setIsInitialized] = useState(false);
  const [isDevModePremium, setIsDevModePremium] = useState(false); // Track dev mode premium separately

  useEffect(() => {
    initializeRevenueCat();
  }, []);

  const initializeRevenueCat = async () => {
    try {
      const isExpoGo = Constants.appOwnership === 'expo';

      // Allow valid initialization even in Expo Go for testing UI (though purchase validation may fail due to Bundle ID)
      if (Purchases && LOG_LEVEL) {
        Purchases.setLogLevel(LOG_LEVEL.DEBUG);

        if (Platform.OS === 'ios') {
          await Purchases.configure({
            apiKey: 'appl_KNXyYtRCIkpcWHlMenoiPUIcRhC',
            usesStoreKit2IfAvailable: true
          });
          console.log('RevenueCat initialized successfully for iOS');
          
          // Setup listener for updates
          Purchases.addCustomerInfoUpdateListener((info) => {
            updateCustomerInfo(info);
          });

          await checkUserSubscription();
        }
      } else {
        console.log('RevenueCat initialization skipped (Expo Go)');
        setIsPremiumUser(false);
      }
    } catch (error) {
      console.error('Error initializing RevenueCat:', error);
    } finally {
        setIsInitialized(true);
    }
  };

  // Helper to determine if user has ANY valid entitlement
  const isEntitlementActive = (entitlements) => {
      if (!entitlements || !entitlements.active) return false;
      // Check for 'premium', 'pro', or basically ANY active entitlement to be safe
      return Object.keys(entitlements.active).length > 0;
  };

  const updateCustomerInfo = (info) => {
    setCustomerInfo(info);
    console.log('DEBUG: Full Entitlements Object:', JSON.stringify(info.entitlements, null, 2));
    
    // Check if there are ANY active entitlements if 'premium' is missing
    const activeEntitlements = Object.keys(info.entitlements.active);
    console.log('DEBUG: Active Entitlement Keys:', activeEntitlements);

    const isActive = isEntitlementActive(info.entitlements);
    // Only update premium status if not in dev mode premium, or if we have a real subscription
    // eslint-disable-next-line no-undef
    if (!isDevModePremium || isActive) {
      setIsPremiumUser(isActive || isDevModePremium);
    }
    console.log('Customer Info Updated. Calculated isPremiumUser:', isActive || isDevModePremium);
  };

  const checkUserSubscription = async () => {
    // eslint-disable-next-line no-undef
    if (typeof __DEV__ !== 'undefined' && __DEV__ && isDevModePremium) {
      // In dev mode with premium enabled, return true without checking RevenueCat
      console.log('🎭 Dev Mode - Returning dev premium status');
      return true;
    }
    
    try {
      if (Purchases) {
        console.log('Checking user subscription status...');
        const info = await Purchases.getCustomerInfo();
        updateCustomerInfo(info);
        const isActive = isEntitlementActive(info.entitlements);
        // eslint-disable-next-line no-undef
        return isActive || (typeof __DEV__ !== 'undefined' && __DEV__ && isDevModePremium);
      } else {
        // eslint-disable-next-line no-undef
        const devPremium = typeof __DEV__ !== 'undefined' && __DEV__ && isDevModePremium;
        setIsPremiumUser(devPremium);
        return devPremium;
      }
    } catch (error) {
      console.log('Error checking subscription:', error);
      // eslint-disable-next-line no-undef
      const devPremium = typeof __DEV__ !== 'undefined' && __DEV__ && isDevModePremium;
      setIsPremiumUser(devPremium);
      return devPremium;
    }
  };

  const fetchOfferings = async () => {
    try {
      if (Purchases) {
        const offerings = await Purchases.getOfferings();
        if (offerings.current && offerings.current.availablePackages.length > 0) {
          return offerings.current.availablePackages;
        }
        return [];
      }
    } catch (error) {
      console.error('Error fetching offerings:', error);
      return [];
    }
  };

  const purchasePackage = async (packageToPurchase) => {
    try {
      setIsLoadingPurchases(true);
      const { customerInfo } = await Purchases.purchasePackage(packageToPurchase);
      
      updateCustomerInfo(customerInfo);
      return { success: true, customerInfo };

    } catch (error) {
      console.error('Purchase failed:', error);
      return { success: false, error: error.message, userCancelled: error.code === 'PURCHASE_CANCELLED' };
    } finally {
      setIsLoadingPurchases(false);
    }
  };

  const simulatePurchase = async () => {
      try {
        console.log('Simulating purchase for ssai_499_1m...');
        const offerings = await fetchOfferings();
        if (offerings && offerings.length > 0) {
          const packageToPurchase = offerings[0];
          return await purchasePackage(packageToPurchase);
        } else {
          return { success: false, error: 'No offerings found' };
        }
      } catch (error) {
        return { success: false, error: error.message };
      }
  };

  const showManageSubscriptions = async () => {
    try {
        if (Platform.OS === 'ios') {
             // In sandbox/TestFlight, this often redirects to the sandbox account settings
             // or the "Manage" sheet if on iOS 15+ and supported by the Purchase wrapper,
             // but opening the URL is the most reliable cross-version way.
             // However, checking if RevenueCat returns a managementURL in customerInfo is best.
             
             if (customerInfo && customerInfo.managementURL) {
                 await Linking.openURL(customerInfo.managementURL);
                 return;
             }
             
             // Fallback for iOS
             await Linking.openURL('https://apps.apple.com/account/subscriptions');
        } else {
             // Android
             await Linking.openURL('https://play.google.com/store/account/subscriptions');
        }
    } catch (err) {
        console.error("Error opening manage subscriptions:", err);
        Alert.alert("Error", "Could not open subscription settings.");
    }
  };

  const presentPaywall = async () => {
    try {
      if (RevenueCatUI && PAYWALL_RESULT) {
        // Fetch current offering first to ensure we have it and can debug it
        const offerings = await Purchases.getOfferings();
        console.log('Current offering for paywall:', offerings.current);

        if (!offerings.current) {
          console.error('No current offering found');
          Alert.alert('Error', 'No current offering found in RevenueCat');
          return false;
        }

        // Pass the offering explicitly
        const paywallResult = await RevenueCatUI.presentPaywall({
          offering: offerings.current,
          displayCloseButton: true
        });

        console.log('Paywall result:', paywallResult);

        switch (paywallResult) {
          case PAYWALL_RESULT.PURCHASED:
          case PAYWALL_RESULT.RESTORED:
            await checkUserSubscription();
            // Alert.alert('Success', 'You are now a Pro member!'); // Removing alert to reduce friction if desired, or keep it.
            return true;
          case PAYWALL_RESULT.NOT_PRESENTED:
            Alert.alert('Paywall Error', 'Paywall was not presented. Please check RevenueCat Dashboard configuration for this offering.');
            return false;
          case PAYWALL_RESULT.ERROR:
            Alert.alert('Paywall Error', 'An error occurred while presenting the paywall.');
            return false;
          case PAYWALL_RESULT.CANCELLED:
            // User cancelled, no need to alert
            return false;
          default:
            return false;
        }
      } else {
        console.log('RevenueCatUI not initialized');
        Alert.alert('Error', 'RevenueCat UI not initialized');
        return false;
      }
    } catch (error) {
      console.error('Error presenting paywall:', error);
      Alert.alert('Error', 'Exception presenting paywall: ' + error.message);
      return false;
    }
  };

  // Dev mode function to simulate premium subscription
  const simulatePremiumInDev = () => {
    // eslint-disable-next-line no-undef
    if (typeof __DEV__ !== 'undefined' && __DEV__) {
      setIsDevModePremium(true);
      setIsPremiumUser(true);
      console.log('🎭 Dev Mode - Premium subscription simulated');
      return true;
    }
    return false;
  };

  // Function to disable dev mode premium
  const disableDevModePremium = () => {
    setIsDevModePremium(false);
    // Only set to false if there's no real subscription
    if (customerInfo && !isEntitlementActive(customerInfo.entitlements)) {
      setIsPremiumUser(false);
    }
    console.log('🎭 Dev Mode - Premium subscription disabled');
  };



  const presentCodeRedemptionSheet = async () => {
    if (Platform.OS === 'ios' && Purchases) {
      if (!Device.isDevice) {
        Alert.alert(
          'Simulator Detected',
          "Apple's Code Redemption Sheet does not work in the Simulator. Please test this on a real iOS device."
        );
        return;
      }

      try {
        await Purchases.presentCodeRedemptionSheet();
      } catch (error) {
        console.error('Error presenting code redemption sheet:', error);
      }
    } else {
      console.log('Code redemption sheet not available on this platform');
    }
  };

  const value = {
    isPremiumUser,
    setIsPremiumUser, // Expose setter for dev mode
    isLoadingPurchases,
    customerInfo,
    checkUserSubscription,
    fetchOfferings,
    purchasePackage,
    simulatePurchase,
    presentPaywall,
    showManageSubscriptions,

    isInitialized,
    simulatePremiumInDev,
    disableDevModePremium,
    presentCodeRedemptionSheet
  };

  return (
    <RevenueCatContext.Provider value={value}>
      {children}
    </RevenueCatContext.Provider>
  );
};
