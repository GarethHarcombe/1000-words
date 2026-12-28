export type Word = {
    index: number;
    foreign: string;
    native: string;
    group: string; 
    numCorrect: number;
    streak: number;
    stage: number;
    nextDue?: number;
    lastSeen?: number;
    reviewLevel?: number; // Mastered words only: how long the gap between revisions is
    reviewMissed?: boolean; // Mastered words only: got wrong, and not put right yet
  };

  
  export type Town = {
    name: string;
    x: number;
    y: number;
    group: string;
    groupID: number; 
    stage: number;
    description: string;
    imagePath?: string; // Path to the town image
  }