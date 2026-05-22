import React, { useState, useEffect } from 'react';
import { View, FlatList, StyleSheet } from 'react-native';
import { Searchbar, Chip, Card, Title, Text, ActivityIndicator } from 'react-native-paper';
import { useRouter, useLocalSearchParams } from 'expo-router';
import api from '../src/api/axios';

export default function SearchScreen() {
    const router = useRouter();

    // 🚀 核心联动：接收从外部（如首页分类磁贴）传递进来的路由参数
    const params = useLocalSearchParams();
    const routeCategory = (params.category as string) || '';

    const [keyword, setKeyword] = useState('');
    const [selectedCategory, setSelectedCategory] = useState(routeCategory);
    const [books, setBooks] = useState<any[]>([]);
    const [page, setPage] = useState(0);
    const [loading, setLoading] = useState(false);
    const [hasMore, setHasMore] = useState(true);

    // 调用后端进行多条件综合检索
    const fetchBooks = async (pageNo: number, isNewSearch = false) => {
        if (loading || (!hasMore && !isNewSearch)) return;
        setLoading(true);
        try {
            const res = await api.get('/api/books/search', {
                params: {
                    keyword: keyword.trim() || undefined,
                    category: selectedCategory || undefined, // 🚀 传给后端过滤分类
                    page: pageNo,
                    size: 10,
                    sort: 'id,desc'
                }
            });
            const content = res.data.content || [];
            setBooks(isNewSearch ? content : [...books, ...content]);
            setHasMore(!res.data.last);
            setPage(pageNo);
        } catch (e) {
            console.error("加载图书搜索列表失败:", e);
        } finally {
            setLoading(false);
        }
    };

    // 🚀 核心生命周期监听：当外部路由参数传入的分类发生改变时，自动重新洗牌进行筛选
    useEffect(() => {
        setSelectedCategory(routeCategory);

        // 如果带有分类参数，清空普通关键字，立即刷新请求该分类的数据
        if (routeCategory) {
            setKeyword('');
            setLoading(false);
            setHasMore(true);

            // 使用小的延迟确保组件状态完全同步
            setTimeout(() => {
                api.get('/api/books/search', {
                    params: { category: routeCategory, page: 0, size: 10 }
                }).then(res => {
                    setBooks(res.data.content || []);
                    setHasMore(!res.data.last);
                    setPage(0);
                }).catch(err => console.error(err));
            }, 50);
        } else {
            // 没有分类参数，则执行常规初始化
            fetchBooks(0, true);
        }
    }, [routeCategory]);

    return (
        <View style={styles.container}>
            {/* 检索输入框 */}
            <Searchbar
                placeholder="搜索书名/作者/ISBN"
                value={keyword}
                onChangeText={setKeyword}
                onSubmitEditing={() => {
                    // 检索时，如果处于分类模式，则带上分类一块儿查；否则查全馆
                    fetchBooks(0, true);
                }}
                style={styles.searchBar}
            />

            {/* 🚀 亮点组件：如果当前正处于分类浏览模式下，渲染一个可以一键销毁的分类徽章 */}
            {selectedCategory ? (
                <View style={styles.badgeRow}>
                    <Chip
                        icon="layers-outline"
                        onClose={() => {
                            setSelectedCategory(''); // 清空选中的分类
                            // 异步触发全量馆藏加载
                            setTimeout(() => {
                                fetchBooks(0, true);
                            }, 10);
                        }}
                        style={styles.categoryChip}
                        textStyle={{ color: '#fff' }}
                        selectedColor="#fff"
                    >
                        当前分类：{selectedCategory}
                    </Chip>
                </View>
            ) : null}

            {/* 馆藏列表 */}
            <FlatList
                data={books}
                keyExtractor={(item) => item.id.toString()}
                contentContainerStyle={{ paddingBottom: 20 }}
                ListEmptyComponent={
                    !loading ? <Text style={styles.emptyText}>没有找到符合条件的馆藏图书</Text> : null
                }
                renderItem={({ item }) => (
                    <Card style={styles.card} onPress={() => router.push({ pathname: '/bookDetail', params: { id: item.id } })}>
                        <Card.Content>
                            <Title style={{ color: '#0d47a1', fontSize: 17, fontWeight: 'bold' }}>{item.title}</Title>
                            <Text style={styles.metaText}>作者：{item.author}  |  分类：{item.category || '综合'}</Text>
                            <Text style={{ marginTop: 4 }}>
                                库存状态:{' '}
                                <Text style={{ fontWeight: 'bold', color: item.available > 0 ? 'green' : 'red' }}>
                                    {item.available} 册
                                </Text>
                            </Text>
                        </Card.Content>
                    </Card>
                )}
                onEndReached={() => hasMore && fetchBooks(page + 1)}
                onEndReachedThreshold={0.2}
                ListFooterComponent={loading ? <ActivityIndicator color="#0d47a1" style={{ marginVertical: 10 }} /> : null}
            />
        </View>
    );
}

const styles = StyleSheet.create({
    container: { flex: 1, padding: 10, backgroundColor: '#f0f2f5' },
    searchBar: { marginBottom: 10, borderRadius: 8, backgroundColor: '#fff' },
    badgeRow: { flexDirection: 'row', marginBottom: 8, paddingLeft: 2 },
    categoryChip: { backgroundColor: '#0d47a1' },
    card: { marginBottom: 10, borderLeftWidth: 4, borderLeftColor: '#0d47a1', backgroundColor: '#fff' },
    metaText: { color: '#666', fontSize: 13, marginTop: 2 },
    emptyText: { textAlign: 'center', marginTop: 50, color: '#999', fontStyle: 'italic' }
});