import AsyncStorage from '@react-native-async-storage/async-storage';
import axios from 'axios';
import { BASE_URL } from './config';

const api = axios.create({
    baseURL: BASE_URL, // 确保与后端端口一致
});

// 请求拦截器：自动注入 Token
api.interceptors.request.use(async (config) => {
    const token = await AsyncStorage.getItem('token');
    if (token) {
        config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
});

api.interceptors.response.use(
    (response) => response,
    async (error) => {
        const status = error.response?.status;
        if (status === 401 || status === 403) {
            console.warn(`检测到鉴权失败 (${status})，正在强制清除本地脏数据...`);
            await AsyncStorage.removeItem('token');
         }
        return Promise.reject(error);
    }
);

export default api;