import React from 'react';
import {
    View,
    Text,
    StyleSheet,
    ScrollView,
    TouchableOpacity,
    // Dimensions
} from 'react-native';
import {
    // CheckCircle,
    // Circle,
    Brain,
    Trophy,
    // Target,
    // Zap
} from 'lucide-react-native';

const THEME = {
    background: '#151725',
    cardBackground: '#23263A',
    accent: '#E63946',
    textPrimary: '#FFFFFF',
    textSecondary: '#9CA3AF',
    blueBelt: '#2196F3'
};

const BlueBeltBlueprint = () => {
    const curriculum = [
        { category: 'Guard Retention', progress: 3, total: 5 },
        { category: 'Escapes', progress: 2, total: 6 },
        { category: 'Sweeps', progress: 4, total: 5 },
        { category: 'Submissions', progress: 1, total: 8 },
    ];

    return (
        <ScrollView style={styles.container} showsVerticalScrollIndicator={false}>
            <View style={styles.header}>
                <Trophy size={32} color={THEME.blueBelt} />
                <Text style={styles.title}>Road to Blue Belt</Text>
                <Text style={styles.subtitle}>Track your progress through the fundamental curriculum.</Text>
            </View>

            <View style={styles.progressCard}>
                <Text style={styles.progressTitle}>Overall Progress</Text>
                <View style={styles.progressBarBg}>
                    <View style={[styles.progressBarFill, { width: '35%' }]} />
                </View>
                <Text style={styles.progressText}>35% Complete</Text>
            </View>

            <Text style={styles.sectionTitle}>Curriculum</Text>
            {curriculum.map((item, index) => (
                <View key={index} style={styles.curriculumItem}>
                    <View style={styles.curriculumInfo}>
                        <Text style={styles.curriculumName}>{item.category}</Text>
                        <Text style={styles.curriculumCount}>{item.progress}/{item.total} Mastered</Text>
                    </View>
                    <View style={styles.miniProgressBg}>
                        <View style={[styles.miniProgressFill, { width: `${(item.progress / item.total) * 100}%` }]} />
                    </View>
                </View>
            ))}
        </ScrollView>
    );
};

const FightIQTrainer = () => {
    return (
        <View style={styles.container}>
            <View style={styles.header}>
                <Brain size={32} color="#9C27B0" />
                <Text style={styles.title}>Fight IQ Trainer</Text>
                <Text style={styles.subtitle}>Test your decision making in realistic scenarios.</Text>
            </View>

            <View style={styles.scenarioCard}>
                <View style={styles.scenarioBadge}>
                    <Text style={styles.scenarioBadgeText}>SCENARIO #42</Text>
                </View>
                <Text style={styles.scenarioText}>
                    Opponent has established a deep collar grip from top closed guard and is standing up to pass.
                </Text>
                <Text style={styles.questionText}>What is your highest percentage response?</Text>
            </View>

            <View style={styles.optionsContainer}>
                <TouchableOpacity style={styles.optionButton}>
                    <Text style={styles.optionText}>A. Open guard and look for De La Riva</Text>
                </TouchableOpacity>
                <TouchableOpacity style={styles.optionButton}>
                    <Text style={styles.optionText}>B. Break the collar grip immediately</Text>
                </TouchableOpacity>
                <TouchableOpacity style={styles.optionButton}>
                    <Text style={styles.optionText}>C. Wait for them to pass and frame</Text>
                </TouchableOpacity>
            </View>
        </View>
    );
};

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: THEME.background,
        padding: 20,
    },
    header: {
        alignItems: 'center',
        marginBottom: 30,
    },
    title: {
        fontSize: 24,
        fontWeight: 'bold',
        color: THEME.textPrimary,
        marginTop: 10,
    },
    subtitle: {
        fontSize: 14,
        color: THEME.textSecondary,
        textAlign: 'center',
        marginTop: 5,
    },
    progressCard: {
        backgroundColor: THEME.cardBackground,
        padding: 20,
        borderRadius: 12,
        marginBottom: 30,
    },
    progressTitle: {
        color: THEME.textPrimary,
        fontWeight: '600',
        marginBottom: 10,
    },
    progressBarBg: {
        height: 10,
        backgroundColor: '#333',
        borderRadius: 5,
        marginBottom: 5,
    },
    progressBarFill: {
        height: 10,
        backgroundColor: THEME.blueBelt,
        borderRadius: 5,
    },
    progressText: {
        color: THEME.textSecondary,
        fontSize: 12,
        textAlign: 'right',
    },
    sectionTitle: {
        color: THEME.textPrimary,
        fontSize: 18,
        fontWeight: '600',
        marginBottom: 15,
    },
    curriculumItem: {
        marginBottom: 20,
    },
    curriculumInfo: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        marginBottom: 8,
    },
    curriculumName: {
        color: THEME.textPrimary,
        fontSize: 16,
    },
    curriculumCount: {
        color: THEME.textSecondary,
        fontSize: 14,
    },
    miniProgressBg: {
        height: 6,
        backgroundColor: '#333',
        borderRadius: 3,
    },
    miniProgressFill: {
        height: 6,
        backgroundColor: THEME.accent,
        borderRadius: 3,
    },
    scenarioCard: {
        backgroundColor: THEME.cardBackground,
        padding: 20,
        borderRadius: 16,
        marginBottom: 20,
        borderWidth: 1,
        borderColor: '#9C27B0',
    },
    scenarioBadge: {
        backgroundColor: '#9C27B0',
        alignSelf: 'flex-start',
        paddingHorizontal: 8,
        paddingVertical: 4,
        borderRadius: 4,
        marginBottom: 10,
    },
    scenarioBadgeText: {
        color: '#FFF',
        fontSize: 10,
        fontWeight: 'bold',
    },
    scenarioText: {
        color: THEME.textPrimary,
        fontSize: 18,
        lineHeight: 26,
        marginBottom: 20,
    },
    questionText: {
        color: THEME.textSecondary,
        fontStyle: 'italic',
    },
    optionsContainer: {
        gap: 10,
    },
    optionButton: {
        backgroundColor: THEME.cardBackground,
        padding: 16,
        borderRadius: 12,
        borderWidth: 1,
        borderColor: '#333',
    },
    optionText: {
        color: THEME.textPrimary,
        fontSize: 14,
    },
});

export { BlueBeltBlueprint, FightIQTrainer };
