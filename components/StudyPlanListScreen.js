import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, FlatList, TouchableOpacity, Dimensions, ActivityIndicator } from 'react-native';
import { ChevronLeft, Calendar, FileText, Sparkles, Clock, Trash2 } from 'lucide-react-native';
import { THEME } from '../theme/Theme';
import StudyPlanService from './StudyPlanService';
import TechniqueStudyView from './TechniqueStudyView';

const { width } = Dimensions.get('window');

const StudyPlanListScreen = ({ onBack }) => {
    const [plans, setPlans] = useState([]);
    const [loading, setLoading] = useState(true);
    const [selectedPlanItems, setSelectedPlanItems] = useState(null);
    const [isStudyViewVisible, setIsStudyViewVisible] = useState(false);

    useEffect(() => {
        loadPlans();
    }, []);

    const loadPlans = async () => {
        try {
            setLoading(true);
            const history = await StudyPlanService.getAllPlans();
            setPlans(history);
        } catch (e) {
            console.error(e);
        } finally {
            setLoading(false);
        }
    };

    const handleDelete = async (planId) => {
        await StudyPlanService.deletePlan(planId);
        loadPlans(); // Reload
    };

    const handleSelectPlan = (plan) => {
        // Enriched plan items with the focus area from the parent plan object
        const enrichedPlan = plan.plan ? plan.plan.map(item => ({
            ...item,
            focusArea: item.focusArea || plan.focusArea || 'General'
        })) : [];
        setSelectedPlanItems(enrichedPlan);
        setIsStudyViewVisible(true);
    };

    const renderItem = ({ item }) => (
        <TouchableOpacity style={styles.card} onPress={() => handleSelectPlan(item)}>
            <View style={styles.cardHeader}>
                <View style={styles.iconContainer}>
                    <Sparkles size={20} color={THEME.accent} />
                </View>
                <View style={{ flex: 1, marginLeft: 12 }}>
                    <Text style={styles.planTitle}>{item.focusArea || 'General Study Plan'}</Text>
                    <Text style={styles.planDate}>
                        <Clock size={12} color={THEME.textSecondary} />
                        {' ' + new Date(item.savedAt).toLocaleDateString()}
                    </Text>
                </View>
                <TouchableOpacity onPress={() => handleDelete(item.id)} style={{ padding: 8 }}>
                    <Trash2 size={18} color="#666" />
                </TouchableOpacity>
            </View>
            <View style={styles.cardFooter}>
                <Text style={styles.itemCount}>
                    {item.plan?.length || 0} Techniques
                </Text>
                <View style={styles.statusBadge}>
                    <Text style={styles.statusText}>View Plan</Text>
                </View>
            </View>
        </TouchableOpacity>
    );

    return (
        <View style={styles.container}>
            {/* Header */}
            <View style={styles.header}>
                <TouchableOpacity onPress={onBack} style={styles.backButton}>
                    <ChevronLeft size={28} color={THEME.textPrimary} />
                </TouchableOpacity>
                <Text style={styles.headerTitle}>Study Plans</Text>
                <View style={{ width: 28 }} />
            </View>

            {loading ? (
                <View style={styles.loadingContainer}>
                    <ActivityIndicator color={THEME.accent} size="large" />
                </View>
            ) : plans.length === 0 ? (
                <View style={styles.emptyContainer}>
                    <FileText size={64} color="#333" />
                    <Text style={styles.emptyText}>No study plans generated yet.</Text>
                    <Text style={styles.emptySubText}>Ask the coach to "Create a study plan" to get started.</Text>
                </View>
            ) : (
                <FlatList
                    data={plans}
                    renderItem={renderItem}
                    keyExtractor={item => item.id}
                    contentContainerStyle={styles.listContent}
                    showsVerticalScrollIndicator={false}
                />
            )}

            {/* Study Plan Viewer Modal */}
            {selectedPlanItems && (
                <TechniqueStudyView
                    isVisible={isStudyViewVisible}
                    onClose={() => setIsStudyViewVisible(false)}
                    plan={selectedPlanItems}
                />
            )}
        </View>
    );
};

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: THEME.background,
    },
    header: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        paddingHorizontal: 20,
        paddingVertical: 15,
        borderBottomWidth: 1,
        borderBottomColor: '#222',
    },
    headerTitle: {
        fontSize: 18,
        fontWeight: 'bold',
        color: THEME.textPrimary,
    },
    loadingContainer: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
    },
    emptyContainer: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
        padding: 40,
    },
    emptyText: {
        color: THEME.textPrimary,
        fontSize: 18,
        fontWeight: 'bold',
        marginTop: 20,
        textAlign: 'center',
    },
    emptySubText: {
        color: THEME.textSecondary,
        fontSize: 14,
        marginTop: 10,
        textAlign: 'center',
    },
    listContent: {
        padding: 20,
    },
    card: {
        backgroundColor: THEME.cardBackground,
        borderRadius: 16,
        padding: 16,
        marginBottom: 16,
        borderWidth: 1,
        borderColor: '#333',
    },
    cardHeader: {
        flexDirection: 'row',
        alignItems: 'center',
    },
    iconContainer: {
        width: 40,
        height: 40,
        borderRadius: 20,
        backgroundColor: 'rgba(230, 57, 70, 0.1)',
        justifyContent: 'center',
        alignItems: 'center',
    },
    planTitle: {
        color: THEME.textPrimary,
        fontSize: 16,
        fontWeight: 'bold',
        marginBottom: 4,
    },
    planDate: {
        color: THEME.textSecondary,
        fontSize: 12,
    },
    cardFooter: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginTop: 12,
        paddingTop: 12,
        borderTopWidth: 1,
        borderTopColor: 'rgba(255,255,255,0.05)',
    },
    itemCount: {
        color: THEME.textSecondary,
        fontSize: 12,
        fontWeight: '600',
    },
    statusBadge: {
        backgroundColor: 'rgba(230, 57, 70, 0.2)',
        paddingHorizontal: 8,
        paddingVertical: 4,
        borderRadius: 6,
    },
    statusText: {
        color: THEME.accent,
        fontSize: 10,
        fontWeight: 'bold',
    }
});

export default StudyPlanListScreen;
