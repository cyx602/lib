import { Stack, useRouter, usePathname, useRootNavigationState } from 'expo-router';
import { MD3LightTheme, PaperProvider, ActivityIndicator } from 'react-native-paper';
import { useEffect, useState } from 'react';
import { View } from 'react-native';
import useAuthStore from '../src/store/authStore';

const theme = {
    ...MD3LightTheme,
    colors: {
        ...MD3LightTheme.colors,
        primary: '#0d47a1',
        outline: '#0d47a1',
        secondaryContainer: '#e3f2fd',
    },
};

export default function RootLayout() {
    const { token, loadStoredAuth } = useAuthStore(); //
    const router = useRouter();
    const pathname = usePathname();
    const navigationState = useRootNavigationState();

    const [isMounted, setIsMounted] = useState(false);
    const [isAuthReady, setIsAuthReady] = useState(false); // 用于标记本地状态是否恢复完成

    // 1. 处理组件挂载状态
    useEffect(() => {
        setIsMounted(true);
    }, []);

    // 2. 【核心修复】初始化时调用 loadStoredAuth 恢复数据
    useEffect(() => {
        const initAuth = async () => {
            try {
                await loadStoredAuth(); // 确保从异步存储中读到 token
            } catch (e) {
                console.error("恢复登录状态失败", e);
            } finally {
                setIsAuthReady(true); // 无论成功失败，恢复流程都算结束了
            }
        };
        initAuth();
    }, []);

    // 3. 路由拦截逻辑
    useEffect(() => {
        // 必须同时满足：组件已挂载、导航器就绪、本地登录态已恢复
        if (!isMounted || !navigationState?.key || !isAuthReady) return;

        const isLoginPage = pathname === '/';

        // 使用 setTimeout 确保在渲染周期后跳转，避免 Expo Router 报错
        const timeout = setTimeout(() => {
            if (!token && !isLoginPage) {
                // 确定没登录且不在登录页 -> 强制去登录
                router.replace('/');
            } else if (token && isLoginPage) {
                // 确定已登录但在登录页 -> 自动进主页
                router.replace('/home');
            }
        }, 0);

        return () => clearTimeout(timeout);
    }, [token, pathname, isMounted, navigationState?.key, isAuthReady]);

    // 4. 加载状态展示：防止用户在恢复数据时看到闪现的登录页
    if (!isAuthReady) {
        return (
            <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center', backgroundColor: '#fff' }}>
                <ActivityIndicator animating={true} color={theme.colors.primary} size="large" />
            </View>
        );
    }

    return (
        <PaperProvider theme={theme}>
            <Stack screenOptions={{
                headerStyle: { backgroundColor: '#0d47a1' },
                headerTintColor: '#fff',
                headerTitleStyle: { fontWeight: 'bold' }
            }}>
                <Stack.Screen name="index" options={{ headerShown: false }} />
                <Stack.Screen name="home" options={{ title: '南航图书系统' }} />
                <Stack.Screen name="search" options={{ title: '图书检索' }} />
                <Stack.Screen name="bookDetail" options={{ title: '图书详情' }} />
                <Stack.Screen name="borrow" options={{ title: '我的借阅' }} />
                <Stack.Screen name="reservation" options={{ title: '我的预约' }} />
                <Stack.Screen name="notification" options={{ title: '消息通知' }} />
                <Stack.Screen name="profile" options={{ title: '个人中心' }} />
            </Stack>
        </PaperProvider>
    );
}