import React, { useEffect, useState } from 'react';
import { ScrollView, View, StyleSheet, Alert } from 'react-native';
import { Title, Paragraph, Button, Divider, List, Text, Card } from 'react-native-paper';
import { useLocalSearchParams } from 'expo-router';
import api from '../src/api/axios';

export default function BookDetailScreen() {
    const { id } = useLocalSearchParams();
    const [book, setBook] = useState<any>(null);
    const [reviews, setReviews] = useState<any[]>([]);

    useEffect(() => {
        api.get(`/api/books/${id}`).then(res => setBook(res.data));
        api.get(`/api/reviews/book/${id}`).then(res => setReviews(res.data));
    }, [id]);

    const handleAction = async (action: 'borrow' | 'reserve') => {
        try {
            const url = action === 'borrow' ? `/api/borrow/${id}` : `/api/reservations/${id}`;
            await api.post(url);
            Alert.alert('成功', action === 'borrow' ? '借阅成功' : '预约成功');
            // 刷新数据
            const res = await api.get(`/api/books/${id}`);
            setBook(res.data);
        } catch (e: any) {
            Alert.alert('提示', e.response?.data?.error || '操作失败');
        }
    };

    if (!book) return null;

    return (
        <ScrollView style={styles.container}>
            <Card style={styles.mainCard}>
                <Card.Content>
                    <Title size={24}>{book.title}</Title>
                    <Paragraph>作者：{book.author}</Paragraph>
                    <Paragraph>ISBN：{book.isbn}</Paragraph>
                    <Paragraph>分类：{book.category}</Paragraph>
                    <Divider style={styles.divider} />
                    <View style={styles.row}>
                        <Text>馆藏总量: {book.total}</Text>
                        <Text>当前可借: {book.available}</Text>
                    </View>
                </Card.Content>
                <Card.Actions>
                    <Button mode="contained" onPress={() => handleAction('borrow')} disabled={book.available <= 0} style={styles.btn}>立即借阅</Button>
                    <Button mode="outlined" onPress={() => handleAction('reserve')} disabled={book.available > 0} style={styles.btn}>预约图书</Button>
                </Card.Actions>
            </Card>

            <Title style={styles.sectionTitle}>读者评价 ({reviews.length})</Title>
            {reviews.map((r: any) => (
                <List.Item key={r.id} title={`${'⭐'.repeat(r.rating)}`} description={r.content} />
            ))}
        </ScrollView>
    );
}

const styles = StyleSheet.create({
    container: { flex: 1, backgroundColor: '#fff' },
    mainCard: { margin: 15, elevation: 4 },
    divider: { my: 15 },
    row: { flexDirection: 'row', justifyContent: 'space-between', marginTop: 10 },
    btn: { flex: 1, marginHorizontal: 5 },
    sectionTitle: { marginLeft: 15, marginTop: 10 }
});