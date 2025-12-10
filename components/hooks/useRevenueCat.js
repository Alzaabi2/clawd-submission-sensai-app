// hooks/useRevenueCat.js
import { useContext } from 'react';
import { RevenueCatContext } from '../RevenueCatProvider';

export const useRevenueCat = () => {
    const context = useContext(RevenueCatContext);
    
    if (context === null) {
        throw new Error('useRevenueCat must be used within a RevenueCatProvider');
    }
    
    return context;
};