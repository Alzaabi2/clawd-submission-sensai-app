import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, Image, ScrollView, Dimensions, Modal, TextInput, KeyboardAvoidingView, Platform, TouchableWithoutFeedback, Keyboard, Alert, SafeAreaView } from 'react-native';
import { Trash2, Bookmark, ChevronRight, Plus, X, Check } from 'lucide-react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { THEME } from '../theme/Theme';
import TechniqueStudyView from './TechniqueStudyView';
import { StudyPlanService } from './StudyPlanService';

const { width, height } = Dimensions.get('window');

const SavedTechniquesScreen = ({ savedTechniques, onTechniquePress, onDelete, onViewingCollectionChange }) => {
  const [activeTab, setActiveTab] = useState('library');
  const [isModalVisible, setIsModalVisible] = useState(false);
  const [newCollectionName, setNewCollectionName] = useState('');

  const [collections, setCollections] = useState([]);

  // Selection Mode State
  const [targetCollectionId, setTargetCollectionId] = useState(null);
  const [selectedTechniques, setSelectedTechniques] = useState(new Set());

  // View Collection State
  const [viewingCollection, setViewingCollection] = useState(null);
  const [viewingPlan, setViewingPlan] = useState(null); // State for viewing a study plan

  // Notify parent component when viewing state changes
  useEffect(() => {
    if (onViewingCollectionChange) {
      // We want to hide header if we are viewing a collection OR selecting techniques
      onViewingCollectionChange(!!viewingCollection || !!targetCollectionId);
    }
  }, [viewingCollection, targetCollectionId, onViewingCollectionChange]);
  const [showManageMenu, setShowManageMenu] = useState(false);
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);
  const [isRenaming, setIsRenaming] = useState(false);

  useEffect(() => {
    loadCollections();
  }, []);

  const loadCollections = async () => {
    try {
      const stored = await AsyncStorage.getItem('userCollections');
      if (stored) {
        setCollections(JSON.parse(stored));
      }
    } catch (e) {
      console.error("Failed to load collections", e);
    }
  };

  const handleSaveCollection = async () => {
    if (!newCollectionName.trim()) return;

    let updatedCollections;

    if (isRenaming && viewingCollection) {
      // Update existing
      updatedCollections = collections.map(col =>
        col.id === viewingCollection.id
          ? { ...col, name: newCollectionName.trim() }
          : col
      );

      // Update current view
      setViewingCollection(prev => ({ ...prev, name: newCollectionName.trim() }));
    } else {
      // Create new
      const newCollection = {
        id: Date.now().toString(),
        name: newCollectionName.trim(),
        createdAt: new Date().toISOString(),
        items: []
      };
      updatedCollections = [...collections, newCollection];
    }

    setCollections(updatedCollections);
    await AsyncStorage.setItem('userCollections', JSON.stringify(updatedCollections));

    setNewCollectionName('');
    setIsModalVisible(false);
    setIsRenaming(false);
  };

  const handleDeleteCollection = async () => {
    if (!viewingCollection) return;

    const updatedCollections = collections.filter(c => c.id !== viewingCollection.id);
    setCollections(updatedCollections);
    await AsyncStorage.setItem('userCollections', JSON.stringify(updatedCollections));

    setShowDeleteConfirm(false);
    setViewingCollection(null); // Go back to list
  };

  const handleDeleteGifFromCollection = async (gifUrl) => {
    if (!viewingCollection) return;

    // Remove the GIF URL from collection's items array
    const updatedItems = viewingCollection.items.filter(item => item !== gifUrl);

    // Update the collection object
    const updatedCollection = {
      ...viewingCollection,
      items: updatedItems
    };

    // Update collections array
    const updatedCollections = collections.map(col =>
      col.id === viewingCollection.id ? updatedCollection : col
    );

    // Save to AsyncStorage
    setCollections(updatedCollections);
    await AsyncStorage.setItem('userCollections', JSON.stringify(updatedCollections));

    // Update viewing state
    setViewingCollection(updatedCollection);
  };

  const openRenameModal = () => {
    setNewCollectionName(viewingCollection.name);
    setIsRenaming(true);
    setShowManageMenu(false);
    setIsModalVisible(true);
  };

  const openSelectionView = (collectionId) => {
    setTargetCollectionId(collectionId);
    setSelectedTechniques(new Set());
    setShowManageMenu(false); // Close menu if open
  };

  const toggleSelection = (gifUrl) => {
    const newSelection = new Set(selectedTechniques);
    if (newSelection.has(gifUrl)) {
      newSelection.delete(gifUrl);
    } else {
      newSelection.add(gifUrl);
    }
    setSelectedTechniques(newSelection);
  };

  const addSelectedToCollection = async () => {
    if (!targetCollectionId || selectedTechniques.size === 0) return;

    const updatedCollections = collections.map(col => {
      if (col.id === targetCollectionId) {
        // Add only new unique items
        const currentItems = new Set(col.items || []);
        selectedTechniques.forEach(id => currentItems.add(id));
        return { ...col, items: Array.from(currentItems) };
      }
      return col;
    });

    setCollections(updatedCollections);
    await AsyncStorage.setItem('userCollections', JSON.stringify(updatedCollections));

    // If currently viewing this collection, update the view state
    const updatedTargetCollection = updatedCollections.find(c => c.id === targetCollectionId);
    if (viewingCollection && viewingCollection.id === targetCollectionId && updatedTargetCollection) {
      setViewingCollection(updatedTargetCollection);
    }

    // Reset and go back
    setTargetCollectionId(null);
    setSelectedTechniques(new Set());
  };

  const uniqueItems = (items) => {
    return Array.from(new Set(items));
  };

  const getCollectionTechniques = (collectionItems) => {
    if (!savedTechniques || !collectionItems) return [];
    const itemSet = new Set(collectionItems);
    // Filter savedTechniques to find matches, preserving order or details
    return savedTechniques.filter(tech => itemSet.has(tech.gifUrl));
  };

  // Handle card press (Technique vs Plan)
  // Handle card press (Technique vs Plan)
  const handleCardPress = (tech) => {
    if (tech.isPlan && tech.planData) {
      setViewingPlan(tech);
    } else {
      onTechniquePress(tech.gifUrl);
    }
  };

  const handleDeleteSavedPlan = async (planItem) => {
      // 1. Delete from Saved Library (Current Logic via prop/parent)
      if (onDelete && planItem.name) {
          onDelete(planItem.name); // Using name as ID per HomePage implementation
          setViewingPlan(null);
          
          // 2. Delete from Mat Notes / Service (Universal Delete)
          try {
              const allPlans = await StudyPlanService.getAllPlans();
              if (allPlans && allPlans.length > 0) {
                  // Find matching plan by content
                  const matchingPlan = allPlans.find(p => JSON.stringify(p.plan) === JSON.stringify(planItem.planData));
                  
                  if (matchingPlan) {
                      await StudyPlanService.deletePlan(matchingPlan.id);
                      console.log("Universal delete: Removed plan from Mat Notes/Service");
                  }
              }
          } catch (error) {
              console.error("Error syncing delete to service:", error);
              // Don't alert user, as the primary action (delete from saved) succeeded
          }
      }
  };

  // If selecting gifs (Overlay View)
  if (targetCollectionId) {
    // Filter out techniques already in the collection
    const targetCollection = collections.find(c => c.id === targetCollectionId);
    const existingIds = new Set(targetCollection ? targetCollection.items : []);
    const availableTechniques = savedTechniques.filter(t => !existingIds.has(t.gifUrl));

    return (
      <View style={styles.container}>
        {/* Header */}
        <View style={styles.selectionHeader}>
          <TouchableOpacity onPress={() => setTargetCollectionId(null)} style={styles.backButton}>
            <ChevronRight size={28} color={THEME.textPrimary} style={{ transform: [{ rotate: '180deg' }] }} />
          </TouchableOpacity>
          <Text style={styles.headerTitle}>Select Techniques</Text>
          <View style={{ width: 28 }} />
        </View>

        <ScrollView style={styles.scrollContainer} contentContainerStyle={styles.contentContainer}>
          <View style={styles.grid}>
            {availableTechniques.length === 0 ? (
              <View style={styles.emptyContainer}>
                <Text style={styles.emptySubtitle}>All your saved gifs are already in this collection.</Text>
              </View>
            ) : (
              availableTechniques.map((tech, index) => {
                const isSelected = selectedTechniques.has(tech.gifUrl);
                return (
                  <View key={index} style={styles.cardContainer}>
                    <TouchableOpacity
                      style={styles.card}
                      onPress={() => handleCardPress(tech)}
                    >
                      <Image source={{ uri: tech.gifUrl }} style={styles.image} resizeMode="cover" />
                      {/* Selection Overlay */}
                      <TouchableOpacity
                        style={styles.selectionCircleContainer}
                        onPress={() => toggleSelection(tech.gifUrl)}
                      >
                        <View style={[
                          styles.selectionCircle,
                          isSelected && styles.selectionCircleActive
                        ]}>
                          {isSelected && <Check size={14} color="#FFF" />}
                        </View>
                      </TouchableOpacity>
                    </TouchableOpacity>
                  </View>
                );
              })
            )}
          </View>
        </ScrollView>

        {/* Bottom Floating Bar */}
        {
          selectedTechniques.size > 0 && (
            <View style={styles.floatingBarContainer}>
              <TouchableOpacity style={styles.floatingBar} onPress={addSelectedToCollection}>
                <Text style={styles.floatingBarText}>add gif ({selectedTechniques.size})</Text>
              </TouchableOpacity>
            </View>
          )
        }
      </View >
    );
  }

  // If viewing a specific collection
  if (viewingCollection) {
    const collectionTechs = getCollectionTechniques(viewingCollection.items);

    return (
      <SafeAreaView style={styles.container}>
        {/* Header */}
        <View style={styles.selectionHeader}>
          {/* Absolute Center Title */}
          <View style={{ position: 'absolute', left: 40, right: 40, top: 0, bottom: 20, alignItems: 'center', justifyContent: 'center' }}>
            <Text style={styles.headerTitle} numberOfLines={1}>{viewingCollection.name}</Text>
          </View>

          {/* Left: Back Button */}
          <TouchableOpacity onPress={() => setViewingCollection(null)} style={styles.backButton}>
            <ChevronRight size={28} color={THEME.textPrimary} style={{ transform: [{ rotate: '180deg' }] }} />
          </TouchableOpacity>

          {/* Right: Manage Button */}
          <TouchableOpacity onPress={() => setShowManageMenu(!showManageMenu)} style={styles.manageButton}>
            <Text style={styles.manageButtonText}>Manage</Text>
          </TouchableOpacity>
        </View>

        {/* Manage Menu Popup */}
        {showManageMenu && (
          <View style={styles.manageMenu}>
            <TouchableOpacity
              style={styles.manageMenuItem}
              onPress={() => openSelectionView(viewingCollection.id)}
            >
              <Text style={styles.manageMenuText}>Add gifs</Text>
            </TouchableOpacity>
            <View style={styles.manageDivider} />
            <TouchableOpacity
              style={styles.manageMenuItem}
              onPress={openRenameModal}
            >
              <Text style={styles.manageMenuText}>Change name</Text>
            </TouchableOpacity>
            <View style={styles.manageDivider} />
            <TouchableOpacity
              style={styles.manageMenuItem}
              onPress={() => {
                setShowManageMenu(false);
                setShowDeleteConfirm(true);
              }}
            >
              <Text style={[styles.manageMenuText, { color: '#FF4444' }]}>Delete Collection</Text>
            </TouchableOpacity>
          </View>
        )}

        {/* Delete Confirmation Modal */}
        <Modal
          animationType="fade"
          transparent={true}
          visible={showDeleteConfirm}
          onRequestClose={() => setShowDeleteConfirm(false)}
        >
          <View style={styles.deleteModalOverlay}>
            <View style={styles.deleteModalContent}>
              <Text style={styles.deleteModalTitle}>Delete "{viewingCollection.name}"?</Text>
              <Text style={styles.deleteModalSubtitle}>Your gifs will still remain in saved library.</Text>

              <View style={styles.deleteModalActions}>
                <TouchableOpacity
                  style={styles.deleteModalCancel}
                  onPress={() => setShowDeleteConfirm(false)}
                >
                  <Text style={styles.deleteModalCancelText}>Cancel</Text>
                </TouchableOpacity>
                <TouchableOpacity
                  style={styles.deleteModalConfirm}
                  onPress={handleDeleteCollection}
                >
                  <Text style={styles.deleteModalConfirmText}>Delete</Text>
                </TouchableOpacity>
              </View>
            </View>
          </View>
        </Modal>

        <ScrollView style={styles.scrollContainer} contentContainerStyle={styles.contentContainer}>
          {collectionTechs.length > 0 ? (
            <View style={styles.grid}>
              {collectionTechs.map((tech, index) => (
                <View key={index} style={styles.cardContainer}>
                  <TouchableOpacity
                    style={styles.card}
                    onPress={() => handleCardPress(tech)}
                  >
                    <Image source={{ uri: tech.gifUrl }} style={styles.image} resizeMode="cover" />
                    <View style={styles.cardOverlay}>
                      <Text style={styles.cardTitle} numberOfLines={2}>{tech.name}</Text>
                      {tech.isPlan && <Text style={{ color: THEME.accent, fontSize: 10, fontWeight: 'bold' }}>STUDY PLAN</Text>}
                    </View>
                  </TouchableOpacity>
                  <TouchableOpacity
                    style={styles.deleteButton}
                    onPress={() => handleDeleteGifFromCollection(tech.gifUrl)}
                  >
                    <Trash2 size={16} color="#FFF" />
                  </TouchableOpacity>
                </View>
              ))}
            </View>
          ) : (
            <View style={styles.emptyContainer}>
              <Text style={styles.emptySubtitle}>No items in this collection yet.</Text>
            </View>
          )}
        </ScrollView>

        {/* Rename Collection Modal - Duplicated for visibility in this view */}
        <Modal
          animationType="slide"
          transparent={true}
          visible={isModalVisible}
          onRequestClose={() => setIsModalVisible(false)}
        >
          <TouchableWithoutFeedback onPress={() => setIsModalVisible(false)}>
            <View style={styles.modalOverlay} />
          </TouchableWithoutFeedback>

          <KeyboardAvoidingView
            behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
            style={{ flex: 1, justifyContent: 'flex-end' }}
          >
            <View style={styles.modalContent}>
              <View style={styles.modalHeader}>
                <Text style={styles.modalTitle}>{isRenaming ? 'Rename Collection' : 'New Collection'}</Text>
                <TouchableOpacity onPress={() => {
                  setIsModalVisible(false);
                  setIsRenaming(false);
                  setNewCollectionName('');
                }}>
                  <X size={24} color={THEME.textPrimary} />
                </TouchableOpacity>
              </View>

              <View style={styles.inputContainer}>
                <Text style={styles.inputLabel}>Name</Text>
                <TextInput
                  style={styles.textInput}
                  placeholder="Enter collection name"
                  placeholderTextColor={THEME.textSecondary}
                  value={newCollectionName}
                  onChangeText={setNewCollectionName}
                  autoFocus
                />
              </View>

              <TouchableOpacity
                style={[styles.createButton, { opacity: newCollectionName ? 1 : 0.5 }]}
                disabled={!newCollectionName}
                onPress={handleSaveCollection}
              >
                <Text style={styles.createButtonText}>{isRenaming ? 'Save Changes' : 'Create Collection'}</Text>
              </TouchableOpacity>
            </View>
          </KeyboardAvoidingView>
        </Modal>
      </SafeAreaView>
    );
  }

  // If no saved techniques AND in library tab, show empty state
  if (activeTab === 'library' && (!savedTechniques || savedTechniques.length === 0)) {
    return (
      <View style={styles.container}>
        {/* CustomHeader */}
        <View style={styles.headerContainer}>
          <TouchableOpacity onPress={() => setActiveTab('library')}>
            <Text style={[styles.tabTitle, activeTab === 'library' ? styles.activeTab : styles.inactiveTab]}>Saved Library</Text>
          </TouchableOpacity>
          <TouchableOpacity onPress={() => setActiveTab('collections')}>
            <Text style={[styles.tabTitle, activeTab === 'collections' ? styles.activeTab : styles.inactiveTab]}>Collections</Text>
          </TouchableOpacity>
        </View>

        <View style={styles.emptyContainer}>
          <View style={styles.emptyIconContainer}>
            <Bookmark size={48} color={THEME.textSecondary} />
          </View>
          <Text style={styles.emptyTitle}>No Saved Techniques</Text>
          <Text style={styles.emptySubtitle}>
            Tap the bookmark icon on any technique{'\n'}to save it for later.
          </Text>
        </View>
      </View>
    );
  }

  const handleDeletePress = (url) => {
    Alert.alert(
      "Delete Technique",
      "Are you sure you want to remove this technique from your library?",
      [
        { text: "Cancel", style: "cancel" },
        { text: "Delete", style: "destructive", onPress: () => onDelete(url) }
      ]
    );
  };

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.headerContainer}>
        <TouchableOpacity onPress={() => setActiveTab('library')}>
          <Text style={[styles.tabTitle, activeTab === 'library' ? styles.activeTab : styles.inactiveTab]}>Saved Library</Text>
        </TouchableOpacity>
        <TouchableOpacity onPress={() => setActiveTab('collections')}>
          <Text style={[styles.tabTitle, activeTab === 'collections' ? styles.activeTab : styles.inactiveTab]}>Collections</Text>
        </TouchableOpacity>
      </View>

      {activeTab === 'library' ? (
        <ScrollView style={styles.scrollContainer} contentContainerStyle={styles.contentContainer}>
          <View style={styles.grid}>
            {savedTechniques.map((tech, index) => (
              <View key={index} style={styles.cardContainer}>
                <TouchableOpacity
                  style={styles.card}
                  onPress={() => handleCardPress(tech)}
                >
                  <Image source={{ uri: tech.gifUrl }} style={styles.image} resizeMode="cover" />
                  <View style={styles.cardOverlay}>
                    <Text style={styles.cardTitle} numberOfLines={2}>{tech.name}</Text>
                    {tech.isPlan && <Text style={{ color: THEME.accent, fontSize: 10, fontWeight: 'bold' }}>STUDY PLAN</Text>}
                  </View>
                </TouchableOpacity>
                <TouchableOpacity
                  style={styles.deleteButton}
                  onPress={() => handleDeletePress(tech.gifUrl)}
                >
                  <Trash2 size={16} color="#FFF" />
                </TouchableOpacity>
              </View>
            ))}
          </View>
        </ScrollView>
      ) : (
        <ScrollView style={styles.scrollContainer} contentContainerStyle={styles.contentContainer}>
          <TouchableOpacity
            style={styles.createCollectionButton}
            onPress={() => setIsModalVisible(true)}
          >
            <View style={styles.createCollectionLeft}>
              <Plus size={20} color={THEME.textPrimary} style={{ marginRight: 8 }} />
              <Text style={styles.createCollectionText}>Create new collection</Text>
            </View>
            <ChevronRight size={20} color={THEME.textSecondary} />
          </TouchableOpacity>

          <View style={styles.grid}>
            {collections.map((collection) => {
              // Get the last item as the cover image (most recently added)
              const coverImage = collection.items && collection.items.length > 0
                ? collection.items[collection.items.length - 1]
                : null;

              return (
                <View key={collection.id} style={styles.collectionCardContainer}>
                  <TouchableOpacity
                    style={styles.collectionCard}
                    onPress={() => setViewingCollection(collection)}
                  >
                    {coverImage && (
                      <Image
                        source={{ uri: coverImage }}
                        style={[StyleSheet.absoluteFill, { borderRadius: 16 }]}
                        resizeMode="cover"
                      />
                    )}

                    {/* Dark gradient/overlay for text visibility */}
                    <View style={styles.collectionOverlay} />

                    <View style={styles.collectionContent}>
                      <Text style={styles.collectionName} numberOfLines={2}>{collection.name}</Text>
                      <TouchableOpacity
                        style={styles.collectionPlusButton}
                        onPress={() => openSelectionView(collection.id)}
                      >
                        <Plus size={16} color="#FFF" />
                      </TouchableOpacity>
                    </View>
                  </TouchableOpacity>
                </View>
              );
            })}
          </View>
        </ScrollView>
      )}

      {/* Create Collection Modal */}
      <Modal
        animationType="slide"
        transparent={true}
        visible={isModalVisible}
        onRequestClose={() => setIsModalVisible(false)}
      >
        <KeyboardAvoidingView
          behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
          style={{ flex: 1 }}
        >
          <TouchableWithoutFeedback onPress={() => setIsModalVisible(false)}>
            <View style={{ flex: 1, justifyContent: 'flex-end', backgroundColor: 'rgba(0,0,0,0.5)' }}>
              <TouchableWithoutFeedback>
                <View style={styles.modalContent}>
                  <View style={styles.modalHeader}>
                    <Text style={styles.modalTitle}>{isRenaming ? 'Rename Collection' : 'New Collection'}</Text>
                    <TouchableOpacity onPress={() => {
                      setIsModalVisible(false);
                      setIsRenaming(false);
                      setNewCollectionName('');
                    }}>
                      <X size={24} color={THEME.textPrimary} />
                    </TouchableOpacity>
                  </View>

                  <View style={styles.inputContainer}>
                    <Text style={styles.inputLabel}>Name</Text>
                    <TextInput
                      style={styles.textInput}
                      placeholder="Enter collection name"
                      placeholderTextColor={THEME.textSecondary}
                      value={newCollectionName}
                      onChangeText={setNewCollectionName}
                      autoFocus
                    />
                  </View>

                  <TouchableOpacity
                    style={[styles.createButton, { opacity: newCollectionName ? 1 : 0.5 }]}
                    disabled={!newCollectionName}
                    onPress={handleSaveCollection}
                  >
                    <Text style={styles.createButtonText}>{isRenaming ? 'Save Changes' : 'Create Collection'}</Text>
                  </TouchableOpacity>
                </View>
              </TouchableWithoutFeedback>
            </View>
          </TouchableWithoutFeedback>
        </KeyboardAvoidingView>
      </Modal>
      {/* Study Plan Modal */}
      <TechniqueStudyView
        isVisible={!!viewingPlan}
        onClose={() => setViewingPlan(null)}
        plan={viewingPlan ? viewingPlan.planData : []}
        onDelete={() => handleDeleteSavedPlan(viewingPlan)}
      />
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: THEME.background,
  },
  headerContainer: {
    flexDirection: 'row',
    paddingHorizontal: 20,
    paddingTop: 0, // Using SafeAreaView to handle top padding
    paddingBottom: 20,
    gap: 20,
    alignItems: 'center', // Changed from baseline to center
    justifyContent: 'center', // Center on screen
    backgroundColor: THEME.background,
  },
  tabTitle: {
    fontSize: 24, // Slightly smaller than original 28 to fit two
    fontWeight: 'bold',
  },
  activeTab: {
    color: '#FFFFFF',
  },
  inactiveTab: {
    color: '#666666', // Grey for inactive
  },
  scrollContainer: {
    flex: 1,
  },
  contentContainer: {
    padding: 20,
    paddingTop: 0,
    paddingBottom: 100, // Space for bottom nav
  },
  emptyContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 40,
  },
  emptyIconContainer: {
    width: 100,
    height: 100,
    borderRadius: 50,
    backgroundColor: THEME.cardBackground,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 20,
  },
  emptyTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: THEME.textPrimary,
    marginBottom: 8,
  },
  emptySubtitle: {
    fontSize: 16,
    color: THEME.textSecondary,
    textAlign: 'center',
    lineHeight: 24,
  },
  grid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
    gap: 12,
  },
  cardContainer: {
    width: (width - 52) / 2, // 2 columns with padding and gap
    marginBottom: 12,
  },
  card: {
    backgroundColor: THEME.cardBackground,
    borderRadius: 16,
    overflow: 'hidden',
    height: 160,
  },
  image: {
    width: '100%',
    height: '100%',
  },
  cardOverlay: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    backgroundColor: 'rgba(0,0,0,0.7)',
    padding: 12,
  },
  cardTitle: {
    color: '#FFF',
    fontSize: 14,
    fontWeight: 'bold',
  },
  deleteButton: {
    position: 'absolute',
    top: 8,
    right: 8,
    backgroundColor: 'rgba(239, 68, 68, 0.9)',
    width: 32,
    height: 32,
    borderRadius: 16,
    justifyContent: 'center',
    alignItems: 'center',
  },
  collectionsContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  createCollectionButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: THEME.cardBackground,
    padding: 16,
    borderRadius: 12,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.1)',
  },
  createCollectionLeft: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  createCollectionText: {
    color: THEME.textPrimary,
    fontSize: 16,
    fontWeight: '600',
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.5)',
  },
  modalContent: {
    backgroundColor: THEME.cardBackground,
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    padding: 24,
    paddingBottom: 40,
    // height: 'auto', // Let content define height
  },
  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 32,
  },
  modalTitle: {
    color: THEME.textPrimary,
    fontSize: 20,
    fontWeight: 'bold',
  },
  inputContainer: {
    marginBottom: 24,
  },
  inputLabel: {
    color: THEME.textSecondary,
    fontSize: 12,
    fontWeight: 'bold',
    textTransform: 'uppercase',
    marginBottom: 8,
  },
  textInput: {
    backgroundColor: '#1E232E',
    borderRadius: 12,
    padding: 16,
    color: THEME.textPrimary,
    fontSize: 16,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.1)',
  },
  createButton: {
    backgroundColor: THEME.accent,
    padding: 16,
    borderRadius: 12,
    alignItems: 'center',
    marginTop: 'auto', // Push to bottom of content if space allows
  },
  createButtonText: {
    color: '#FFF',
    fontSize: 16,
    fontWeight: 'bold',
  },
  collectionCardContainer: {
    width: (width - 52) / 2, // Matches technique card width
    marginBottom: 12,
  },
  collectionCard: {
    backgroundColor: THEME.cardBackground,
    borderRadius: 16,
    height: 120,
    justifyContent: 'flex-end',
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.05)',
    overflow: 'hidden', // Ensure image respects border radius
  },
  collectionOverlay: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: 'rgba(0,0,0,0.3)', // Overall slight dim
  },
  collectionContent: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-end',
    padding: 12,
    backgroundColor: 'rgba(30, 30, 30, 0.85)', // Grey overlay at the bottom
    width: '100%',
  },
  collectionName: {
    color: '#FFF',
    fontSize: 14,
    fontWeight: 'bold',
    flex: 1,
    marginRight: 8,
    textAlign: 'center',
  },
  collectionPlusButton: {
    width: 24,
    height: 24,
    borderRadius: 12,
    backgroundColor: 'rgba(255,255,255,0.1)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  selectionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 20,
    paddingTop: 0,
    paddingBottom: 20,
    backgroundColor: THEME.background,
  },
  backButton: {
    padding: 8,
  },
  headerTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: THEME.textPrimary,
  },
  selectionCircleContainer: {
    position: 'absolute',
    width: '100%',
    height: '100%',
    zIndex: 10,
  },
  selectionCircle: {
    position: 'absolute',
    top: 10,
    right: 10,
    width: 24,
    height: 24,
    borderRadius: 12,
    borderWidth: 2,
    borderColor: '#FFF',
    backgroundColor: 'rgba(0,0,0,0.3)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  selectionCircleActive: {
    backgroundColor: '#E63946',
    borderColor: '#E63946',
  },
  floatingBarContainer: {
    position: 'absolute',
    bottom: 40,
    left: 0,
    right: 0,
    alignItems: 'center',
    justifyContent: 'center',
  },
  floatingBar: {
    backgroundColor: '#E63946',
    paddingVertical: 14,
    paddingHorizontal: 32,
    borderRadius: 24,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 6,
  },
  floatingBarText: {
    color: '#FFF',
    fontSize: 16,
    fontWeight: 'bold',
  },
  manageButton: {
    padding: 8,
  },
  manageButtonText: {
    color: THEME.textPrimary,
    fontSize: 16,
    fontWeight: '600',
  },
  manageMenu: {
    position: 'absolute',
    top: 55, // Directly below header elements
    right: 20, // Aligned to right
    width: 200,
    backgroundColor: '#1E232E',
    borderRadius: 12,
    padding: 8,
    zIndex: 100,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.5,
    shadowRadius: 8,
    elevation: 10,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.1)',
  },
  manageMenuItem: {
    paddingVertical: 12,
    paddingHorizontal: 12,
  },
  manageMenuText: {
    color: '#FFF',
    fontSize: 14,
    fontWeight: '500',
  },
  manageDivider: {
    height: 1,
    backgroundColor: 'rgba(255,255,255,0.1)',
    marginHorizontal: 8,
  },
  deleteModalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.7)',
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
  },
  deleteModalContent: {
    backgroundColor: '#1E232E',
    borderRadius: 20,
    padding: 24,
    width: '100%',
    maxWidth: 320,
    alignItems: 'center',
  },
  deleteModalTitle: {
    color: '#FFF',
    fontSize: 18,
    fontWeight: 'bold',
    textAlign: 'center',
    marginBottom: 8,
  },
  deleteModalSubtitle: {
    color: '#AAA',
    fontSize: 14,
    textAlign: 'center',
    marginBottom: 24,
  },
  deleteModalActions: {
    flexDirection: 'row',
    gap: 12,
    width: '100%',
  },
  deleteModalCancel: {
    flex: 1,
    padding: 12,
    borderRadius: 10,
    backgroundColor: 'rgba(255,255,255,0.1)',
    alignItems: 'center',
  },
  deleteModalCancelText: {
    color: '#FFF',
    fontWeight: '600',
  },
  deleteModalConfirm: {
    flex: 1,
    padding: 12,
    borderRadius: 10,
    backgroundColor: '#CC0000',
    alignItems: 'center',
  },
  deleteModalConfirmText: {
    color: '#FFF',
    fontWeight: '600',
  }
});

export default SavedTechniquesScreen;