// src/utils/storage.js
import AsyncStorage from '@react-native-async-storage/async-storage';

// Keys used to store data in phone memory
export const KEYS = {
  TRIPS: 'tripsync_trips',
  USERS: 'tripsync_users',
  CURRENT_USER: 'tripsync_current_user',
  SETTINGS: 'tripsync_settings',
};

// Save any value to phone storage
export const saveData = async (key, value) => {
  try {
    await AsyncStorage.setItem(key, JSON.stringify(value));
    return true;
  } catch (e) {
    console.error('Save error:', e);
    return false;
  }
};

// Load a value from phone storage
export const getData = async (key) => {
  try {
    const data = await AsyncStorage.getItem(key);
    return data ? JSON.parse(data) : null;
  } catch (e) {
    console.error('Load error:', e);
    return null;
  }
};

// Delete all app data (used in clear data option)
export const clearAll = async () => {
  try {
    await AsyncStorage.multiRemove(Object.values(KEYS));
    return true;
  } catch (e) {
    return false;
  }
};