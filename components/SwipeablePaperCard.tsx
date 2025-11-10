// This component displays a swipeable research paper card
import * as Haptics from 'expo-haptics';
import { useRef, useState } from 'react';
import {
    Animated,
    Dimensions,
    Linking,
    Modal,
    StyleSheet,
    Text,
    TouchableOpacity,
    TouchableWithoutFeedback,
    View
} from 'react-native';
import { PanGestureHandler, State } from 'react-native-gesture-handler';
import Colors from '../constants/Colors';
import { Paper } from '../types/Paper';

const { width, height } = Dimensions.get('window');
const SWIPE_THRESHOLD = width * 0.25;
const ROTATION_ANGLE = 10;
const LONG_PRESS_DURATION = 500;

interface SwipeablePaperCardProps {
  paper: Paper;
  onSwipeLeft?: (paper: Paper) => void;
  onSwipeRight?: (paper: Paper) => void;
  onSwipeUp?: (paper: Paper) => void;
  onSwipeDown?: (paper: Paper) => void;
  onPress?: (paper: Paper) => void;
  index?: number;
  totalCards?: number;
}

function PaperCard({ paper, onPress, glowIntensity = 0 }: { 
  paper: Paper;
  onPress?: (paper: Paper) => void;
  glowIntensity?: Animated.Value | number;
}) {
  const colors = Colors;

  const openLink = (url: string) => {
    Linking.openURL(url).catch(err => console.error('Failed to open link:', err));
  };

  const glowColor = glowIntensity instanceof Animated.Value 
    ? glowIntensity.interpolate({
        inputRange: [-1, 0, 1],
        outputRange: ['#ff4444', '#000000', '#44ff44'],
      })
    : glowIntensity > 0 ? '#44ff44' : glowIntensity < 0 ? '#ff4444' : '#000000';
  const glowOpacity = glowIntensity instanceof Animated.Value
    ? glowIntensity.interpolate({
        inputRange: [-1, 0, 1],
        outputRange: [0.8, 0, 0.8],
      })
    : Math.abs(glowIntensity as number) * 0.8;
  const shadowRadius = glowIntensity instanceof Animated.Value
    ? glowIntensity.interpolate({
        inputRange: [-1, 0, 1],
        outputRange: [20, 8, 20],
      })
    : 8 + Math.abs(glowIntensity as number) * 12;

  return (
    <Animated.View
      style={[
        styles.paperCard, 
        { 
          backgroundColor: colors.card,
          shadowColor: glowColor,
          shadowOffset: { width: 0, height: 0 },
          shadowOpacity: glowOpacity,
          shadowRadius: shadowRadius,
          elevation: glowIntensity instanceof Animated.Value
            ? glowIntensity.interpolate({
                inputRange: [-1, 0, 1],
                outputRange: [12, 4, 12],
              })
            : 4 + Math.abs(glowIntensity as number) * 8,
        }
      ]} 
    >
      <TouchableOpacity 
        style={styles.paperCardContent}
        onPress={() => onPress?.(paper)}
        activeOpacity={0.9}
      >
        {/* Header with category and date */}
        <View style={styles.cardHeader}>
          <View style={styles.categoryContainer}>
            <Text style={styles.categoryIcon}>📄</Text>
            <Text style={[styles.categoryText, { color: colors.text }]}>{paper.category}</Text>
          </View>
          <Text style={[styles.dateText, { color: colors.textSecondary }]}>
            {paper.published.toLocaleDateString()}
          </Text>
        </View>

        {/* Paper Title */}
        <Text style={[styles.title, { color: colors.text }]} numberOfLines={3}>
          {paper.title}
        </Text>

        {/* Authors */}
        <Text style={[styles.authors, { color: colors.textSecondary }]} numberOfLines={2}>
          {paper.authors.slice(0, 3).join(', ')}
          {paper.authors.length > 3 ? ` +${paper.authors.length - 3} more` : ''}
        </Text>

        {/* Claude Summary or Abstract */}
        <Text style={[styles.summary, { color: colors.textSecondary }]} numberOfLines={6}>
          {paper.claudeSummary || paper.summary}
        </Text>

        {/* Categories/Tags */}
        <View style={styles.tagsContainer}>
          {paper.categories.slice(0, 4).map((cat, index) => (
            <View key={index} style={[styles.tag, { backgroundColor: colors.tint + '20' }]}>
              <Text style={[styles.tagText, { color: colors.tint }]}>{cat}</Text>
            </View>
          ))}
        </View>

        {/* Action Buttons */}
        <View style={styles.actionButtons}>
          <TouchableOpacity 
            style={[styles.actionButton, { backgroundColor: colors.tint }]}
            onPress={() => openLink(paper.link)}
          >
            <Text style={styles.actionButtonText}>View on arXiv</Text>
          </TouchableOpacity>
          <TouchableOpacity 
            style={[styles.actionButton, { backgroundColor: colors.tint, opacity: 0.8 }]}
            onPress={() => openLink(paper.pdfLink)}
          >
            <Text style={styles.actionButtonText}>📥 PDF</Text>
          </TouchableOpacity>
        </View>
      </TouchableOpacity>
    </Animated.View>
  );
}

