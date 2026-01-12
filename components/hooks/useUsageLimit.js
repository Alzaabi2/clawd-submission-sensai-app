import { useState, useEffect } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { useRevenueCat } from './useRevenueCat';

const USAGE_KEY = 'free_usage_tracking';
const LIMIT = 20;

export const useUsageLimit = () => {
    const [usageCount, setUsageCount] = useState(0);
    const [expiryDate, setExpiryDate] = useState(null);
    
    // Consume context directly
    const { isPremiumUser, checkUserSubscription } = useRevenueCat();

    useEffect(() => {
        loadUsage();
    }, []);

    const loadUsage = async () => {
        try {
            const data = await AsyncStorage.getItem(USAGE_KEY);
            if (data) {
                const { count, resetDate } = JSON.parse(data);
                const now = new Date();
                const reset = new Date(resetDate);

                if (now > reset) {
                    // Limit expired, reset
                    await resetUsage();
                } else {
                    setUsageCount(count);
                    setExpiryDate(reset);
                }
            } else {
                // First time user
                await resetUsage();
            }
        } catch (error) {
            console.error('Error loading usage data:', error);
        }
    };

    const resetUsage = async () => {
        const now = new Date();
        // Set expiry to 30 days from now
        const nextReset = new Date(now.setDate(now.getDate() + 30));

        const newData = {
            count: 0,
            resetDate: nextReset.toISOString(),
        };

        setUsageCount(0);
        setExpiryDate(nextReset);
        await AsyncStorage.setItem(USAGE_KEY, JSON.stringify(newData));
    };

    const checkAndIncrementUsage = async () => {
        // 1. Check current state first (faster, especially for dev mode)
        if (isPremiumUser) {
            console.log("Usage Limit: User is Premium (from state). Allowing.");
            return true;
        }
        
        // 2. LIVE CHECK: Ask RevenueCat for latest status explicitly
        // This ensures we don't rely on stale state variables if a purchase just happened
        const isVerifiedPro = await checkUserSubscription();
        
        if (isVerifiedPro) {
            console.log("Usage Limit: User is verified PRO. Allowing.");
            return true;
        }

        // 2. Fallback to context state (faster) if checkUserSubscription returned false (or failed/null) but state says true?
        // Actually, checkUserSubscription updates state too, so if it returns false, isPremiumUser is likely false.
        
        if (usageCount >= LIMIT) {
            console.log("Usage Limit: Click limit reached.");
            return false;
        }

        const newCount = usageCount + 1;
        setUsageCount(newCount);

        try {
            const data = {
                count: newCount,
                resetDate: expiryDate ? expiryDate.toISOString() : new Date().toISOString()
            };
            await AsyncStorage.setItem(USAGE_KEY, JSON.stringify(data));
        } catch (error) {
            console.error('Error saving usage increment:', error);
        }

        return true;
    };

    const getRemainingRequests = () => {
        if (isPremiumUser) return 'Unlimited';
        return Math.max(0, LIMIT - usageCount);
    };

    return {
        checkAndIncrementUsage,
        getRemainingRequests,
        usageCount,
        expiryDate,
        limit: LIMIT
    };
};
