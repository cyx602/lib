import React, { useEffect, useState } from 'react';
import { ScrollView, View, StyleSheet, Alert } from 'react-native';
import { Title, Paragraph, Button, Divider, List, Text, Card } from 'react-native-paper';
import { useLocalSearchParams } from 'expo-router';
import api from '../src/api/axios';

export default function BookDetailScreen() {
    const { id } = useLocalSearchParams();
    const [book, setBook] = useState<any>(null);
    const [reviews, setReviews] = useState<any[]>([]);
    const [loading, setLoading] = useState(false);

    useEffect(() => {
        // 关键修复：确保 id 存在才发送请求，并增加 catch 捕获异常
        if (id) {
            // 1. 获取图书详情
            api.get(`/api/books/${id}`)
                .then(res => setBook(res.data))
                .catch(err => {
                    console.error("加载图书详情失败:", err);
                    Alert.alert("错误", "无法加载图书信息");
                });

            // 2. 获取图书评价 (即便报错也不影响主页面显示)
            api.get(`/api/reviews/book/${id}`)
                .then(res => setReviews(res.data))
                .catch(err => {
                    console.warn("加载评价失败（可能是后端表尚未创建）:", err.message);
                    // 评价加载失败时不弹窗提示，避免干扰用户
                });
        }
    }, [id]);

    const handleAction = async (action: 'borrow' | 'reserve') => {
        setLoading(true);
        try {
            const url = action === 'borrow' ? `/api/borrow/${id}` : `/api/reservations/${id}`;
            await api.post(url);
            Alert.alert('成功', action === 'borrow' ? '借阅成功！请在30天内归还。' : '预约成功！到书后将通知您。');

            // 动作成功后刷新页面数据（更新库存状态）
            const res = await api.get(`/api/books/${id}`);
            setBook(res.data);
        } catch (e: any) {
            // 获取后端抛出的具体错误信息
            const errorMsg = e.response?.data?.error || e.message || '操作失败';
            Alert.alert('提示', errorMsg);
        } finally {
            setLoading(false);
        }
    };

    if (!book) {
        return (
            <View style={styles.loadingContainer}>
                <Text>正在加载图书详情...</Text>
            </View>
        );
    }

    return (
        <ScrollView style={styles.container}>
            <Card style={styles.mainCard}>
                <Card.Content>
                    <Title style={styles.bookTitle}>{book.title}</Title>
                    <Paragraph style={styles.authorText}>作者：{book.author}</Paragraph>
                    <Paragraph>ISBN：{book.isbn}</Paragraph>
                    <Paragraph>分类：{book.category}</Paragraph>

                    <Divider style={styles.divider} />

                    <View style={styles.row}>
                        <Text style={styles.infoLabel}>馆藏总量: {book.total}</Text>
                        <Text style={[styles.infoLabel, { color: book.available > 0 ? '#2e7d32' : '#d32f2f' }]}>
                            当前可借: {book.available}
                        </Text>
                    </View>
                </Card.Content>

                <Card.Actions style={styles.actions}>
                    {/* 借阅按钮：深蓝色背景 */}
                    <Button
                        mode="contained"
                        onPress={() => handleAction('borrow')}
                        disabled={book.available <= 0 || loading}
                        style={[styles.btn, { backgroundColor: book.available > 0 ? '#0d47a1' : '#ccc' }]}
                    >
                        立即借阅
                    </Button>

                    {/* 预约按钮：深蓝色边框 */}
                    <Button
                        mode="outlined"
                        onPress={() => handleAction('reserve')}
                        disabled={book.available > 0 || loading}
                        style={styles.btn}
                        textColor="#0d47a1"
                    >
                        预约图书
                    </Button>
                </Card.Actions>
            </Card>

            <View style={styles.reviewSection}>
                <Title style={styles.sectionTitle}>读者评价 ({reviews.length})</Title>
                <Divider style={styles.smallDivider} />

                {reviews.length > 0 ? (
                    reviews.map((r: any) => (
                        <List.Item
                            key={r.id}
                            title={`${'⭐'.repeat(r.rating)}`}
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
    sectionTitle: { fontSize: 18, color: '#333', marginTop: 10 },
    smallDivider: { marginBottom: 10 },
    reviewItem: { backgroundColor: '#fff', borderRadius: 8, marginBottom: 8, elevation: 1 },
    noReview: { textAlign: 'center', color: '#999', marginTop: 20 },
});