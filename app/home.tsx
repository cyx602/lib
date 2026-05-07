import React, { useEffect, useState } from 'react';
import { ScrollView, StyleSheet, View } from 'react-native';
import { Card, Title, Paragraph, Text } from 'react-native-paper';
import api from '../src/api/axios';

export default function HomeScreen() {
    const [hotBooks, setHotBooks] = useState([]);

    useEffect(() => {
        // 获取热门排行
        api.get('/api/books/hot').then(res => setHotBooks(res.data));
    }, []);

    return (
        <ScrollView style={styles.container}>
            <Title style={styles.header}>🔥 热门借阅排行</Title>
            {hotBooks.map((book: any) => (
                <Card key={book.id} style={styles.card}>
                    <Card.Content>
                        <Title>{book.title}</Title>
                        <Paragraph>作者：{book.author} | 分类：{book.category}</Paragraph>
                        <Text style={{color: 'green'}}>剩余库存：{book.available}</Text>
                    </Card.Content>
                </Card>
            ))}
        </ScrollView>
    );
}

const styles = StyleSheet.create({
    container: { flex: 1, padding: 10 },
    header: { marginVertical: 20, textAlign: 'center' },
    card: { marginBottom: 10 }
});