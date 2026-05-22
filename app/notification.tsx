import React, { useEffect, useState } from 'react';
import { FlatList, View, StyleSheet, Alert, RefreshControl } from 'react-native';
import { List, Button, Card, Text, Badge, IconButton, ActivityIndicator } from 'react-native-paper';
import api from '../src/api/axios';

export default function NotificationScreen() {
    const [notes, setNotes] = useState<any[]>([]);
    const [loading, setLoading] = useState(true);
    const [refreshing, setRefreshing] = useState(false);

    const fetchNotes = async () => {
        try {
            const res = await api.get('/api/notifications');
            setNotes(res.data);
        } catch (e) {
            console.warn("拉取通知失败", e);
        } finally {
            setLoading(false);
            setRefreshing(false);
        }
    };

    useEffect(() => { fetchNotes(); }, []);

    // 全部标记为已读
    const markAllRead = async () => {
        if (notes.length === 0) return;
        try {
            await api.put('/api/notifications/read-all');
            Alert.alert('提示', '已将所有通知标记为已读');
            fetchNotes();
        } catch (e) {
            Alert.alert('错误', '操作失败');
        }
    };

    // 单条点击标记已读
    const handleReadSingle = async (item: any) => {
        if (item.isRead) return;
        try {
            await api.put(`/api/notifications/${item.id}/read`);
            fetchNotes();
        } catch (e) {
            console.error(e);
        }
    };

    const onRefresh = () => {
        setRefreshing(true);
        fetchNotes();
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
            {notes.length > 0 && (
                <Button
                    icon="check-all"
                    mode="text"
                    textColor="#0d47a1"
                    onPress={markAllRead}
                    style={styles.topBtn}
                >
                    全部标记为已读
                </Button>
            )}

            <FlatList
                data={notes}
                keyExtractor={(item) => item.id.toString()}
                contentContainerStyle={styles.listContainer}
                refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} />}
                ListEmptyComponent={
                    <View style={styles.emptyContainer}>
                        <IconButton icon="bell-off-outline" size={60} iconColor="#ccc" />
                        <Text style={styles.emptyText}>铃声静悄悄，暂无任何新通知</Text>
                    </View>
                }
                renderItem={({ item }) => {
                    const isOverdue = item.content?.includes('逾期');
                    return (
                        <Card
                            style={[
                                styles.card,
                                {
                                    backgroundColor: item.isRead ? '#fcfcfc' : '#fff',
                                    borderLeftColor: isOverdue ? '#d32f2f' : '#2196F3'
                                }
                            ]}
                            onPress={() => handleReadSingle(item)}
                        >
                            <Card.Content style={styles.cardContent}>
                                <View style={styles.iconContainer}>
                                    <IconButton
                                        icon={isOverdue ? 'alert-circle' : 'book-information-variant'}
                                        iconColor={item.isRead ? '#999' : (isOverdue ? '#d32f2f' : '#2196F3')}
                                        size={28}
                                        style={styles.mainIcon}
                                    />
                                    {!item.isRead && <Badge style={styles.redDot} size={8} />}
                                </View>

                                <View style={styles.textContainer}>
                                    <Text style={[
                                        styles.contentText,
                                        {
                                            color: item.isRead ? '#777' : '#222',
                                            fontWeight: item.isRead ? '400' : 'bold'
                                        }
                                    ]}>
                                        {item.content}
                                    </Text>
                                    <Text style={styles.timeText}>
                                        {item.createTime ? new Date(item.createTime).toLocaleString() : '刚刚'}
                                    </Text>
                                </View>
                            </Card.Content>
                        </Card>
                    );
                }}
            />
        </View>
    );
}

const styles = StyleSheet.create({
    container: { flex: 1, backgroundColor: '#f5f7fa' },
    center: { flex: 1, justifyContent: 'center', alignItems: 'center' },
    topBtn: { alignSelf: 'flex-end', marginHorizontal: 10, marginTop: 5 },
    listContainer: { padding: 12, paddingBottom: 30 },
    card: { marginBottom: 10, elevation: 2, borderLeftWidth: 4, borderRadius: 8 },
    cardContent: { flexDirection: 'row', alignItems: 'center', paddingVertical: 8, paddingHorizontal: 4 },
    iconContainer: { position: 'relative', marginRight: 4 },
    mainIcon: { margin: 0 },
    redDot: { position: 'absolute', top: 4, right: 4, backgroundColor: '#ff1744' },
    textContainer: { flex: 1, paddingRight: 8 },
    contentText: { fontSize: 14, lineHeight: 20 },
    timeText: { fontSize: 11, color: '#999', marginTop: 4 },
    emptyContainer: { alignItems: 'center', marginTop: 80 },
    emptyText: { color: '#999', fontSize: 14, marginTop: 10 }
});