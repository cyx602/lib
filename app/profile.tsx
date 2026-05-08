import React, { useState } from 'react';
import { View, StyleSheet, Alert } from 'react-native';
import { List, Switch, Button, Avatar, Title, Text } from 'react-native-paper';
import api from '../src/api/axios';
import useAuthStore from '../src/store/authStore';

export default function ProfileScreen() {
    const { userInfo, logout } = useAuthStore();
    const [cardStatus, setCardStatus] = useState(userInfo?.cardStatus || '正常');

    const toggleCard = async () => {
        const nextStatus = cardStatus === '正常' ? '挂失' : '正常';
        try {
            // 对应后端 UserController
            await api.put('/api/user/card-status', { status: nextStatus });
            setCardStatus(nextStatus);
            Alert.alert('提示', `借阅证已${nextStatus}`);
        } catch (e) {
            Alert.alert('错误', '更新失败');
        }
    };

    return (
        <View style={styles.container}>
            <View style={styles.header}>
                {/* 修复点：将 backgroundColor 放入 style 中 */}
                <Avatar.Icon size={80} icon="account" style={{ backgroundColor: '#0d47a1' }} />
                <Title style={styles.name}>{userInfo?.name || '学生用户'}</Title>
                <Text style={{ color: '#666' }}>学号: {userInfo?.studentId}</Text>
            </View>

            <List.Section style={styles.listSection}>
                <List.Item
                    title="借阅证状态"
                    description={cardStatus}
                    left={p => <List.Icon {...p} icon="card-account-details" color="#0d47a1" />}
                    right={() => (
                        <Switch
                            value={cardStatus === '挂失'}
                            onValueChange={toggleCard}
                            color="#0d47a1"
                        />
                    )}
                />
                <List.Item
                    title="修改密码"
                    left={p => <List.Icon {...p} icon="key-variant" color="#0d47a1" />}
                    onPress={() => Alert.alert('提示', '请联系图书馆管理员修改密码')}
                />
            </List.Section>

            <Button
                mode="contained"
                onPress={logout}
                style={styles.logoutBtn}
                buttonColor="#d32f2f"
            >
                退出登录
            </Button>
        </View>
    );
}

const styles = StyleSheet.create({
    container: { flex: 1, backgroundColor: '#f5f7fa' },
    header: { alignItems: 'center', padding: 30, backgroundColor: '#fff', marginBottom: 10 },
    name: { marginTop: 10, color: '#0d47a1' },
    listSection: { backgroundColor: '#fff' },
    logoutBtn: { margin: 20, borderRadius: 8 }
});