import React from 'react';
import { StyleSheet, View } from 'react-native';
import { Button, Text } from 'react-native-paper';
import useAuthStore from '../src/store/authStore';

export default function HomeScreen() {
  const { userInfo, logout } = useAuthStore();

  const handleLogout = () => {
    logout();
  };

  return (
    <View style={styles.container}>
      {userInfo && (
        <View style={styles.card}>
          <Text style={styles.text}>登录成功！</Text>
          <Text>{userInfo.name} 同学，欢迎使用图书借阅系统</Text>
          <Text>学号：{userInfo.studentId}</Text>
          <Text>借阅证状态：{userInfo.cardStatus}</Text>
        </View>
      )}
      <Button mode="contained" onPress={handleLogout} style={styles.button}>
        退出登录
      </Button>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#fff',
    padding: 20,
  },
  card: {
    alignItems: 'center',
    marginBottom: 30,
  },
  text: {
    fontSize: 20,
    fontWeight: 'bold',
    marginBottom: 10,
  },
  button: {
    width: 200,
  },
});