
import { GameRecord, GameType } from '../types';

const STORAGE_KEY = 'cognihub_records';

export const saveGameRecord = (data: Omit<GameRecord, 'id' | 'timestamp'>) => {
  try {
    const existingData = localStorage.getItem(STORAGE_KEY);
    const records: GameRecord[] = existingData ? JSON.parse(existingData) : [];

    const newRecord: GameRecord = {
      ...data,
      id: crypto.randomUUID(),
      timestamp: Date.now(),
    };

    // Keep only last 500 records to prevent storage overflow
    const updatedRecords = [newRecord, ...records].slice(0, 500);
    
    localStorage.setItem(STORAGE_KEY, JSON.stringify(updatedRecords));
    console.log('Record saved:', newRecord);
  } catch (error) {
    console.error('Failed to save record:', error);
  }
};

export const getGameRecords = (gameType?: GameType): GameRecord[] => {
  try {
    const existingData = localStorage.getItem(STORAGE_KEY);
    const records: GameRecord[] = existingData ? JSON.parse(existingData) : [];
    
    if (gameType) {
      return records.filter(r => r.gameType === gameType);
    }
    return records;
  } catch (error) {
    console.error('Failed to load records:', error);
    return [];
  }
};

export const clearRecords = () => {
  localStorage.removeItem(STORAGE_KEY);
};
