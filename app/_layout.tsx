import { Stack, useRouter, usePathname } from 'expo-router'; // 改用 usePathname
import { MD3LightTheme, PaperProvider } from 'react-native-paper';
import { useEffect } from 'react';
import useAuthStore from '../src/store/authStore';

// 统一样式：深蓝色调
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
    const { token } = useAuthStore();
    const router = useRouter();
    const pathname = usePathname(); // 获取当前路径字符串

    useEffect(() => {
        // 判断是否在登录页：路径为 '/' 或空
        const isLoginPage = pathname === '/';

        if (!token && !isLoginPage) {
            // 未登录且不在登录页 -> 踢回登录页
            router.replace('/');
        } else if (token && isLoginPage) {
            // 已登录但在登录页 -> 自动进主页
            router.replace('/home');
        }
    }, [token, pathname]);

    return (
        <PaperProvider theme={theme}>
            <Stack screenOptions={{
                headerStyle: { backgroundColor: '#0d47a1' },
                headerTintColor: '#fff',
                headerTitleStyle: { fontWeight: 'bold' }
            }}>
                {/* 登录页隐藏 Header */}
                <Stack.Screen name="index" options={{ headerShown: false }} />

                {/* 其他页面配置标题 */}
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