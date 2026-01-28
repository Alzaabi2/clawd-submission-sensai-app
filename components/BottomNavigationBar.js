import React, { useEffect, useRef } from 'react';
import { View, TouchableOpacity, StyleSheet, Text, Platform, Animated } from 'react-native';
import { Home, MessageSquare, Book, Bookmark, FlaskConical } from 'lucide-react-native';
import { THEME } from '../theme/Theme';

const TabButton = ({ isActive, onPress, icon: Icon, label }) => {
    const scaleAnim = useRef(new Animated.Value(1)).current;
    const activeAnim = useRef(new Animated.Value(isActive ? 1 : 0)).current;

    useEffect(() => {
        Animated.timing(activeAnim, {
            toValue: isActive ? 1 : 0,
            duration: 200,
            useNativeDriver: false,
        }).start();
    }, [isActive]);

    const handlePressIn = () => {
        Animated.spring(scaleAnim, {
            toValue: 0.9,
            useNativeDriver: false,
        }).start();
    };

    const handlePressOut = () => {
        Animated.spring(scaleAnim, {
            toValue: 1,
            useNativeDriver: false,
        }).start();
    };

    const activeColor = activeAnim.interpolate({
        inputRange: [0, 1],
        outputRange: [THEME.textSecondary, THEME.primary]
    });

    const activeBg = activeAnim.interpolate({
        inputRange: [0, 1],
        outputRange: ['transparent', 'rgba(230, 57, 70, 0.1)']
    });

    return (
        <TouchableOpacity
            onPress={onPress}
            onPressIn={handlePressIn}
            onPressOut={handlePressOut}
            activeOpacity={1}
            style={styles.tabButton}
        >
            <Animated.View style={[styles.iconContainer, { transform: [{ scale: scaleAnim }], backgroundColor: activeBg }]}>
                <Icon size={24} color={isActive ? THEME.primary : THEME.textSecondary} />
            </Animated.View>
            <Animated.Text style={[styles.tabLabel, { color: activeColor }]}>
                {label}
            </Animated.Text>
        </TouchableOpacity>
    );
};

export const BottomNavigationBar = ({ activeTab, onTabSelect }) => {
    return (
        <View style={styles.container}>
            <TabButton
                isActive={activeTab === 'home'}
                onPress={() => onTabSelect('home')}
                icon={Home}
                label="Home"
            />
            <TabButton
                isActive={activeTab === 'chat'}
                onPress={() => onTabSelect('chat')}
                icon={MessageSquare}
                label="Chat"
            />
            <TabButton
                isActive={activeTab === 'diary'}
                onPress={() => onTabSelect('diary')}
                icon={Book}
                label="Mat Notes"
            />
            <TabButton
                isActive={activeTab === 'saved'}
                onPress={() => onTabSelect('saved')}
                icon={Bookmark}
                label="Saved"
            />
            <TabButton
                isActive={activeTab === 'labs' || activeTab === 'video_coach'}
                onPress={() => onTabSelect('labs')}
                icon={FlaskConical}
                label="Labs"
            />
        </View>
    );
};

const styles = StyleSheet.create({
    container: {
        flexDirection: 'row',
        backgroundColor: '#1A1D2D', // Slightly lighter than background for contrast
        paddingBottom: Platform.OS === 'ios' ? 30 : 16,
        paddingTop: 12,
        paddingHorizontal: 8,
        borderTopWidth: 1,
        borderTopColor: 'rgba(255,255,255,0.05)',
        position: 'absolute',
        bottom: 0,
        left: 0,
        right: 0,
        elevation: 20,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: -4 },
        shadowOpacity: 0.3,
        shadowRadius: 8,
    },
    tabButton: {
        flex: 1,
        alignItems: 'center',
        justifyContent: 'center',
        gap: 4,
    },
    iconContainer: {
        padding: 8,
        borderRadius: 20,
    },
    tabLabel: {
        fontSize: 10,
        fontWeight: '600',
    }
});
