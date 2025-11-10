// This is the main screen of our app - it shows AI research papers from arXiv
// Think of this as the "home page" where users spend most of their time

// Import the libraries and tools we need
import { useEffect, useState } from 'react'; // React library and hooks for managing data
import {
  ActivityIndicator,
  Modal,
  SafeAreaView,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View
} from 'react-native';

import SwipeablePaperDeck from '../../components/SwipeablePaperDeck';
import Colors from '../../constants/Colors';
import { useSavedPapers } from '../../contexts/SavedPapersContext';
import { fetchAIPapers } from '../../services/arxivService';
import { Paper } from '../../types/Paper';

// Define category options
const CATEGORIES = [
  { id: 'all', label: 'All Categories', query: 'cat:cs.AI OR cat:cs.LG OR cat:cs.CL OR cat:cs.CV OR cat:cs.NE OR cat:stat.ML' },
  { id: 'cs.AI', label: 'Artificial Intelligence', query: 'cat:cs.AI' },
  { id: 'cs.LG', label: 'Machine Learning', query: 'cat:cs.LG' },
  { id: 'cs.CL', label: 'Natural Language Processing', query: 'cat:cs.CL' },
  { id: 'cs.CV', label: 'Computer Vision', query: 'cat:cs.CV' },
  { id: 'cs.NE', label: 'Neural Computing', query: 'cat:cs.NE' },
  { id: 'stat.ML', label: 'Statistics - ML', query: 'cat:stat.ML' },
];

