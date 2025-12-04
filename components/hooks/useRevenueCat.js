// hooks/useRevenueCat.js
import { useState, useEffect } from 'react';
import { Platform, Alert } from 'react-native';
import Constants from 'expo-constants';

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

export const useRevenueCat = () => {
  const [isPremiumUser, setIsPremiumUser] = useState(false);
  const [isLoadingPurchases, setIsLoadingPurchases] = useState(false);
  const [customerInfo, setCustomerInfo] = useState(null);

  const initializeRevenueCat = async () => {
    try {
      const isExpoGo = Constants.appOwnership === 'expo';

      if (!isExpoGo && Purchases && LOG_LEVEL) {
        Purchases.setLogLevel(LOG_LEVEL.DEBUG);

        if (Platform.OS === 'ios') {
          await Purchases.configure({
            apiKey: 'appl_KNXyYtRCIkpcWHlMenoiPUIcRhC',
            usesStoreKit2IfAvailable: true
          });
          console.log('RevenueCat initialized successfully for iOS');

          // DEBUG: Try to fetch products directly to verify StoreKit connection
          try {
            const products = await Purchases.getProducts(['ssai_499_1m']);
            console.log('DEBUG: Direct product fetch result:', products);
          } catch (productError) {
            console.error('DEBUG: Failed to fetch products directly:', productError);
          }

          await checkUserSubscription();
        }
      } else {
        console.log('RevenueCat initialization skipped (Expo Go)');
        setIsPremiumUser(false);
      }
    } catch (error) {
      console.error('Error initializing RevenueCat:', error);
    }
  };

  const checkUserSubscription = async () => {
    try {
      if (Purchases) {
        console.log('Checking user subscription status...');
        const purchaserInfo = await Purchases.getCustomerInfo();
        console.log('Customer info received:', purchaserInfo);

        const isActive = purchaserInfo.entitlements.active['premium'] !== undefined;
        setIsPremiumUser(isActive);
        setCustomerInfo(purchaserInfo);

        console.log('User premium status:', isActive);
        console.log('Active entitlements:', Object.keys(purchaserInfo.entitlements.active));
        return isActive;
      } else {
        console.log('RevenueCat not available for subscription check');
        setIsPremiumUser(false);
        return false;
      }
    } catch (error) {
      console.log('Error checking subscription:', error);
      setIsPremiumUser(false);
      return false;
    }
  };

  const fetchOfferings = async () => {
    try {
      if (Purchases) {
        const offerings = await Purchases.getOfferings();
        console.log('Available offerings:', offerings);

        if (offerings.current && offerings.current.availablePackages.length > 0) {
          console.log('Found packages:', offerings.current.availablePackages);
          return offerings.current.availablePackages;
        } else {
          console.log('No packages available in current offering');
          return [];
        }
      }
    } catch (error) {
      console.error('Error fetching offerings:', error);
      return [];
    }
  };

  const purchasePackage = async (packageToPurchase) => {
    try {
      setIsLoadingPurchases(true);
      console.log('Starting purchase for package:', packageToPurchase.identifier);

      const { customerInfo, productIdentifier } = await Purchases.purchasePackage(packageToPurchase);

      console.log('Purchase successful!');
      console.log('Product purchased:', productIdentifier);
      console.log('Updated customer info:', customerInfo);

      const isActive = customerInfo.entitlements.active['premium'] !== undefined;
      setIsPremiumUser(isActive);
      setCustomerInfo(customerInfo);

      console.log('Premium status after purchase:', isActive);

      return { success: true, customerInfo };

    } catch (error) {
      console.error('Purchase failed:', error);

      if (error.code === 'PURCHASE_CANCELLED') {
        console.log('User cancelled the purchase');
      } else if (error.code === 'PAYMENT_PENDING') {
        console.log('Payment is pending');
      } else {
        console.log('Purchase error:', error.message);
      }

      return { success: false, error: error.message };
    } finally {
      setIsLoadingPurchases(false);
    }
  };

  const simulatePurchase = async () => {
    try {
      console.log('Simulating purchase for ssai_499_1m...');
      const offerings = await fetchOfferings();
      if (offerings.length > 0) {
        const packageToPurchase = offerings[0]; // Assuming the first one is the one we want, or filter by ID
        console.log('Purchasing package:', packageToPurchase);
        return await purchasePackage(packageToPurchase);
      } else {
        console.error('No offerings found to purchase');
        return { success: false, error: 'No offerings found' };
      }
    } catch (error) {
      console.error('Simulate purchase failed:', error);
      return { success: false, error: error.message };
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
            Alert.alert('Success', 'You are now a Pro member!');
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

  useEffect(() => {
    initializeRevenueCat();
  }, []);

  return {
    isPremiumUser,
    setIsPremiumUser,
    isLoadingPurchases,
    customerInfo,
    checkUserSubscription,
    fetchOfferings,
    purchasePackage,
    simulatePurchase,
    presentPaywall
  };
};