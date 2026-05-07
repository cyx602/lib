import React, { useEffect, useState } from 'react';
import { View, StyleSheet, Alert } from 'react-native';
import { List, Switch, Button, Divider, Title } from 'react-native-paper';
import api from '../src/api/axios';
import useAuthStore from '../src/store/authStore';

export default function ProfileScreen() {
    const [user, setUser] = useState<any>(null);
    const { logout } = useAuthStore();

    const fetchProfile = async () => {
        const res = await api.get('/api/user/profile');
        setUser(res.data);
    };

    useEffect(() => { fetchProfile(); }, []);

    const toggleCardStatus = async () => {
        const newStatus = user.cardStatus === '正常' ? '挂失' : '正常';
        try {
            // 对接借阅证管理接口
            await api.put('/api/user/card-status', { status: newStatus });
            fetchProfile();
            Alert.alert('提醒', `借阅证已标记为${newStatus}`);
        } catch (e) { Alert.alert('错误', '操作失败'); }
    };

    if (!user) return null;

    return (
        <View style={styles.container}>
            <Title style={styles.title}>个人信息管理</Title>
            <List.Item title="姓名" description={user.name} left={p => <List.Icon {...p} icon="account" />} />
            <List.Item title="学号" description={user.studentId} left={p => <List.Icon {...p} icon="id-card" />} />
            <Divider />
            <List.Item
                title="借阅证锁定"
                description={user.cardStatus}
                right={() => <Switch value={user.cardStatus === '挂失'} onValueChange={toggleCardStatus} />}
            />
            <Button mode="outlined" style={styles.logout} onPress={logout}>退出登录</Button>
        </View>
    );
}

const styles = StyleSheet.create({
    container: { flex: 1, padding: 20 },
    title: { marginBottom: 20 },
    logout: { marginTop: 40, borderColor: 'red' }
});