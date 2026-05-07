import React, { useState } from 'react';
import { Alert, View, StyleSheet } from 'react-native';
import { Button, TextInput, Title, Text } from 'react-native-paper';
import { useRouter } from 'expo-router';
import useAuthStore from '../src/store/authStore';
import api from '../src/api/axios';

export default function AuthScreen() {
    const [isLogin, setIsLogin] = useState(true);
    const [studentId, setStudentId] = useState('');
    const [password, setPassword] = useState('');
    const [name, setName] = useState(''); // 注册用
    const { login, isLoading } = useAuthStore();
    const router = useRouter();

    const handleAuth = async () => {
        try {
            if (isLogin) {
                const success = await login(studentId, password);
                if (success) router.replace('/home');
            } else {
                // 调用新写的注册接口
                await api.post('/api/auth/register', { studentId, password, name });
                Alert.alert('成功', '注册成功，请登录');
                setIsLogin(true);
            }
        } catch (e: any) {
            Alert.alert('错误', e.message);
        }
    };

    return (
        <View style={styles.container}>
            <Title style={styles.title}>{isLogin ? '登录系统' : '新用户注册'}</Title>
            <TextInput label="学号" value={studentId} onChangeText={setStudentId} style={styles.input} />
            {!isLogin && <TextInput label="姓名" value={name} onChangeText={setName} style={styles.input} />}
            <TextInput label="密码" value={password} onChangeText={setPassword} secureTextEntry style={styles.input} />

            <Button mode="contained" onPress={handleAuth} loading={isLoading} style={styles.button}>
                {isLogin ? '立即登录' : '提交注册'}
            </Button>
            <Button onPress={() => setIsLogin(!isLogin)}>
                {isLogin ? '没有账号？去注册' : '已有账号？去登录'}
            </Button>
        </View>
    );
}

const styles = StyleSheet.create({
    container: { flex: 1, justifyContent: 'center', padding: 20 },
    title: { textAlign: 'center', marginBottom: 30 },
    input: { marginBottom: 12 },
    button: { marginTop: 10 }
});