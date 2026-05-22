import React, { useEffect, useState } from 'react';
import { ScrollView, View, StyleSheet, TouchableOpacity } from 'react-native';
import { Card, Title, Text, IconButton, Divider, Chip } from 'react-native-paper';
import { useRouter } from 'expo-router';
import api from '../src/api/axios';

export default function HomeScreen() {
    const router = useRouter();
    const [hotBooks, setHotBooks] = useState([]);

    // 预设的南航图书馆核心图书分类浏览数据
    const categories = ['编程', '计算机科学', '文学', '历史', '哲学', '经济'];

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
        { icon: 'account-circle-outline', label: '我的', route: '/profile' as const }, // 新增入口
    ];

    return (
        <ScrollView style={styles.container}>
            {/* 顶部的快捷操作网格 */}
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

            {/* 🚀 新增补齐：图书分类浏览磁贴区 */}
            <View style={styles.categorySection}>
                <Title style={styles.sectionTitle}>📚 图书分类浏览</Title>
                <View style={styles.categoryGrid}>
                    {categories.map((cat, index) => (
                        <Chip
                            key={index}
                            mode="outlined"
                            style={styles.chip}
                            textStyle={styles.chipText}
                            selectedColor="#0d47a1"
                            onPress={() => {
                                // 点击分类后，一键跨页跳转到搜索页，并通过路由参数携带过去
                                router.push({ pathname: '/search', params: { category: cat } });
                            }}
                        >
                            {cat}
                        </Chip>
                    ))}
                </View>
            </View>

            <Divider style={{ marginVertical: 8 }} />

            <Title style={styles.sectionTitle}>🔥 热门借阅榜</Title>

            {hotBooks.map((book: any) => (
                <Card
                    key={book.id}
                    style={styles.card}
                    onPress={() => router.push({ pathname: '/bookDetail', params: { id: book.id } } as any)}
                >
                    <Card.Content>
                        <Title style={{color: '#0d47a1'}}>{book.title}</Title>
                        <Text variant="bodyMedium">作者：{book.author} | 剩余：{book.available} 册</Text>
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
    sectionTitle: { paddingHorizontal: 16, paddingTop: 12, paddingBottom: 4, fontSize: 18, color: '#0d47a1', fontWeight: 'bold' },

    // 分类展示层核心样式
    categorySection: { paddingHorizontal: 4, paddingVertical: 8 },
    categoryGrid: { flexDirection: 'row', flexWrap: 'wrap', paddingHorizontal: 12, paddingTop: 4 },
    chip: { margin: 4, backgroundColor: '#fff', borderColor: '#e3f2fd' },
    chipText: { fontSize: 14, color: '#333' },

    card: { marginHorizontal: 12, marginBottom: 10, elevation: 2, backgroundColor: '#fff' }
});