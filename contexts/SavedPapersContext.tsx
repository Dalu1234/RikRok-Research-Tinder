// Context to manage saved papers across the app
import React, { createContext, ReactNode, useContext, useState } from 'react';
import { Paper } from '../types/Paper';

interface SavedPapersContextType {
  savedPapers: Paper[];
  savePaper: (paper: Paper) => void;
  removePaper: (paperId: string) => void;
  isPaperSaved: (paperId: string) => boolean;
}

const SavedPapersContext = createContext<SavedPapersContextType | undefined>(undefined);

export function SavedPapersProvider({ children }: { children: ReactNode }) {
  const [savedPapers, setSavedPapers] = useState<Paper[]>([]);

  const savePaper = (paper: Paper) => {
    setSavedPapers(prev => {
      // Check if paper is already saved
      if (prev.some(p => p.id === paper.id)) {
        return prev;
      }
      return [paper, ...prev]; // Add to beginning
    });
  };

  const removePaper = (paperId: string) => {
    setSavedPapers(prev => prev.filter(p => p.id !== paperId));
  };

  const isPaperSaved = (paperId: string) => {
    return savedPapers.some(p => p.id === paperId);
  };

  return (
    <SavedPapersContext.Provider value={{ savedPapers, savePaper, removePaper, isPaperSaved }}>
      {children}
    </SavedPapersContext.Provider>
  );
}

export function useSavedPapers() {
  const context = useContext(SavedPapersContext);
  if (context === undefined) {
    throw new Error('useSavedPapers must be used within a SavedPapersProvider');
  }
  return context;
}
