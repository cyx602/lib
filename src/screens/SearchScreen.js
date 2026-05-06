import { useEffect, useState } from 'react';
import { FlatList, StyleSheet, View } from 'react-native';
import { ActivityIndicator, Chip, List, Searchbar, Text } from 'react-native-paper';
import api from '../api/axios';

export default function SearchScreen({ navigation, route }) {
  const [keyword, setKeyword] = useState(route.params?.category || '');
  const [category, setCategory] = useState(route.params?.category || '');
  const [results, setResults] = useState([]);
  const [loading, setLoading] = useState(false);
  const [searched, setSearched] = useState(false);

  const handleSearch = async () => {
    if (!keyword.trim() && !category) return;
    setLoading(true);
    setSearched(true);
    try {
      const params = {};
      if (keyword.trim()) params.keyword = keyword.trim();
      if (category) params.category = category;
      const res = await api.get('/api/books/search', { params });
      setResults(res.data);
    } catch (error) {
      console.error(error);
    } finally {
      setLoading(false);
    }
  };

  // 如果从分类进入，自动搜索一次
  useEffect(() => {
    if (route.params?.category) {
      handleSearch();
    }
  }, [route.params?.category]);

  return (
    <View style={styles.container}>
      <View style={styles.searchArea}>
        <Searchbar
          placeholder="输入书名、作者或ISBN"
          value={keyword}
          onChangeText={setKeyword}
          onSubmitEditing={handleSearch}
          style={styles.searchbar}
          autoFocus={!route.params?.category}
        />
        {category ? (
          <Chip
            style={styles.chip}
            onClose={() => {
              setCategory('');
              setResults([]);
              setSearched(false);
            }}
          >
            {category}
          </Chip>
        ) : null}
      </View>

      {loading ? (
        <ActivityIndicator style={{ marginTop: 40 }} size="large" />
      ) : searched && results.length === 0 ? (
        <Text style={styles.empty}>未找到图书</Text>
      ) : (
        <FlatList
          data={results}
          keyExtractor={(item) => item.id.toString()}
          renderItem={({ item }) => (
            <List.Item
              title={item.title}
              description={`作者：${item.author} | ISBN：${item.isbn} | 可借：${item.available}/${item.total}`}
              left={(props) => <List.Icon {...props} icon="book" />}
              onPress={() => navigation.navigate('BookDetail', { bookId: item.id })}
            />
          )}
        />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#fff',
  },
  searchArea: {
    padding: 16,
    backgroundColor: '#f5f5f5',
  },
  searchbar: {
    marginBottom: 8,
  },
  chip: {
    alignSelf: 'flex-start',
    marginTop: 4,
  },
  empty: {
    textAlign: 'center',
    marginTop: 40,
    color: '#666',
  },
});