import { useState, useEffect } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { useRevenueCat } from './useRevenueCat';

const SAVE_USAGE_KEY = 'free_save_tracking';
const SAVE_LIMIT = 3;

export const useUsageLimit = () => {
    // Save Limit State
    const [saveUsageCount, setSaveUsageCount] = useState(0);
    const [saveExpiryDate, setSaveExpiryDate] = useState(null);

    // Consume context directly
    const { isPremiumUser, checkUserSubscription } = useRevenueCat();

    useEffect(() => {
        loadSaveUsage();
    }, []);

    const loadSaveUsage = async () => {
        try {
            const data = await AsyncStorage.getItem(SAVE_USAGE_KEY);
            if (data) {
                const { count, resetDate } = JSON.parse(data);
                const now = new Date();
                const reset = new Date(resetDate);

                if (now > reset) {
                    // Limit expired (new day), reset
                    await resetSaveUsage();
                } else {
                    setSaveUsageCount(count);
                    setSaveExpiryDate(reset);
                }
            } else {
                // First time user
                await resetSaveUsage();
            }
        } catch (error) {
            console.error('Error loading save usage data:', error);
        }
    };

    const resetSaveUsage = async () => {
        const now = new Date();
        // Set expiry to 24 hours from "now"
        const nextReset = new Date(new Date().getTime() + 24 * 60 * 60 * 1000);

        const newData = {
            count: 0,
            resetDate: nextReset.toISOString(),
        };

        setSaveUsageCount(0);
        setSaveExpiryDate(nextReset);
        await AsyncStorage.setItem(SAVE_USAGE_KEY, JSON.stringify(newData));
    };

    // DEPRECATED: Response limits are now unlimited
    const checkAndIncrementUsage = async () => {
        return true; 
    };
    
    const checkAndIncrementSaveUsage = async () => {
        // 1. Check current state first
        if (isPremiumUser) {
            return true;
        }
        
        // 2. LIVE CHECK
        const isVerifiedPro = await checkUserSubscription();
        if (isVerifiedPro) {
            return true;
        }

        // Check if reset is needed based on time before blocking
        if (saveExpiryDate && new Date() > new Date(saveExpiryDate)) {
             await resetSaveUsage();
        } else if (saveUsageCount >= SAVE_LIMIT) {
             console.log("Save Limit: Limit reached.");
             return false;
        }
        
        // Re-read or assume logic:
        let currentCount = saveUsageCount;
        if (saveExpiryDate && new Date() > new Date(saveExpiryDate)) {
            currentCount = 0;
        }

        if (currentCount >= SAVE_LIMIT) return false;

        const newCount = currentCount + 1;
        setSaveUsageCount(newCount);
        
        // Ensure we have a valid expiry date. If it was null (shouldn't be), set it.
        let expiryToSave = saveExpiryDate;
        if (!expiryToSave || new Date() > new Date(expiryToSave)) {
            // New 24 window starts now if it was expired or null
            expiryToSave = new Date(new Date().getTime() + 24 * 60 * 60 * 1000);
            setSaveExpiryDate(expiryToSave);
        }

        try {
            const data = {
                count: newCount,
                resetDate: expiryToSave.toISOString()
            };
            await AsyncStorage.setItem(SAVE_USAGE_KEY, JSON.stringify(data));
        } catch (error) {
            console.error('Error saving save usage increment:', error);
        }

        return true;
    };

    const getRemainingRequests = () => {
        return 'Unlimited';
    };

    return {
        checkAndIncrementUsage,
        checkAndIncrementSaveUsage,
        getRemainingRequests,
        usageCount: 0,
        expiryDate: null,
        limit: 999999, // Unlimited effective limit
        saveUsageCount,
        saveLimit: SAVE_LIMIT
    };
};
