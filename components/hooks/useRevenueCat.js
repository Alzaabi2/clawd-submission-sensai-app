// hooks/useRevenueCat.js
import { useState, useEffect } from 'react';
import { Platform } from 'react-native';
import Constants from 'expo-constants';

let Purchases, LOG_LEVEL;
try {
  const PurchasesModule = require('react-native-purchases');
  Purchases = PurchasesModule.default || PurchasesModule;
  LOG_LEVEL = PurchasesModule.LOG_LEVEL;
  console.log('RevenueCat loaded successfully');
} catch (error) {
  console.log('RevenueCat not available:', error);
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
    purchasePackage
  };
};