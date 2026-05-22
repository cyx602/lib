import { Stack, useRouter, usePathname, useRootNavigationState, Redirect } from 'expo-router';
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
    const { token, loadStoredAuth } = useAuthStore();
    const router = useRouter();
    const pathname = usePathname();
    const navigationState = useRootNavigationState();

    const [isMounted, setIsMounted] = useState(false);
    const [isAuthReady, setIsAuthReady] = useState(false);

    // 1. 处理组件挂载状态
    useEffect(() => {
        setIsMounted(true);
    }, []);

    // 2. 初始化时调用 loadStoredAuth 恢复本地 Token
    useEffect(() => {
        const initAuth = async () => {
            try {
                await loadStoredAuth();
            } catch (e) {
                console.error("恢复登录状态失败:", e);
            } finally {
                setIsAuthReady(true);
            }
        };
        initAuth();
    }, []);

    // 3. 动态路由守卫：在路由栈就绪后，处理用户的动态切换或登出事件
    useEffect(() => {
        if (!isMounted || !isAuthReady || !navigationState?.key) return;

        try {
            if (!token && pathname !== '/') {
                // 如果没有 token 且不在登录页，强行踢回登录页
                router.replace('/');
            } else if (token && pathname === '/') {
                // 如果有 token 且停留在登录页，自动推入主页
                router.replace('/home');
            }
        } catch (error) {
            console.warn("路由重定向暂未完全就绪:", error);
        }
    }, [token, pathname, isMounted, isAuthReady, navigationState?.key]);

    // 4. 等待异步持久化数据读取，未完成前展示全局加载动画
    if (!isAuthReady) {
        return (
            <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center', backgroundColor: '#fff' }}>
                <ActivityIndicator animating={true} color={theme.colors.primary} size="large" />
            </View>
        );
    }

    // 5. 【声明式兜底拦截】如果路由状态就绪时发现用户未登录，并且当前渲染路径是根节点，直接强制静态重定向
    if (navigationState?.key && !token && pathname !== '/') {
        return <Redirect href="/" />;
    }
    if (navigationState?.key && token && pathname === '/') {
        return <Redirect href="/home" />;
    }

    return (
        <PaperProvider theme={theme}>
            <Stack screenOptions={{
                headerStyle: { backgroundColor: '#0d47a1' },
                headerTintColor: '#fff',
                headerTitleStyle: { fontWeight: 'bold' }
            }}>
                {/* 登录/注册页 */}
                <Stack.Screen name="index" options={{ headerShown: false }} />
                {/* 首页 */}
                <Stack.Screen name="home" options={{ title: '南航图书系统' }} />
                {/* 图书检索页 */}
                <Stack.Screen name="search" options={{ title: '图书检索' }} />
                {/* 图书详情页 */}
                <Stack.Screen name="bookDetail" options={{ title: '图书详情' }} />
                {/* 我的借阅页 */}
                <Stack.Screen name="borrow" options={{ title: '我的借阅' }} />
                {/* 我的预约记录页 */}
                <Stack.Screen name="reservation" options={{ title: '我的预约' }} />
                {/* 消息通知页 */}
                <Stack.Screen name="notification" options={{ title: '消息通知' }} />
                {/* 个人中心页 */}
                <Stack.Screen name="profile" options={{ title: '个人中心' }} />
            </Stack>
        </PaperProvider>
    );
}