// This is our main component - it's like a function that returns the UI
export default function PaperBrowsingScreen() {
  // Hook to access the color scheme (dark or light mode)
  const colors = Colors;
  
  // Get saved papers context
  const { savePaper } = useSavedPapers();
  
  // State management - this is how we store data that can change
  const [papers, setPapers] = useState<Paper[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [selectedCategory, setSelectedCategory] = useState('all');
  const [filterModalVisible, setFilterModalVisible] = useState(false);

  // Fetch papers when component mounts or category changes
  useEffect(() => {
    const loadPapers = async () => {
      try {
        setLoading(true);
        setError(null);
        const category = CATEGORIES.find(c => c.id === selectedCategory);
        const fetchedPapers = await fetchAIPapers({ 
          maxResults: 10,
          query: category?.query 
        });
        setPapers(fetchedPapers);
        setError(null);
      } catch (err) {
        console.error('Error loading papers:', err);
        setError('Failed to load papers. Please check your connection.');
      } finally {
        setLoading(false);
      }
    };

    loadPapers();
  }, [selectedCategory]);

  // Event handler for when a user taps on a paper card
  const handlePaperPress = (paper: Paper) => {
    console.log('Paper pressed:', paper.title);
  };

  // Event handler for when a paper is saved (swiped right)
  const handlePaperSaved = (paper: Paper) => {
    savePaper(paper);
    console.log('Paper saved:', paper.title);
  };

  // Event handler for when all papers have been swiped
  const handleDeckEmpty = () => {
    console.log('All papers have been reviewed!');
  };

  // Get current category label
  const currentCategoryLabel = CATEGORIES.find(c => c.id === selectedCategory)?.label || 'All Categories';

  // This is what gets displayed on screen - the UI structure
  return (
    // SafeAreaView ensures content doesn't overlap with phone's notch or camera
    <SafeAreaView style={[styles.container, { backgroundColor: colors.background }]}>
      
      {/* Header Section */}
      <View style={styles.headerContainer}>
        <View style={styles.headerContent}>
          <TouchableOpacity 
            style={[styles.filterButton, { backgroundColor: colors.tint }]}
            onPress={() => setFilterModalVisible(true)}
          >
            <Text style={styles.filterButtonText}>🔍 Filter</Text>
          </TouchableOpacity>
        </View>
        
        {/* Active Filter Indicator */}
        {selectedCategory !== 'all' && (
          <View style={styles.activeFilterContainer}>
            <Text style={[styles.activeFilterText, { color: colors.textSecondary }]}>
              Showing: {currentCategoryLabel}
            </Text>
            <TouchableOpacity onPress={() => setSelectedCategory('all')}>
              <Text style={[styles.clearFilterText, { color: colors.tint }]}>Clear</Text>
            </TouchableOpacity>
          </View>
        )}
      </View>
      
      {/* Paper Deck Section - The main area where users swipe cards */}
      <View style={styles.deckContainer}>
        {loading ? (
          <View style={styles.loadingContainer}>
            <ActivityIndicator size="large" color={colors.tint} />
            <Text style={[styles.loadingText, { color: colors.text }]}>
              Loading papers from arXiv...
            </Text>
          </View>
        ) : error ? (
          <View style={styles.errorContainer}>
            <Text style={[styles.errorText, { color: colors.text }]}>
              {error}
            </Text>
          </View>
        ) : (
          <>
            <SwipeablePaperDeck
              papers={papers}
              onPaperPress={handlePaperPress}
              onPaperSaved={handlePaperSaved}
              onDeckEmpty={handleDeckEmpty}
            />
            
            {/* Swipe Instructions */}
            <View style={styles.instructionsContainer}>
              <Text style={[styles.instructionsText, { color: colors.textSecondary }]}>
                Swipe ← to skip • Swipe → to save • Long press for details
              </Text>
            </View>
          </>
        )}
      </View>

      {/* Filter Modal */}
      <Modal
        visible={filterModalVisible}
        animationType="slide"
        transparent={true}
        onRequestClose={() => setFilterModalVisible(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={[styles.modalContent, { backgroundColor: colors.background }]}>
            <View style={styles.modalHeader}>
              <Text style={[styles.modalTitle, { color: colors.text }]}>
                Select Category
              </Text>
              <TouchableOpacity onPress={() => setFilterModalVisible(false)}>
                <Text style={[styles.modalCloseText, { color: colors.tint }]}>✕</Text>
              </TouchableOpacity>
            </View>

            <ScrollView style={styles.categoriesContainer}>
              {CATEGORIES.map(category => (
                <TouchableOpacity
                  key={category.id}
                  style={[
                    styles.categoryOption,
                    selectedCategory === category.id && 
                    { backgroundColor: colors.tint }
                  ]}
                  onPress={() => {
                    setSelectedCategory(category.id);
                    setFilterModalVisible(false);
                  }}
                >
                  <Text 
                    style={[
                      styles.categoryText,
                      { color: selectedCategory === category.id ? '#FFFFFF' : colors.text }
                    ]}
                  >
                    {category.label}
                  </Text>
                </TouchableOpacity>
              ))}
            </ScrollView>
          </View>
        </View>
      </Modal>
    </SafeAreaView>
  );
}

// Styles define how our components look
const styles = StyleSheet.create({
  // Main container - takes up the full screen
  container: {
    flex: 1,  // Take up all available space
  },
  
  // Header section
  headerContainer: {
    paddingHorizontal: 20,
    paddingTop: 16,
    paddingBottom: 8,
  },
  
  headerContent: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 20,
  },
  
  titleSection: {
    flex: 1,
    marginRight: 16,
  },
  
  headerTitle: {
    fontSize: 28,
    fontWeight: 'bold',
    lineHeight: 34,
  },

  headerSubtitle: {
    fontSize: 14,
    marginTop: 4,
  },
  
  // Paper Deck Section - The main area where users swipe cards
  deckContainer: {
    flex: 1,  // Take up all available space
    justifyContent: 'center',  // Center content vertically
    alignItems: 'center',  // Center content horizontally
    paddingHorizontal: 16,  // Space on left and right
    paddingTop: 20,
  },

  // Loading state
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },

  loadingText: {
    marginTop: 16,
    fontSize: 16,
  },

  // Error state
  errorContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
  },

  errorText: {
    fontSize: 16,
    textAlign: 'center',
  },
  
  // Instructions at bottom
  instructionsContainer: {
    position: 'absolute',
    bottom: 30,
    left: 20,
    right: 20,
    alignItems: 'center',
  },
  
  instructionsText: {
    fontSize: 12,
    textAlign: 'center',
    opacity: 0.7,
  },

  // Filter button
  filterButton: {
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 20,
    flexDirection: 'row',
    alignItems: 'center',
  },

  filterButtonText: {
    color: '#FFFFFF',
    fontSize: 14,
    fontWeight: '600',
  },

  // Active filter indicator
  activeFilterContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingTop: 8,
    paddingBottom: 4,
  },

  activeFilterText: {
    fontSize: 13,
    fontWeight: '500',
  },

  clearFilterText: {
    fontSize: 13,
    fontWeight: '600',
  },

  // Modal styles
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    justifyContent: 'flex-end',
  },

  modalContent: {
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
    paddingTop: 20,
    paddingBottom: 40,
    maxHeight: '70%',
  },

  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingBottom: 16,
    borderBottomWidth: 1,
    borderBottomColor: 'rgba(0, 0, 0, 0.1)',
  },

  modalTitle: {
    fontSize: 20,
    fontWeight: 'bold',
  },

  modalCloseText: {
    fontSize: 28,
    fontWeight: '300',
  },

  categoriesContainer: {
    paddingHorizontal: 20,
    paddingTop: 12,
  },

  categoryOption: {
    paddingVertical: 16,
    paddingHorizontal: 20,
    borderRadius: 12,
    marginBottom: 8,
    backgroundColor: 'rgba(0, 0, 0, 0.05)',
  },

  categoryText: {
    fontSize: 16,
    fontWeight: '500',
  },
});