function PaperDetailModal({ paper, visible, onClose }: {
  paper: Paper;
  visible: boolean;
  onClose: () => void;
}) {
  const colors = Colors;

  const openLink = (url: string) => {
    Linking.openURL(url).catch(err => console.error('Failed to open link:', err));
  };

  return (
    <Modal
      visible={visible}
      transparent={true}
      animationType="fade"
      onRequestClose={onClose}
    >
      <TouchableWithoutFeedback onPress={onClose}>
        <View style={styles.modalBackdrop}>
          <TouchableWithoutFeedback>
            <View style={[styles.modalContent, { backgroundColor: colors.card }]}>
              <TouchableOpacity 
                style={styles.closeButton} 
                onPress={onClose}
              >
                <Text style={[styles.closeButtonText, { color: colors.text }]}>✕</Text>
              </TouchableOpacity>

              {/* Header */}
              <View style={styles.modalHeader}>
                <View style={styles.modalCategoryContainer}>
                  <Text style={styles.modalCategoryIcon}>📄</Text>
                  <Text style={[styles.modalCategoryText, { color: colors.text }]}>
                    {paper.category}
                  </Text>
                </View>
                <Text style={[styles.modalDateText, { color: colors.textSecondary }]}>
                  {paper.published.toLocaleDateString()}
                </Text>
              </View>

              {/* Title */}
              <Text style={[styles.modalTitle, { color: colors.text }]}>
                {paper.title}
              </Text>

              {/* Authors */}
              <Text style={[styles.modalAuthors, { color: colors.textSecondary }]}>
                {paper.authors.join(', ')}
              </Text>

              {/* Summary */}
              <Text style={[styles.modalSummary, { color: colors.textSecondary }]}>
                {paper.summary}
              </Text>

              {/* Categories */}
              <View style={styles.modalCategoriesContainer}>
                <Text style={[styles.modalCategoriesTitle, { color: colors.text }]}>Categories:</Text>
                <View style={styles.modalCategoriesList}>
                  {paper.categories.map((cat, index) => (
                    <View key={index} style={[styles.modalTag, { backgroundColor: colors.tint + '20' }]}>
                      <Text style={[styles.modalTagText, { color: colors.tint }]}>{cat}</Text>
                    </View>
                  ))}
                </View>
              </View>

              {/* Metadata */}
              <View style={styles.modalMetadata}>
                <Text style={[styles.modalMetadataText, { color: colors.textSecondary }]}>
                  🆔 arXiv ID: {paper.id}
                </Text>
                <Text style={[styles.modalMetadataText, { color: colors.textSecondary }]}>
                  📅 Published: {paper.published.toLocaleDateString()}
                </Text>
                {paper.updated && (
                  <Text style={[styles.modalMetadataText, { color: colors.textSecondary }]}>
                    🔄 Updated: {paper.updated.toLocaleDateString()}
                  </Text>
                )}
              </View>

              {/* Action Buttons */}
              <View style={styles.modalActionButtons}>
                <TouchableOpacity 
                  style={[styles.modalActionButton, { backgroundColor: colors.tint }]}
                  onPress={() => openLink(paper.link)}
                >
                  <Text style={styles.modalActionButtonText}>View on arXiv</Text>
                </TouchableOpacity>
                <TouchableOpacity 
                  style={[styles.modalActionButton, { backgroundColor: colors.tint, opacity: 0.8, marginLeft: 8 }]}
                  onPress={() => openLink(paper.pdfLink)}
                >
                  <Text style={styles.modalActionButtonText}>📥 PDF</Text>
                </TouchableOpacity>
              </View>
            </View>
          </TouchableWithoutFeedback>
        </View>
      </TouchableWithoutFeedback>
    </Modal>
  );
}

