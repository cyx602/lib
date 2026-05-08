import React, { useEffect, useState } from 'react';
import { ScrollView, View, StyleSheet, TouchableOpacity } from 'react-native';
import { Card, Title, Text, IconButton, Divider } from 'react-native-paper';
import { useRouter } from 'expo-router';
import api from '../src/api/axios';

export default function HomeScreen() {
    const router = useRouter();
    const [hotBooks, setHotBooks] = useState([]);

    useEffect(() => {
        // 对接后端：热门排行接口
        api.get('/api/books/hot').then(res => setHotBooks(res.data)).catch(() => {});
    }, []);

    // 路由定义
    const menuItems = [
        { icon: 'magnify', label: '检索', route: '/search' as const },
        { icon: 'book-outline', label: '借阅', route: '/borrow' as const },
        { icon: 'calendar-check', label: '预约', route: '/reservation' as const },
        { icon: 'bell-outline', label: '通知', route: '/notification' as const },
    ];

    return (
        <ScrollView style={styles.container}>
            <View style={styles.menuGrid}>
                {menuItems.map((item, index) => (
                    <TouchableOpacity
                        key={index}
                        style={styles.menuItem}
                        onPress={() => router.push(item.route as any)} // 修复 TypeScript 类型报错
                    >
                        <IconButton icon={item.icon} iconColor="#0d47a1" size={32} />
                        <Text style={styles.menuLabel}>{item.label}</Text>
                    </TouchableOpacity>
                ))}
            </View>

            <Divider />
            <Title style={styles.sectionTitle}>🔥 热门借阅榜</Title>

            {hotBooks.map((book: any) => (
                <Card
                    key={book.id}
                    style={styles.card}
                    onPress={() => router.push({ pathname: '/bookDetail', params: { id: book.id } } as any)}
                >
                    <Card.Content>
                        <Title style={{color: '#0d47a1'}}>{book.title}</Title>
                        <Text variant="bodyMedium">作者：{book.author} | 剩余：{book.available}</Text>
                    </Card.Content>
                </Card>
            ))}
        </ScrollView>
    );
}

const styles = StyleSheet.create({
    container: { flex: 1, backgroundColor: '#f5f7fa' },
    menuGrid: { flexDirection: 'row', justifyContent: 'space-around', padding: 20, backgroundColor: '#fff' },
    menuItem: { alignItems: 'center' },
    menuLabel: { fontSize: 13, color: '#0d47a1', fontWeight: '600' },
    sectionTitle: { padding: 15, fontSize: 18, color: '#333' },
    card: { marginHorizontal: 15, marginBottom: 12, backgroundColor: '#fff', borderLeftWidth: 4, borderLeftColor: '#0d47a1' }
});