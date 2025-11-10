// This component manages a stack of swipeable research paper cards
import * as Haptics from 'expo-haptics';
import React, { useState } from 'react';
import {
    Dimensions,
    StyleSheet,
    Text,
    TouchableOpacity,
    View
} from 'react-native';
import { GestureHandlerRootView } from 'react-native-gesture-handler';

import Colors from '../constants/Colors';
import { Paper } from '../types/Paper';
import SwipeablePaperCard from './SwipeablePaperCard';

const { width, height } = Dimensions.get('window');

interface SwipeablePaperDeckProps {
  papers: Paper[];
  onPaperPress?: (paper: Paper) => void;
  onPaperSaved?: (paper: Paper) => void;
  onDeckEmpty?: () => void;
}

export default function SwipeablePaperDeck({
  papers,
  onPaperPress,
  onPaperSaved,
  onDeckEmpty,
}: SwipeablePaperDeckProps) {
  const colors = Colors;
  
  const [currentIndex, setCurrentIndex] = useState(0);
  const [deckPapers, setDeckPapers] = useState<Paper[]>(papers);
  const [swipedPapers, setSwipedPapers] = useState<{
    paper: Paper;
    direction: 'left' | 'right' | 'up' | 'down';
  }[]>([]);

  // Swipe left: Skip - move to back of deck
  const handleSwipeLeft = (paper: Paper) => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium).catch(() => {});
    
    setDeckPapers(prevPapers => {
      const newPapers = [...prevPapers];
      newPapers.splice(currentIndex, 1);
      newPapers.push(paper);
      return newPapers;
    });
    
    setSwipedPapers(prev => [...prev, { paper, direction: 'left' }]);
  };

  // Swipe right: Save/Like - remove from deck
  const handleSwipeRight = (paper: Paper) => {
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    
    // Call the save callback
    onPaperSaved?.(paper);
    
    setDeckPapers(prevPapers => {
      const newPapers = [...prevPapers];
      newPapers.splice(currentIndex, 1);
      return newPapers;
    });
    
    setSwipedPapers(prev => [...prev, { paper, direction: 'right' }]);
    setCurrentIndex(prev => Math.min(prev, deckPapers.length - 2));
  };

  // Swipe up: Bookmark - remove from deck
  const handleSwipeUp = (paper: Paper) => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light).catch(() => {});
    
    setDeckPapers(prevPapers => {
      const newPapers = [...prevPapers];
      newPapers.splice(currentIndex, 1);
      return newPapers;
    });
    
    setSwipedPapers(prev => [...prev, { paper, direction: 'up' }]);
    setCurrentIndex(prev => Math.min(prev, deckPapers.length - 2));
  };

  // Swipe down: Save for later - move to back of deck
  const handleSwipeDown = (paper: Paper) => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Heavy).catch(() => {});
    
    setDeckPapers(prevPapers => {
      const newPapers = [...prevPapers];
      newPapers.splice(currentIndex, 1);
      newPapers.push(paper);
      return newPapers;
    });
    
    setSwipedPapers(prev => [...prev, { paper, direction: 'down' }]);
  };

  // Undo last swipe
  const handleUndo = () => {
    if (swipedPapers.length > 0) {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light).catch(() => {});
      
      const lastSwipe = swipedPapers[swipedPapers.length - 1];
      const { paper, direction } = lastSwipe;
      
      if (direction === 'left' || direction === 'down') {
        setDeckPapers(prevPapers => {
          const newPapers = [...prevPapers];
          newPapers.pop();
          newPapers.splice(currentIndex, 0, paper);
          return newPapers;
        });
      } else {
        setDeckPapers(prevPapers => {
          const newPapers = [...prevPapers];
          newPapers.splice(currentIndex, 0, paper);
          return newPapers;
        });
        setCurrentIndex(prev => prev - 1);
      }
      
      setSwipedPapers(prev => prev.slice(0, -1));
    }
  };

  // Check if deck is empty
  React.useEffect(() => {
    if (deckPapers.length === 0) {
      onDeckEmpty?.();
    }
  }, [deckPapers.length, onDeckEmpty]);

  // Empty state
  if (deckPapers.length === 0) {
    return (
      <View style={[styles.emptyContainer, { backgroundColor: colors.background }]}>
        <Text style={[styles.emptyTitle, { color: colors.text }]}>
          🎉 All Papers Reviewed!
        </Text>
        <Text style={[styles.emptySubtitle, { color: colors.icon }]}>
          You've reviewed all available papers
        </Text>
      </View>
    );
  }

  return (
    <GestureHandlerRootView style={styles.gestureRoot}>
      <View style={styles.container}>
        
        {/* Card Stack */}
        <View style={styles.cardStack}>
          {deckPapers.slice(currentIndex, currentIndex + 3).map((paper, index) => (
            <SwipeablePaperCard
              key={`${paper.id}-${currentIndex + index}`}
              paper={paper}
              onSwipeLeft={handleSwipeLeft}
              onSwipeRight={handleSwipeRight}
              onSwipeUp={handleSwipeUp}
              onSwipeDown={handleSwipeDown}
              onPress={onPaperPress}
              index={index}
              totalCards={3}
            />
          ))}
        </View>

        {/* Control Buttons */}
        <View style={styles.controlButtons}>
          <TouchableOpacity
            style={[styles.controlButton, { backgroundColor: colors.icon + '20' }]}
            onPress={handleUndo}
            disabled={swipedPapers.length === 0}
          >
            <Text style={[styles.controlButtonText, { color: colors.text }]}>↶ Undo</Text>
          </TouchableOpacity>
        </View>
      </View>
    </GestureHandlerRootView>
  );
}

const styles = StyleSheet.create({
  gestureRoot: {
    flex: 1,
  },
  container: {
    flex: 1,
    padding: 8,
  },
  cardStack: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    position: 'relative',
  },
  emptyContainer: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    padding: 16,
  },
  emptyTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    marginBottom: 8,
    textAlign: 'center',
  },
  emptySubtitle: {
    fontSize: 14,
    textAlign: 'center',
    marginBottom: 16,
  },
  controlButtons: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    marginBottom: 12,
  },
  controlButton: {
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 6,
  },
  controlButtonText: {
    fontSize: 12,
    fontWeight: '600',
  },
});
