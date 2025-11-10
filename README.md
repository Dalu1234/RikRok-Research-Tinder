# RikRok - AI Research Paper Discovery App

## Overview
RikRok is a modern mobile application that transforms the way researchers and AI enthusiasts discover and engage with cutting-edge research papers. Built with React Native and Expo, the app provides an intuitive, Tinder-style swipe interface for browsing the latest AI research from arXiv.

## Key Features

### 📄 Smart Paper Discovery
- **arXiv Integration**: Automatically fetches the latest research papers from arXiv in AI/ML categories (cs.AI, cs.LG, cs.CL, cs.CV, cs.NE)
- **AI-Powered Summaries**: Uses Claude AI to generate concise 3-sentence summaries of research abstracts, making complex papers more accessible
- **Swipeable Cards**: Intuitive Tinder-style interface for quickly browsing through papers

### 🎨 Modern UI/UX
- **Claude Peach Theme**: Clean, professional design using Claude's signature peach color (#DE7356)
- **Smooth Animations**: Gesture-based interactions with haptic feedback for an engaging user experience
- **Detailed Views**: Long-press on any paper to view full details including complete abstract, authors, categories, and publication dates

### 💾 Personal Library
- **Save Papers**: Swipe right to save papers to your personal collection
- **Organized Storage**: All saved papers accessible in a dedicated "Saved" tab
- **Quick Actions**: Direct links to view papers on arXiv or download PDFs
- **Easy Management**: Remove papers from your saved collection with a single tap

### ⚡ Smart Interactions
- **Swipe Right**: Save paper to your collection
- **Swipe Left**: Skip and move to back of deck
- **Swipe Up**: Bookmark for priority review
- **Swipe Down**: Save for later viewing
- **Long Press**: View full paper details in modal
- **Undo**: Accidentally swiped? Undo your last action

## Technical Stack

### Frontend
- **React Native**: Cross-platform mobile development
- **Expo**: Development framework and tooling
- **TypeScript**: Type-safe code for better maintainability
- **React Navigation**: Tab-based navigation

### Backend & APIs
- **arXiv API**: Fetches research papers and metadata
- **Claude API**: Generates paper summaries using Anthropic's claude-3-5-haiku-20241022 model
- **Context API**: State management for saved papers across the app

### UI Components
- **React Native Gesture Handler**: Smooth swipe gestures
- **Expo Haptics**: Tactile feedback for user interactions
- **Custom Animated Components**: Smooth transitions and effects

## Project Structure
```
RikRok/
├── app/
│   ├── (tabs)/
│   │   ├── index.tsx           # Main paper browsing screen
│   │   ├── saved.tsx           # Saved papers list
│   │   └── _layout.tsx         # Tab navigation
│   └── _layout.tsx             # Root layout with providers
├── components/
│   ├── SwipeablePaperCard.tsx  # Individual paper card
│   └── SwipeablePaperDeck.tsx  # Stack of swipeable cards
├── services/
│   ├── arxivService.ts         # arXiv API integration
│   └── claudeService.ts        # Claude AI summarization
├── contexts/
│   └── SavedPapersContext.tsx  # Global state for saved papers
├── types/
│   └── Paper.ts                # TypeScript interfaces
└── constants/
    └── Colors.ts               # App color scheme
```

## Features in Detail

### Intelligent Paper Fetching
- Queries arXiv for recent papers in AI/ML categories
- Parses XML responses to extract metadata
- Automatically generates AI summaries for all papers
- Implements rate limiting to respect API constraints

### Context-Aware State Management
- React Context for global saved papers state
- Persistent across tab navigation
- Prevents duplicate saves
- Efficient add/remove operations

### Responsive Design
- Optimized for various screen sizes
- Smooth animations and transitions
- Loading states and error handling
- Empty states with helpful messaging

## User Experience Flow

1. **Discovery**: App loads 10 latest AI research papers from arXiv
2. **AI Enhancement**: Each paper abstract is summarized by Claude AI into 3 digestible sentences
3. **Browse**: User swipes through papers in an engaging card interface
4. **Save**: Papers of interest are saved with a right swipe
5. **Review**: Saved papers accessible anytime in the Saved tab
6. **Access**: Direct links to read full papers on arXiv or download PDFs

## Design Philosophy
- **Accessibility First**: AI summaries make complex research accessible to broader audiences
- **Efficiency**: Quick browsing through multiple papers with minimal effort
- **Organization**: Easy-to-manage personal research library
- **Engagement**: Gamified discovery process makes research exploration enjoyable

## Future Enhancements
- Advanced filtering by categories and date ranges
- Search functionality for specific topics
- Share papers with colleagues
- Reading progress tracking
- Custom collections/folders
- Offline reading mode
- Social features for discussing papers

## Development & Deployment
- Built with Expo for seamless development experience
- Cross-platform compatibility (iOS & Android)
- Tunnel mode for easy testing on physical devices
- Hot reload for rapid iteration

## API Integrations
- **arXiv API**: Open access to research papers
- **Claude API (Anthropic)**: Advanced AI summarization
  - Model: claude-3-5-haiku-20241022
  - Endpoint: https://api.anthropic.com/v1/messages
  - Rate Limit: 5 requests/minute (handled with 13s delays)

---

**RikRok** - Discover Tomorrow's AI Research, Today 🚀