export default function SwipeablePaperCard({
  paper,
  onSwipeLeft,
  onSwipeRight,
  onSwipeUp,
  onSwipeDown,
  onPress,
  index = 0,
  totalCards = 1,
}: SwipeablePaperCardProps) {
  const colors = Colors;
  const [isSwiping, setIsSwiping] = useState(false);
  const [swipeDirection, setSwipeDirection] = useState<'left' | 'right' | 'up' | 'down' | null>(null);
  const [isDetailModalVisible, setIsDetailModalVisible] = useState(false);
  const [showSummaryPopup, setShowSummaryPopup] = useState(false);

  const translateX = useRef(new Animated.Value(0)).current;
  const translateY = useRef(new Animated.Value(0)).current;
  const rotate = useRef(new Animated.Value(0)).current;
  const scale = useRef(new Animated.Value(1)).current;
  const opacity = useRef(new Animated.Value(1)).current;
  const glowIntensity = useRef(new Animated.Value(0)).current;
  const longPressTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const handleCardTap = () => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light).catch(() => {});
    setShowSummaryPopup(true);
  };

  const handleSwipe = (direction: 'left' | 'right' | 'up' | 'down') => {
    setIsSwiping(true);
    setSwipeDirection(direction);
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium).catch(() => {});

    const isMoveToBack = direction === 'left' || direction === 'down';
    if (isMoveToBack) {
      requestAnimationFrame(() => {
        switch (direction) {
          case 'left':
            onSwipeLeft?.(paper);
            break;
          case 'down':
            onSwipeDown?.(paper);
            break;
        }
      });

      Animated.parallel([
        Animated.spring(translateX, { toValue: 0, useNativeDriver: true }),
        Animated.spring(translateY, { toValue: 0, useNativeDriver: true }),
        Animated.spring(rotate, { toValue: 0, useNativeDriver: true }),
        Animated.spring(glowIntensity, { toValue: 0, useNativeDriver: false }),
      ]).start();
      setSwipeDirection(null);
      setIsSwiping(false);
    } else {
      const targetX = direction === 'right' ? width * 1.5 : 0;
      const targetY = direction === 'up' ? -height * 1.5 : 0;
      const targetRotate = direction === 'right' ? ROTATION_ANGLE : 0;

      Animated.parallel([
        Animated.timing(translateX, { toValue: targetX, duration: 300, useNativeDriver: true }),
        Animated.timing(translateY, { toValue: targetY, duration: 300, useNativeDriver: true }),
        Animated.timing(rotate, { toValue: targetRotate, duration: 300, useNativeDriver: true }),
        Animated.timing(opacity, { toValue: 0, duration: 300, useNativeDriver: true }),
      ]).start(() => {
        requestAnimationFrame(() => {
          switch (direction) {
            case 'right':
              onSwipeRight?.(paper);
              break;
            case 'up':
              onSwipeUp?.(paper);
              break;
          }
        });
      });
    }
  };

  const handleLongPress = () => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Heavy).catch(() => {});
    setIsDetailModalVisible(true);
  };

  const handleCloseModal = () => {
    setIsDetailModalVisible(false);
  };

  const onGestureEvent = Animated.event(
    [{ nativeEvent: { translationX: translateX, translationY: translateY } }],
    { useNativeDriver: true }
  );

  const onHandlerStateChange = (event: any) => {
    const { state, translationX, translationY } = event.nativeEvent;

    if (state === State.BEGAN) {
      longPressTimerRef.current = setTimeout(() => {
        handleLongPress();
      }, LONG_PRESS_DURATION);
    }

    if (state === State.ACTIVE) {
      if (longPressTimerRef.current) {
        clearTimeout(longPressTimerRef.current);
        longPressTimerRef.current = null;
      }

      const rotation = (translationX / width) * ROTATION_ANGLE;
      rotate.setValue(rotation);

      const glowValue = translationX / (width * 0.5);
      glowIntensity.setValue(glowValue);

      if (Math.abs(translationX) > Math.abs(translationY)) {
        setSwipeDirection(translationX > 0 ? 'right' : 'left');
      } else {
        setSwipeDirection(translationY > 0 ? 'down' : 'up');
      }
    }

    if (state === State.END) {
      if (longPressTimerRef.current) {
        clearTimeout(longPressTimerRef.current);
        longPressTimerRef.current = null;
      }

      const absX = Math.abs(translationX);
      const absY = Math.abs(translationY);

      if (absX > SWIPE_THRESHOLD || absY > SWIPE_THRESHOLD) {
        let direction: 'left' | 'right' | 'up' | 'down';
        if (absX > absY) {
          direction = translationX > 0 ? 'right' : 'left';
        } else {
          direction = translationY > 0 ? 'down' : 'up';
        }
        handleSwipe(direction);
      } else {
        Animated.parallel([
          Animated.spring(translateX, { toValue: 0, useNativeDriver: true }),
          Animated.spring(translateY, { toValue: 0, useNativeDriver: true }),
          Animated.spring(rotate, { toValue: 0, useNativeDriver: true }),
          Animated.spring(glowIntensity, { toValue: 0, useNativeDriver: false }),
        ]).start();
        setSwipeDirection(null);
      }
    }
  };

  const getSwipeOverlay = () => {
    if (!swipeDirection) return null;

    const circleColors = {
      left: '#ff4444',
      right: '#44ff44',
      up: '#4444ff',
      down: '#ffaa44',
    };

    return (
      <Animated.View style={styles.swipeOverlay}>
        <View
          style={[
            styles.swipeCircle,
            { backgroundColor: circleColors[swipeDirection] + '40' },
          ]}
        />
      </Animated.View>
    );
  };

  const cardScale = index === 0 ? 1 : Math.max(0.9 - (index * 0.05), 0.8);
  const cardTranslateY = index === 0 ? 0 : index * 8;
  const cardOpacity = index === 0 ? 1 : Math.max(0.8 - (index * 0.1), 0.6);

  const cardStyle = {
    transform: [
      { translateX: index === 0 ? translateX : 0 },
      { translateY: index === 0 ? translateY : cardTranslateY },
      { 
        rotate: index === 0 
          ? rotate.interpolate({
              inputRange: [-ROTATION_ANGLE, 0, ROTATION_ANGLE],
              outputRange: [`-${ROTATION_ANGLE}deg`, '0deg', `${ROTATION_ANGLE}deg`],
            })
          : '0deg'
      },
      { scale: index === 0 ? scale : cardScale },
    ],
    opacity: index === 0 ? opacity : cardOpacity,
    zIndex: totalCards - index,
  };

  if (index === 0) {
    return (
      <>
        <Animated.View style={[styles.container, cardStyle]}>
          {getSwipeOverlay()}
          <PanGestureHandler
            onGestureEvent={onGestureEvent}
            onHandlerStateChange={onHandlerStateChange}
          >
            <Animated.View style={styles.cardContainer}>
              <PaperCard paper={paper} onPress={handleCardTap} glowIntensity={glowIntensity} />
            </Animated.View>
          </PanGestureHandler>
        </Animated.View>
        <PaperDetailModal
          paper={paper}
          visible={isDetailModalVisible}
          onClose={handleCloseModal}
        />
        
        {/* AI Summary Popup */}
        <Modal
          visible={showSummaryPopup}
          transparent={true}
          animationType="fade"
          onRequestClose={() => setShowSummaryPopup(false)}
        >
          <TouchableWithoutFeedback onPress={() => setShowSummaryPopup(false)}>
            <View style={styles.summaryPopupBackdrop}>
              <TouchableWithoutFeedback>
                <View style={[styles.summaryPopupContent, { backgroundColor: colors.card }]}>
                  <View style={styles.summaryPopupHeader}>
                    <Text style={styles.summaryPopupIcon}>🤖</Text>
                    <Text style={[styles.summaryPopupTitle, { color: colors.tint }]}>
                      AI Summary
                    </Text>
                  </View>
                  <Text style={[styles.summaryPopupText, { color: colors.text }]}>
                    {paper.claudeSummary || paper.summary}
                  </Text>
                  <Text style={[styles.summaryPopupHint, { color: colors.textSecondary }]}>
                    Tap anywhere to close
                  </Text>
                </View>
              </TouchableWithoutFeedback>
            </View>
          </TouchableWithoutFeedback>
        </Modal>
      </>
    );
  }

  return (
    <Animated.View style={[styles.container, cardStyle]}>
      <View style={styles.cardContainer}>
        <PaperCard paper={paper} onPress={handleCardTap} glowIntensity={0} />
      </View>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  container: {
    position: 'absolute',
    width: width - 32,
    height: height * 0.7,
    alignItems: 'center',
    justifyContent: 'center',
  },
  cardContainer: {
    width: '100%',
    height: '100%',
    borderRadius: 50,
    overflow: 'hidden',
  },
  paperCard: {
    flex: 1,
    borderRadius: 20,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.15,
    shadowRadius: 16,
    elevation: 8,
  },
  paperCardContent: {
    flex: 1,
    padding: 20,
    borderRadius: 20,
  },
  cardHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 16,
    paddingBottom: 12,
    borderBottomWidth: 1,
    borderBottomColor: 'rgba(0, 0, 0, 0.08)',
  },
  categoryContainer: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  categoryIcon: {
    fontSize: 20,
    marginRight: 8,
  },
  categoryText: {
    fontSize: 14,
    fontWeight: '600',
  },
  dateText: {
    fontSize: 12,
    fontWeight: '500',
  },
  title: {
    fontSize: 20,
    fontWeight: '800',
    marginBottom: 12,
    lineHeight: 26,
    letterSpacing: -0.5,
  },
  authors: {
    fontSize: 13,
    fontWeight: '600',
    marginBottom: 12,
    opacity: 0.8,
  },
  summary: {
    fontSize: 14,
    lineHeight: 20,
    marginBottom: 16,
    opacity: 0.8,
  },
  tagsContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    marginBottom: 16,
  },
  tag: {
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 12,
    marginRight: 6,
    marginBottom: 6,
  },
  tagText: {
    fontSize: 11,
    fontWeight: '600',
  },
  actionButtons: {
    marginTop: 'auto',
    paddingTop: 16,
    flexDirection: 'row',
    gap: 8,
  },
  actionButton: {
    flex: 1,
    paddingVertical: 12,
    paddingHorizontal: 16,
    borderRadius: 16,
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.2,
    shadowRadius: 8,
    elevation: 4,
  },
  actionButtonText: {
    color: '#fff',
    fontSize: 14,
    fontWeight: '700',
  },
  swipeOverlay: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    borderRadius: 20,
    zIndex: 10,
    justifyContent: 'center',
    alignItems: 'center',
  },
  swipeCircle: {
    width: 120,
    height: 120,
    borderRadius: 60,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 12,
    elevation: 8,
  },
  // Modal styles
  modalBackdrop: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    justifyContent: 'center',
    alignItems: 'center',
    padding: 10,
  },
  modalContent: {
    width: '100%',
    maxWidth: 400,
    maxHeight: '90%',
    borderRadius: 16,
    padding: 20,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 12,
    elevation: 8,
  },
  closeButton: {
    position: 'absolute',
    top: 12,
    right: 12,
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: 'rgba(0, 0, 0, 0.1)',
    justifyContent: 'center',
    alignItems: 'center',
    zIndex: 1,
  },
  closeButtonText: {
    fontSize: 18,
    fontWeight: 'bold',
  },
  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 16,
    marginTop: 8,
  },
  modalCategoryContainer: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  modalCategoryIcon: {
    fontSize: 20,
    marginRight: 8,
  },
  modalCategoryText: {
    fontSize: 16,
    fontWeight: '600',
  },
  modalDateText: {
    fontSize: 12,
    fontWeight: '500',
  },
  modalTitle: {
    fontSize: 22,
    fontWeight: 'bold',
    marginBottom: 12,
    lineHeight: 28,
  },
  modalAuthors: {
    fontSize: 14,
    fontWeight: '600',
    marginBottom: 16,
  },
  modalSummary: {
    fontSize: 15,
    lineHeight: 22,
    marginBottom: 20,
  },
  modalCategoriesContainer: {
    marginBottom: 20,
  },
  modalCategoriesTitle: {
    fontSize: 16,
    fontWeight: '600',
    marginBottom: 8,
  },
  modalCategoriesList: {
    flexDirection: 'row',
    flexWrap: 'wrap',
  },
  modalTag: {
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 12,
    marginRight: 6,
    marginBottom: 6,
  },
  modalTagText: {
    fontSize: 12,
    fontWeight: '600',
  },
  modalMetadata: {
    marginBottom: 20,
    padding: 12,
    backgroundColor: 'rgba(0, 0, 0, 0.05)',
    borderRadius: 8,
  },
  modalMetadataText: {
    fontSize: 12,
    marginBottom: 4,
  },
  modalActionButtons: {
    flexDirection: 'row',
    justifyContent: 'center',
  },
  modalActionButton: {
    paddingVertical: 12,
    paddingHorizontal: 20,
    borderRadius: 8,
    alignItems: 'center',
    minWidth: 100,
  },
  modalActionButtonText: {
    color: '#fff',
    fontSize: 15,
    fontWeight: '600',
  },
  // AI Summary Popup styles
  summaryPopupBackdrop: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.7)',
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
  },
  summaryPopupContent: {
    width: '100%',
    maxWidth: 400,
    borderRadius: 20,
    padding: 24,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.3,
    shadowRadius: 16,
    elevation: 12,
    borderWidth: 3,
    borderColor: '#DE7356',
  },
  summaryPopupHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 16,
    justifyContent: 'center',
  },
  summaryPopupIcon: {
    fontSize: 24,
    marginRight: 8,
  },
  summaryPopupTitle: {
    fontSize: 18,
    fontWeight: '700',
    letterSpacing: 0.5,
  },
  summaryPopupText: {
    fontSize: 16,
    lineHeight: 24,
    fontWeight: '500',
    marginBottom: 16,
    textAlign: 'center',
  },
  summaryPopupHint: {
    fontSize: 12,
    textAlign: 'center',
    opacity: 0.6,
    fontStyle: 'italic',
  },
});

