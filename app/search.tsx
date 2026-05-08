import React, { useState, useEffect } from 'react';
import { View, FlatList, StyleSheet } from 'react-native';
import { Searchbar, Chip, Card, Title, Text, ActivityIndicator } from 'react-native-paper';
import { useRouter } from 'expo-router';
import api from '../src/api/axios';

export default function SearchScreen() {
    const router = useRouter();
    const [keyword, setKeyword] = useState('');
    const [books, setBooks] = useState<any[]>([]);
    const [page, setPage] = useState(0);
    const [loading, setLoading] = useState(false);
    const [hasMore, setHasMore] = useState(true);

    const fetchBooks = async (pageNo: number, isNewSearch = false) => {
        if (loading || (!hasMore && !isNewSearch)) return;
        setLoading(true);
        try {
            const res = await api.get('/api/books/search', {
                params: { keyword, page: pageNo, size: 10, sort: 'id,desc' }
            });
            const content = res.data.content;
            setBooks(isNewSearch ? content : [...books, ...content]);
            setHasMore(!res.data.last);
            setPage(pageNo);
        } catch (e) { console.error(e); }
        setLoading(false);
    };

    return (
        <View style={styles.container}>
            <Searchbar
                placeholder="搜索书名/作者/ISBN"
                value={keyword}
                onChangeText={setKeyword}
                onSubmitEditing={() => fetchBooks(0, true)}
                style={styles.searchBar}
            />
            <FlatList
                data={books}
                keyExtractor={(item) => item.id.toString()}
                renderItem={({ item }) => (
                    <Card style={styles.card} onPress={() => router.push({ pathname: '/bookDetail', params: { id: item.id } })}>
                        <Card.Content>
                            <Title style={{color: '#0d47a1'}}>{item.title}</Title>
                            <Text>库存: <Text style={{color: item.available > 0 ? 'green' : 'red'}}>{item.available}</Text></Text>
                        </Card.Content>
                    </Card>
                )}
                onEndReached={() => hasMore && fetchBooks(page + 1)}
                ListFooterComponent={loading ? <ActivityIndicator color="#0d47a1" /> : null}
            />
        </View>
    );
}

const styles = StyleSheet.create({
    container: { flex: 1, padding: 10, backgroundColor: '#f0f2f5' },
    searchBar: { marginBottom: 10, borderRadius: 8 },
    card: { marginBottom: 10, borderLeftWidth: 5, borderLeftColor: '#0d47a1' }
});