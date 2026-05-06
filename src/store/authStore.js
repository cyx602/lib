import AsyncStorage from '@react-native-async-storage/async-storage';
import { create } from 'zustand';
import api from '../api/axios';

const useAuthStore = create((set) => ({
  userInfo: null,
  token: null,
  isLoading: false,

  login: async (studentId, password) => {
    set({ isLoading: true });
    try {
      const res = await api.post('/api/auth/login', { studentId, password });
      const { token, userInfo } = res.data;
      await AsyncStorage.setItem('token', token);
      await AsyncStorage.setItem('userInfo', JSON.stringify(userInfo));
      set({ token, userInfo, isLoading: false });
      return true;
    } catch (error) {
      set({ isLoading: false });
      const message = error.response?.data?.error || '登录失败';
      throw new Error(message);
    }
  },

  logout: async () => {
    await AsyncStorage.removeItem('token');
    await AsyncStorage.removeItem('userInfo');
    set({ token: null, userInfo: null });
  },

  loadStoredAuth: async () => {
    const token = await AsyncStorage.getItem('token');
    const userInfoStr = await AsyncStorage.getItem('userInfo');
    if (token && userInfoStr) {
      set({ token, userInfo: JSON.parse(userInfoStr) });
    }
  },
}));

export default useAuthStore;