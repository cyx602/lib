import React, { useEffect, useState } from 'react';
import { FlatList, View, StyleSheet, RefreshControl, Alert } from 'react-native';
import { Card, Title, Paragraph, Badge, Text, List, IconButton, Button, ActivityIndicator } from 'react-native-paper';
import { useRouter } from 'expo-router';
import api from '../src/api/axios';

export default function ReservationScreen() {
    const router = useRouter();
    const [reservations, setReservations] = useState<any[]>([]);
    const [loading, setLoading] = useState(true);
    const [refreshing, setRefreshing] = useState(false);

    const fetchReservations = async () => {
        try {
            const res = await api.get('/api/reservations/my');
            setReservations(res.data);
        } catch (e) {
            console.error('获取预约列表失败', e);
        } finally {
            setLoading(false);
            setRefreshing(false);
        }
    };

    const onRefresh = () => {
        setRefreshing(true);
        fetchReservations();
    };

    useEffect(() => { fetchReservations(); }, []);

    // 状态徽章汉化与颜色映射
    const renderStatusBadge = (status: string) => {
        switch (status) {
            case '到书通知':
                return <Badge style={{ backgroundColor: '#4CAF50', alignSelf: 'center' }}>有书啦·速领</Badge>;
            case '预约中':
                return <Badge style={{ backgroundColor: '#2196F3', alignSelf: 'center' }}>排队等候中</Badge>;
            case '已取消':
                return <Badge style={{ backgroundColor: '#9E9E9E', alignSelf: 'center' }}>已取消</Badge>;
            case '已借阅':
                return <Badge style={{ backgroundColor: '#9C27B0', alignSelf: 'center' }}>已成功取书</Badge>;
            default:
                return <Badge style={{ backgroundColor: '#000', alignSelf: 'center' }}>{status}</Badge>;
        }
    };

    if (loading) {
        return (
            <View style={styles.center}>
                <ActivityIndicator color="#0d47a1" size="large" />
            </View>
        );
    }

    return (
        <View style={styles.container}>
            <FlatList
                data={reservations}
                keyExtractor={(item) => item.id.toString()}
                contentContainerStyle={styles.list}
                refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} />}
                ListEmptyComponent={
                    <View style={styles.emptyContainer}>
                        <IconButton icon="book-clock-outline" size={60} iconColor="#ccc" />
                        <Text style={styles.emptyText}>书架满满，当前没有任何预约排队</Text>
                    </View>
                }
                renderItem={({ item }) => (
                    <Card style={[styles.card, { borderTopColor: item.status === '到书通知' ? '#4CAF50' : '#2196F3' }]}>
                        <Card.Content>
                            <View style={styles.header}>
                                <Title style={styles.bookTitle} numberOfLines={1}>
                                    《{item.book?.title || '未知书名'}》
                                </Title>
                                {renderStatusBadge(item.status)}
                            </View>

                            <List.Item
                                title="预约发起时间"
                                description={item.reserveDate ? new Date(item.reserveDate).toLocaleString() : '暂无数据'}
                                left={p => <List.Icon {...p} icon="clock-outline" color="#666" />}
                                style={styles.listItem}
                            />

                            {item.notifyDate && (
                                <List.Item
                                    title="图书到馆留书时间"
                                    description={new Date(item.notifyDate).toLocaleString()}
                                    left={p => <List.Icon {...p} icon="bell-ring" color="#FF9800" />}
                                    style={styles.listItem}
                                />
                            )}

                            {item.status === '到书通知' && (
                                <View style={styles.actionBlock}>
                                    <Paragraph style={styles.tips}>
                                        💡 提示：该书已为您保留，请在3天内点击右侧前往借阅。
                                    </Paragraph>
                                    <Button
                                        mode="contained"
                                        buttonColor="#4CAF50"
                                        style={styles.goBtn}
                                        labelStyle={{ fontSize: 12 }}
                                        onPress={() => router.push({ pathname: '/bookDetail', params: { id: item.book?.id } })}
                                    >
                                        去借阅
                                    </Button>
                                </View>
                            )}
                        </Card.Content>
                    </Card>
                )}
            />
        </View>
    );
}

const styles = StyleSheet.create({
    container: { flex: 1, backgroundColor: '#f5f7fa' },
    center: { flex: 1, justifyContent: 'center', alignItems: 'center' },
    list: { padding: 12, paddingBottom: 30 },
    card: { marginBottom: 12, elevation: 3, backgroundColor: '#fff', borderTopWidth: 3, borderRadius: 8 },
    header: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 6 },
    bookTitle: { flex: 1, fontSize: 16, color: '#0d47a1', fontWeight: 'bold' },
    listItem: { paddingVertical: 4, paddingLeft: 0 },
    actionBlock: {
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: '#edf7ed',
        padding: 8,
        borderRadius: 6,
        marginTop: 10
    },
    tips: { flex: 1, color: '#1e4620', fontSize: 11, lineHeight: 16, paddingRight: 6 },
    goBtn: { borderRadius: 4, height: 36, justifyContent: 'center' },
    emptyContainer: { alignItems: 'center', marginTop: 80 },
    emptyText: { color: '#999', fontSize: 14, marginTop: 10 }
});