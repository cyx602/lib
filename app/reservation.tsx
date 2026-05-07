import React, { useEffect, useState } from 'react';
import { FlatList, View, StyleSheet, RefreshControl } from 'react-native';
import { Card, Title, Paragraph, Badge, Text, List } from 'react-native-paper';
import api from '../src/api/axios';

export default function ReservationScreen() {
    const [reservations, setReservations] = useState<any[]>([]);
    const [refreshing, setRefreshing] = useState(false);

    // 获取我的预约列表
    const fetchReservations = async () => {
        try {
            const res = await api.get('/api/reservations/my');
            setReservations(res.data);
        } catch (e) {
            console.error('获取预约列表失败', e);
        }
    };

    const onRefresh = async () => {
        setRefreshing(true);
        await fetchReservations();
        setRefreshing(false);
    };

    useEffect(() => {
        fetchReservations();
    }, []);

    // 根据状态显示不同的颜色
    const getStatusColor = (status: string) => {
        switch (status) {
            case '到书通知': return '#4CAF50'; // 绿色
            case '预约中': return '#2196F3';   // 蓝色
            case '已取消': return '#9E9E9E';   // 灰色
            case '已借阅': return '#9C27B0';   // 紫色
            default: return '#000';
        }
    };

    return (
        <View style={styles.container}>
            <FlatList
                data={reservations}
                keyExtractor={(item) => item.id.toString()}
                refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} />}
                ListEmptyComponent={<Text style={styles.empty}>暂无预约记录</Text>}
                renderItem={({ item }) => (
                    <Card style={styles.card}>
                        <Card.Content>
                            <View style={styles.header}>
                                <Title style={styles.bookTitle}>{item.book.title}</Title>
                                <Badge
                                    style={[styles.badge, { backgroundColor: getStatusColor(item.status) }]}
                                >
                                    {item.status}
                                </Badge>
                            </View>

                            <Divider style={styles.divider} />

                            <List.Item
                                title="预约时间"
                                description={new Date(item.reserveDate).toLocaleString()}
                                left={p => <List.Icon {...p} icon="calendar-clock" />}
                                style={styles.listItem}
                            />

                            {item.notifyDate && (
                                <List.Item
                                    title="到书提醒时间"
                                    description={new Date(item.notifyDate).toLocaleString()}
                                    left={p => <List.Icon {...p} icon="bell-ring" color="#FF9800" />}
                                    style={styles.listItem}
                                />
                            )}

                            {item.status === '到书通知' && (
                                <Paragraph style={styles.tips}>
                                    提示：图书已到馆，请在3天内前往图书馆借阅。
                                </Paragraph>
                            )}
                        </Card.Content>
                    </Card>
                )}
            />
        </View>
    );
}

const styles = StyleSheet.create({
    container: { flex: 1, backgroundColor: '#f5f5f5', padding: 10 },
    card: { marginBottom: 12, elevation: 3 },
    header: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
    bookTitle: { flex: 1, marginRight: 10 },
    badge: { color: '#fff', paddingHorizontal: 8 },
    divider: { marginVertical: 8 },
    listItem: { paddingVertical: 0, paddingLeft: 0 },
    tips: { marginTop: 10, color: '#FF5722', fontSize: 12, fontStyle: 'italic' },
    empty: { textAlign: 'center', marginTop: 50, color: '#999' }
});

import { Divider } from 'react-native-paper'; // 补充引入