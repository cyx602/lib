import React, { useEffect, useState } from 'react';
import { FlatList, StyleSheet, Alert } from 'react-native';
import { Card, Button, Text, Badge, Title } from 'react-native-paper';
import api from '../src/api/axios';

export default function BorrowScreen() {
    const [history, setHistory] = useState<any[]>([]);

    const fetchHistory = () => api.get('/api/borrow/history').then(res => setHistory(res.data));
    useEffect(() => { fetchHistory(); }, []);

    const handleUpdate = async (id: number, type: 'return' | 'renew') => {
        try {
            await api.put(`/api/borrow/${id}/${type}`);
            Alert.alert('成功', type === 'return' ? '已归还' : '已续借');
            fetchHistory();
        } catch (e: any) {
            Alert.alert('错误', e.response?.data?.error || '操作失败');
        }
    };

    return (
        <FlatList
            data={history}
            contentContainerStyle={{ padding: 10 }}
            renderItem={({ item }) => (
                <Card style={styles.card}>
                    <Card.Content>
                        <View style={styles.header}>
                            <Title>{item.book.title}</Title>
                            <Badge style={{ backgroundColor: item.status === '逾期' ? 'red' : 'blue' }}>{item.status}</Badge>
                        </View>
                        <Text>借阅时间：{new Date(item.borrowDate).toLocaleDateString()}</Text>
                        <Text style={{ color: 'orange' }}>应还时间：{new Date(item.dueDate).toLocaleDateString()}</Text>
                    </Card.Content>
                    {item.status === '借阅中' && (
                        <Card.Actions>
                            <Button onPress={() => handleUpdate(item.id, 'renew')}>续借</Button>
                            <Button onPress={() => handleUpdate(item.id, 'return')}>归还</Button>
                        </Card.Actions>
                    )}
                </Card>
            )}
        />
    );
}

const styles = StyleSheet.create({ card: { marginBottom: 12 }, header: { flexDirection: 'row', justifyContent: 'space-between' } });