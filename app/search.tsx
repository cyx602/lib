import React, { useState, useEffect } from 'react';
import { View, FlatList, StyleSheet } from 'react-native';
import { Searchbar, Chip, Card, Title, Paragraph, ActivityIndicator } from 'react-native-paper';
import { useRouter } from 'expo-router';
import api from '../src/api/axios';

export default function SearchScreen() {
    const [keyword, setKeyword] = useState('');
    const [category, setCategory] = useState('');
    const [categories, setCategories] = useState<string[]>([]);
    const [books, setBooks] = useState<any[]>([]);
    const [page, setPage] = useState(0);
    const [loading, setLoading] = useState(false);
    const [hasMore, setHasMore] = useState(true);
    const router = useRouter();

    useEffect(() => {
        // 获取所有分类用于筛选
        api.get('/api/books/categories').then(res => setCategories(res.data));
        fetchBooks(0, '', '');
    }, []);

    const fetchBooks = async (pageNo: number, kw: string, cat: string) => {
        if (loading) return;
        setLoading(true);
        try {
            const res = await api.get('/api/books/search', {
                params: { keyword: kw, category: cat, page: pageNo, size: 10 }
            });
            const newBooks = res.data.content;
            setBooks(pageNo === 0 ? newBooks : [...books, ...newBooks]);
            setHasMore(!res.data.last);
            setPage(pageNo);
        } catch (e) { console.error(e); }
        setLoading(false);
    };

    const handleSearch = () => fetchBooks(0, keyword, category);

    return (
        <View style={styles.container}>
            <Searchbar placeholder="搜索书名、作者或ISBN" onChangeText={setKeyword} value={keyword} onSubmitEditing={handleSearch} />
            <View style={styles.chipContainer}>
                <Chip selected={category === ''} onPress={() => {setCategory(''); fetchBooks(0, keyword, '');}}>全部</Chip>
                {categories.map(c => (
                    <Chip key={c} selected={category === c} onPress={() => {setCategory(c); fetchBooks(0, keyword, c);}} style={styles.chip}>{c}</Chip>
                ))}
            </View>
            <FlatList
                data={books}
                keyExtractor={(item) => item.id.toString()}
                renderItem={({ item }) => (
                    <Card style={styles.card} onPress={() => router.push({ pathname: '/bookDetail', params: { id: item.id } })}>
                        <Card.Content>
                            <Title>{item.title}</Title>
                            <Paragraph>{item.author} · {item.category}</Paragraph>
                            <Text style={{ color: item.available > 0 ? 'green' : 'red' }}>
                                {item.available > 0 ? `可借: ${item.available}` : '需预约'}
                            </Text>
                        </Card.Content>
                    </Card>
                )}
                onEndReached={() => hasMore && fetchBooks(page + 1, keyword, category)}
                ListFooterComponent={loading ? <ActivityIndicator style={{ margin: 10 }} /> : null}
            />
        </View>
    );
}

const styles = StyleSheet.create({
    container: { flex: 1, padding: 10, backgroundColor: '#f5f5f5' },
    chipContainer: { flexDirection: 'row', flexWrap: 'wrap', marginVertical: 10 },
    chip: { marginRight: 5, marginBottom: 5 },
    card: { marginBottom: 10 }
});