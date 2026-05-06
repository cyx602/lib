import { useState } from 'react';
import {
    Alert,
    KeyboardAvoidingView,
    Platform,
    StyleSheet,
    View,
} from 'react-native';
import { Button, Text, TextInput, Title } from 'react-native-paper';
import useAuthStore from '../store/authStore';

export default function LoginScreen({ navigation }) {
  const [studentId, setStudentId] = useState('');
  const [password, setPassword] = useState('');
  const { login, isLoading } = useAuthStore();

  const handleLogin = async () => {
    if (!studentId.trim() || !password.trim()) {
      Alert.alert('提示', '请输入学号和密码');
      return;
    }
    try {
      await login(studentId, password);
      // 登录成功后自动跳转到主页，由导航状态自动处理
    } catch (error) {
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
  container: {
    flex: 1,
    backgroundColor: '#fff',
  },
  inner: {
    flex: 1,
    justifyContent: 'center',
    paddingHorizontal: 30,
  },
  title: {
    textAlign: 'center',
    fontSize: 26,
    fontWeight: 'bold',
  },
  subtitle: {
    textAlign: 'center',
    marginBottom: 40,
    color: '#666',
  },
  input: {
    marginBottom: 16,
  },
  button: {
    marginTop: 10,
    paddingVertical: 6,
  },
});