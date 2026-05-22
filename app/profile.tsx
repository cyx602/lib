import React, { useState } from 'react';
import { View, StyleSheet, Alert } from 'react-native';
import { List, Switch, Button, Avatar, Title, Text, Portal, Dialog, TextInput } from 'react-native-paper';
import api from '../src/api/axios';
import useAuthStore from '../src/store/authStore';
import { Platform } from 'react-native';

export default function ProfileScreen() {
    const { userInfo, logout } = useAuthStore();
    const [cardStatus, setCardStatus] = useState(userInfo?.cardStatus || '正常');

    // 修改密码弹窗的状态控制
    const [visible, setVisible] = useState(false);
    const [oldPassword, setOldPassword] = useState('');
    const [newPassword, setNewPassword] = useState('');
    const [submitLoading, setSubmitLoading] = useState(false);

    // 切换借阅证挂失状态
    const toggleCard = async () => {
        const nextStatus = cardStatus === '正常' ? '挂失' : '正常';
        try {
            await api.put('/api/user/card-status', { status: nextStatus });
            setCardStatus(nextStatus);
            Alert.alert('提示', `借阅证已${nextStatus}`);
        } catch (e) {
            Alert.alert('错误', '更新借阅证状态失败');
        }
    };

    // 提交修改密码请求
    const handleUpdatePassword = async () => {
        if (!oldPassword.trim() || !newPassword.trim()) {
            Alert.alert('提示', '请完整填写原密码和新密码');
            return;
        }
        if (newPassword.length < 6) {
            Alert.alert('提示', '新密码长度不能少于6位');
            return;
        }

        setSubmitLoading(true);
        try {
            // 对接后端：PUT /api/user/update-password
            await api.put('/api/user/update-password', {
                oldPassword: oldPassword.trim(),
                newPassword: newPassword.trim()
            });
            Alert.alert('成功', '密码修改成功！');
            // 清空表单并关闭弹窗
            setOldPassword('');
            setNewPassword('');
            setVisible(false);
        } catch (e: any) {
            const errorMsg = e.response?.data || '修改失败，请重试';
            Alert.alert('操作失败', errorMsg);
        } finally {
            setSubmitLoading(false);
        }
    };

    return (
        <View style={styles.container}>
            <View style={styles.header}>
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
                    description="定期修改密码保护账户安全"
                    left={p => <List.Icon {...p} icon="key-variant" color="#0d47a1" />}
                    onPress={() => setVisible(true)} // 点击打开修改密码弹窗
                />
            </List.Section>

            <Button
                mode="contained"
                onPress={() => {
                    // 🚀 核心修复：针对网页端和手机端做双端兼容
                    if (Platform.OS === 'web') {
                        // 电脑网页端环境
                        const confirmLogout = window.confirm("确定要退出南航图书借阅系统吗？");
                        if (confirmLogout) {
                            logout();
                        }
                    } else {
                        // 手机真机 (Android / iOS) 环境
                        Alert.alert(
                            "提示",
                            "确定要退出南航图书借阅系统吗？",
                            [
                                { text: "取消", style: "cancel" },
                                {
                                    text: "确定退出",
                                    style: "destructive",
                                    onPress: () => logout()
                                }
                            ]
                        );
                    }
                }}
                style={styles.logoutBtn}
                buttonColor="#d32f2f"
            >
                退出登录
            </Button>

            {/* 修改密码对话框 */}
            <Portal>
                <Dialog visible={visible} onDismiss={() => !submitLoading && setVisible(false)}>
                    <Dialog.Title style={{ color: '#0d47a1', fontWeight: 'bold' }}>修改账户密码</Dialog.Title>
                    <Dialog.Content>
                        <TextInput
                            label="当前原密码"
                            value={oldPassword}
                            onChangeText={setOldPassword}
                            secureTextEntry
                            mode="outlined"
                            style={styles.input}
                            activeOutlineColor="#0d47a1"
                        />
                        <TextInput
                            label="输入新密码"
                            value={newPassword}
                            onChangeText={setNewPassword}
                            secureTextEntry
                            mode="outlined"
                            style={styles.input}
                            activeOutlineColor="#0d47a1"
                        />
                    </Dialog.Content>
                    <Dialog.Actions>
                        <Button disabled={submitLoading} onPress={() => setVisible(false)}>取消</Button>
                        <Button
                            mode="contained"
                            loading={submitLoading}
                            disabled={submitLoading}
                            buttonColor="#0d47a1"
                            onPress={handleUpdatePassword}
                        >
                            确认修改
                        </Button>
                    </Dialog.Actions>
                </Dialog>
            </Portal>
        </View>
    );
}

const styles = StyleSheet.create({
    container: { flex: 1, backgroundColor: '#f5f7fa' },
    header: { alignItems: 'center', padding: 30, backgroundColor: '#fff', marginBottom: 10 },
    name: { marginTop: 10, color: '#0d47a1', fontWeight: 'bold' },
    listSection: { backgroundColor: '#fff' },
    logoutBtn: { margin: 20, borderRadius: 8, paddingVertical: 4 },
    input: { marginBottom: 12, backgroundColor: '#fff' }
});