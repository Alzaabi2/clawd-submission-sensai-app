import AsyncStorage from '@react-native-async-storage/async-storage';

const STORAGE_KEY = 'current_study_plan';
const HISTORY_KEY = 'study_plan_history';

export const StudyPlanService = {
    /**
     * Save the current study plan and add to history
     * @param {Object} plan - The plan object (array of weeks/items)
     * @param {string} focusArea - The main topic (e.g. "Side Control Escape")
     */
    saveCurrentPlan: async (plan, focusArea) => {
        try {
            const newPlan = {
                id: Date.now().toString(), // Simple ID
                plan,
                focusArea,
                savedAt: new Date().toISOString(),
                progress: 0
            };

            // Save as current
            await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(newPlan));

            // Add to history
            const existingHistory = await AsyncStorage.getItem(HISTORY_KEY);
            const history = existingHistory ? JSON.parse(existingHistory) : [];

            // Check for duplicate (same focusArea and first technique as the latest entry)
            if (history.length > 0) {
                const latest = history[0];
                const isDuplicate = 
                    latest.focusArea === focusArea && 
                    latest.plan.length === plan.length &&
                    latest.plan[0]?.technique === plan[0]?.technique; // Check first technique match
                
                if (isDuplicate) {
                    // Update the "savedAt" of the existing one to now, but strict dedup is better
                    console.log('Duplicate plan detected, skipping history save.');
                    return { success: true, planId: latest.id, isDuplicate: true };
                }
            }

            const updatedHistory = [newPlan, ...history]; // Newest first
            await AsyncStorage.setItem(HISTORY_KEY, JSON.stringify(updatedHistory));

            return { success: true, planId: newPlan.id };
        } catch (error) {
            console.error('Failed to save study plan:', error);
            return { success: false, error };
        }
    },

    /**
     * Get the active study plan
     */
    getCurrentPlan: async () => {
        try {
            const data = await AsyncStorage.getItem(STORAGE_KEY);
            return data ? JSON.parse(data) : null;
        } catch (error) {
            console.error('Failed to get study plan:', error);
            return null;
        }
    },

    /**
     * Get all saved study plans (History)
     */
    getAllPlans: async () => {
        try {
            const data = await AsyncStorage.getItem(HISTORY_KEY);
            return data ? JSON.parse(data) : [];
        } catch (error) {
            console.error('Failed to get study plan history:', error);
            return [];
        }
    },

    /**
     * Clear the current plan (does not delete history)
     */
    clearPlan: async () => {
        try {
            await AsyncStorage.removeItem(STORAGE_KEY);
            return { success: true };
        } catch (error) {
            return { success: false, error };
        }
    },

    /**
     * Delete a specific plan from history
     */
    deletePlan: async (planId) => {
        try {
            // 1. Get History to find the plan to delete (to get its content for comparison)
            const existingHistory = await AsyncStorage.getItem(HISTORY_KEY);
            let targetPlanContent = null;
            
            if (existingHistory) {
                const history = JSON.parse(existingHistory);
                const target = history.find(p => p.id === planId);
                if (target) {
                    targetPlanContent = target.plan; // Capture content
                }
                
                // Remove from History
                const updatedHistory = history.filter(p => p.id !== planId);
                await AsyncStorage.setItem(HISTORY_KEY, JSON.stringify(updatedHistory));
            }

            // 2. Check if it's the Current Plan and remove if ID matches OR Content matches
            const current = await AsyncStorage.getItem(STORAGE_KEY);
            if (current) {
                const currentPlan = JSON.parse(current);
                
                const idMatch = currentPlan.id === planId;
                const contentMatch = targetPlanContent && JSON.stringify(currentPlan.plan) === JSON.stringify(targetPlanContent);

                if (idMatch || contentMatch) {
                    await AsyncStorage.removeItem(STORAGE_KEY);
                    console.log("StudyPlanService: Removed current plan due to ID or Content match.");
                }
            }

            return { success: true };
        } catch (error) {
            return { success: false, error };
        }
    }
};

export default StudyPlanService;
