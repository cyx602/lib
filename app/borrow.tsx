import React, { useEffect, useState } from 'react';
import { FlatList, View, StyleSheet, Alert, RefreshControl } from 'react-native';
import { Card, Button, Text, Badge, Title, Divider, ActivityIndicator } from 'react-native-paper';
import api from '../src/api/axios';

export default function BorrowScreen() {
    const [history, setHistory] = useState<any[]>([]);
    const [loading, setLoading] = useState(true);
    const [refreshing, setRefreshing] = useState(false);

    const fetchHistory = async () => {
        try {
            const res = await api.get('/api/borrow/history');
            setHistory(res.data);
        } catch (e: any) {
            const msg = e.response?.data?.error || "无法加载借阅历史";
            Alert.alert("提示", msg);
        } finally {
            setLoading(false);
            setRefreshing(false);
        }
    };

    useEffect(() => {
        fetchHistory();
    }, []);

    const handleAction = async (id: number, type: 'return' | 'renew') => {
        try {
            await api.put(`/api/borrow/${id}/${type}`);
            Alert.alert('成功', type === 'return' ? '归还成功，欢迎评价！' : '续借成功，有效期已顺延。');
            fetchHistory();
        } catch (e: any) {
            const errorMsg = e.response?.data || e.response?.data?.error || '操作失败';
            Alert.alert('无法完成', errorMsg);
        }
    };

    const onRefresh = async () => {
        setRefreshing(true);
        await fetchHistory();
    };

    const getStatusBadge = (status: string) => {
        switch (status) {
            case '借阅中': return <Badge style={{ backgroundColor: '#2196F3' }}>借阅中</Badge>;
            case '已归还': return <Badge style={{ backgroundColor: '#4CAF50' }}>已归还</Badge>;
            case '逾期': return <Badge style={{ backgroundColor: '#F44336' }}>已逾期</Badge>;
            default: return <Badge style={{ backgroundColor: '#9E9E9E' }}>{status}</Badge>;
        }
    };

    if (loading) {
        return (
            <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center' }}>
                <ActivityIndicator color="#0d47a1" size="large" />
            </View>
        );
    }

    return (
        <FlatList
            data={history}
            keyExtractor={(item) => item.id.toString()}
            contentContainerStyle={styles.list}
            refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} />}
            ListEmptyComponent={<Text style={{ textAlign: 'center', marginTop: 40, color: '#999' }}>暂无借阅记录</Text>}
            renderItem={({ item }) => (
                <Card style={[styles.card, { borderLeftColor: item.status === '已归还' ? '#4CAF50' : item.status === '逾期' ? '#F44336' : '#0d47a1' }]}>
                    <Card.Content>
                        <View style={styles.header}>
                            <Title style={styles.bookTitle} numberOfLines={1}>{item.book?.title || '未知图书'}</Title>
                            {getStatusBadge(item.status)}
                        </View>
                        <Divider style={{ marginBottom: 8 }} />
                        <Text style={styles.dateText}>作者：{item.book?.author || '未知'}</Text>
                        <Text style={styles.dateText}>借阅日期：{item.borrowDate ? new Date(item.borrowDate).toLocaleDateString() : '暂无'}</Text>
                        <Text style={[styles.dateText, { color: '#f57c00' }]}>应还日期：{item.dueDate ? new Date(item.dueDate).toLocaleDateString() : '暂无'}</Text>

                        {item.renewed && (
                            <Text style={styles.renewedTag}>
                                (该图书已顺利完成一键续借)
                            </Text>
                        )}

                        {item.returnDate && (
                            <Text style={styles.dateText}>归还日期：{new Date(item.returnDate).toLocaleDateString()}</Text>
                        )}
                    </Card.Content>

                    {item.status === '借阅中' && (
                        <Card.Actions>
                            <Button
                                textColor={item.renewed ? "#999" : "#0d47a1"}
                                disabled={item.renewed}
                                onPress={() => handleAction(item.id, 'renew')}
                            >
                                {item.renewed ? '已续借' : '续借'}
                            </Button>
                            <Button
                                mode="contained"
                                buttonColor="#0d47a1"
                                onPress={() => handleAction(item.id, 'return')}
                            >
                                归还图书
                            </Button>
                        </Card.Actions>
                    )}
                </Card>
            )}
        />
    );
}

// 🚀 补齐下方丢失的核心 UI 样式
const styles = StyleSheet.create({
    list: { padding: 12, backgroundColor: '#f5f7fa', minHeight: '100%' },
    card: { marginBottom: 12, elevation: 3, backgroundColor: '#fff', borderLeftWidth: 4 },
    header: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 8 },
    bookTitle: { flex: 1, fontSize: 18, color: '#0d47a1', fontWeight: 'bold' },
    dateText: { fontSize: 14, color: '#555', marginTop: 2 },
    renewedTag: { fontSize: 12, color: '#4CAF50', fontStyle: 'italic', marginTop: 4, fontWeight: '500' }
});