import React, { useEffect, useState } from 'react';
import { ScrollView, View, StyleSheet, Alert } from 'react-native';
import { Title, Paragraph, Button, Divider, List, Text, Card, ActivityIndicator } from 'react-native-paper';
import { useLocalSearchParams } from 'expo-router';
import api from '../src/api/axios';

export default function BookDetailScreen() {
    const { id } = useLocalSearchParams();
    const [book, setBook] = useState<any>(null);
    const [reviews, setReviews] = useState<any[]>([]);
    const [loading, setLoading] = useState(false);
    const [pageLoading, setPageLoading] = useState(true);

    // 封装刷新数据的逻辑
    const fetchBookInfo = async () => {
        if (!id) return;
        try {
            const res = await api.get(`/api/books/${id}`);
            setBook(res.data);
        } catch (err) {
            console.error("加载图书详情失败:", err);
            Alert.alert("错误", "无法加载图书信息");
        } finally {
            setPageLoading(false);
        }
    };

    useEffect(() => {
        if (id) {
            fetchBookInfo();

            api.get(`/api/reviews/book/${id}`)
                .then(res => setReviews(res.data))
                .catch(err => {
                    console.warn("加载评价失败:", err.message);
                });
        }
    }, [id]);

    // 统一处理借阅和预约逻辑
    const handleAction = async (action: 'borrow' | 'reserve') => {
        setLoading(true);
        try {
            if (action === 'borrow') {
                await api.post(`/api/borrow/${id}`);
                Alert.alert('借阅成功', '图书借阅成功！请在30天内按时归还。');
            } else {
                // 🚀 对应后端的预约路由：POST /api/reservations/{bookId}
                await api.post(`/api/reservations/${id}`);
                Alert.alert('预约成功', '已为您自动进入排队序列。一旦有同学归还，您将收到书到馆通知！');
            }
            // 重新拉取最新的图书库存状态
            fetchBookInfo();
        } catch (e: any) {
            const errorMsg = e.response?.data || '当前无法完成操作，请稍后再试';
            Alert.alert('操作受阻', errorMsg);
        } finally {
            setLoading(false);
        }
    };

    if (pageLoading || !book) {
        return (
            <View style={styles.loadingContainer}>
                <ActivityIndicator color="#0d47a1" size="large" />
            </View>
        );
    }

    return (
        <ScrollView style={styles.container}>
            <Card style={styles.mainCard}>
                <Card.Content>
                    <Title style={styles.bookTitle}>{book.title}</Title>
                    <Paragraph style={styles.authorText}>作者：{book.author}</Paragraph>
                    <Paragraph style={{ color: '#777' }}>分类：{book.category} | ISBN：{book.isbn}</Paragraph>

                    <Divider style={styles.divider} />

                    <View style={styles.row}>
                        <Text style={styles.infoLabel}>馆藏总数：</Text>
                        <Text>{book.total} 册</Text>
                    </View>
                    <View style={styles.row}>
                        <Text style={styles.infoLabel}>当前剩余可借：</Text>
                        <Text style={{ fontWeight: 'bold', color: book.available > 0 ? '#4CAF50' : '#F44336' }}>
                            {book.available} 册
                        </Text>
                    </View>
                </Card.Content>

                {/* 🚀 智能判断剩余库存模型，绑定动态业务链路 */}
                <Card.Actions style={styles.actions}>
                    {book.available > 0 ? (
                        // 场景 A：图书有剩余，允许直接借阅
                        <Button
                            mode="contained"
                            loading={loading}
                            disabled={loading}
                            onPress={() => handleAction('borrow')}
                            style={styles.btn}
                            buttonColor="#0d47a1"
                        >
                            立即借阅
                        </Button>
                    ) : (
                        // 场景 B：图书被借光，智能激活预约模块排队
                        <View style={{ flex: 1, flexDirection: 'row', justifyContent: 'space-around' }}>
                            <Button
                                mode="outlined"
                                disabled={true}
                                style={[styles.btn, { borderColor: '#ccc' }]}
                                textColor="#999"
                            >
                                暂无库存
                            </Button>
                            <Button
                                mode="contained"
                                loading={loading}
                                disabled={loading}
                                onPress={() => handleAction('reserve')}
                                style={styles.btn}
                                buttonColor="#FF9800"
                            >
                                预约排队
                            </Button>
                        </View>
                    )}
                </Card.Actions>
            </Card>

            {/* 历史书评展示区域 */}
            <View style={styles.reviewSection}>
                <Title style={styles.sectionTitle}>💬 同学们的评价 ({reviews.length})</Title>
                <Divider style={{ marginBottom: 10 }} />
                {reviews.length > 0 ? (
                    reviews.map((r: any) => (
                        <List.Item
                            key={r.id}
                            title={'⭐'.repeat(r.rating || 5)}
                            description={r.content}
                            titleStyle={{ color: '#0d47a1' }}
                            style={styles.reviewItem}
                        />
                    ))
                ) : (
                    <Text style={styles.noReview}>暂无评价，欢迎借阅后留下您的感想。</Text>
                )}
            </View>
        </ScrollView>
    );
}

const styles = StyleSheet.create({
    container: { flex: 1, backgroundColor: '#f5f7fa' },
    loadingContainer: { flex: 1, justifyContent: 'center', alignItems: 'center' },
    mainCard: { margin: 15, elevation: 4, borderRadius: 12, backgroundColor: '#fff' },
    bookTitle: { fontSize: 24, fontWeight: 'bold', color: '#0d47a1' },
    authorText: { fontSize: 16, color: '#666', marginBottom: 5 },
    divider: { marginVertical: 15, height: 1 },
    row: { flexDirection: 'row', justifyContent: 'space-between', marginTop: 5 },
    infoLabel: { fontSize: 14, fontWeight: '500' },
    actions: { padding: 10, justifyContent: 'space-around' },
    btn: { flex: 1, marginHorizontal: 5, borderRadius: 8 },
    reviewSection: { paddingHorizontal: 20, paddingBottom: 30 },
    sectionTitle: { fontSize: 18, color: '#333', marginTop: 10, fontWeight: 'bold' },
    reviewItem: { backgroundColor: '#fff', marginBottom: 8, borderRadius: 8, elevation: 1 },
    noReview: { textAlign: 'center', color: '#999', marginVertical: 20, fontStyle: 'italic' }
});