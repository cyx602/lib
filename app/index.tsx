import React, { useState } from 'react';
import { Alert, KeyboardAvoidingView, Platform, StyleSheet, View } from 'react-native';
import { Button, Text, TextInput, Title } from 'react-native-paper';
import { useRouter } from 'expo-router'; // 1. 引入路由钩子
import useAuthStore from '../src/store/authStore';

export default function LoginScreen() {
    const [studentId, setStudentId] = useState('');
    const [password, setPassword] = useState('');
    const { login, isLoading } = useAuthStore();

    // 2. 初始化路由实例
    const router = useRouter();

    const handleLogin = async () => {
        // 基本校验
        if (!studentId.trim() || !password.trim()) {
            Alert.alert('提示', '请输入学号和密码');
            return;
        }

        try {
            // 3. 执行登录逻辑[cite: 3, 11]
            // 这里会等待后端返回 Token 并存入 AsyncStorage
            const success = await login(studentId, password);

            if (success) {
                // 4. 关键点：登录成功后跳转到主页
                // 使用 replace 而不是 push，是为了防止用户登录后按返回键又回到登录页面[cite: 11]
                router.replace('/home');
            }
        } catch (error: any) {
            // 捕获并提示后端返回的错误（如密码错误、用户不存在等）[cite: 3, 11]
            Alert.alert('登录失败', error.message);
        }
    };

    return (
        <KeyboardAvoidingView
            style={styles.container}
            behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        >
            <View style={styles.inner}>
                <Title style={styles.title}>南昌航空大学</Title>
                <Text style={styles.subtitle}>图书借阅系统</Text>

                <TextInput
                    label="学号"
                    value={studentId}
                    onChangeText={setStudentId}
                    style={styles.input}
                    keyboardType="numeric"
                    autoCapitalize="none"
                />
                <TextInput
                    label="密码"
                    value={password}
                    onChangeText={setPassword}
                    style={styles.input}
                    secureTextEntry
                />

                <Button
                    mode="contained"
                    onPress={handleLogin}
                    loading={isLoading}
                    disabled={isLoading}
                    style={styles.button}
                >
                    登录
                </Button>
            </View>
        </KeyboardAvoidingView>
    );
}

const styles = StyleSheet.create({
    container: { flex: 1, backgroundColor: '#fff' },
    inner: { flex: 1, justifyContent: 'center', paddingHorizontal: 30 },
    title: { textAlign: 'center', fontSize: 26, fontWeight: 'bold' },
    subtitle: { textAlign: 'center', marginBottom: 40, color: '#666' },
    input: { marginBottom: 16 },
    button: { marginTop: 10, paddingVertical: 6 },
});