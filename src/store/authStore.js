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
        try {
            // 1. 清空本地磁盘持久化缓存
            await AsyncStorage.removeItem('token');
            await AsyncStorage.removeItem('userInfo');

            // 2. 核心：清空内存状态机，触发全局 _layout.tsx 的响应式监听
            set({ token: null, userInfo: null });

            console.log("用户已成功安全登出，本地安全上下文已销毁。");
        } catch (error) {
            console.error("登出过程中擦除本地缓存失败:", error);
        }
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