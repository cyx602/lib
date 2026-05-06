import { ScrollView, StyleSheet, TouchableOpacity, View } from 'react-native';
import { Button, Card, Searchbar, Text, Title } from 'react-native-paper';
import useAuthStore from '../store/authStore';

export default function HomeScreen({ navigation }) {
  const { userInfo, logout } = useAuthStore();

  // 分类数据
  const categories = ['编程', '计算机科学', '文学', '历史', '哲学', '经济'];

  // 快捷操作（借阅、预约、通知）
  const quickActions = [
    { label: '我的借阅', icon: 'book-open', route: 'Borrow' },
    { label: '预约记录', icon: 'calendar', route: 'Reservation' },
    { label: '消息通知', icon: 'bell', route: 'Notification' },
    { label: '个人中心', icon: 'account', route: 'Profile' },
  ];

  return (
    <View style={styles.container}>
      {/* 顶部用户信息栏 */}
      <View style={styles.header}>
        <View>
          <Text style={styles.greeting}>你好，{userInfo?.name}同学</Text>
          <Text style={styles.info}>学号：{userInfo?.studentId}</Text>
          <Text style={styles.info}>借阅证：{userInfo?.cardStatus}</Text>
        </View>
        <Button mode="text" onPress={logout}>退出</Button>
      </View>

      {/* 搜索栏 */}
      <Searchbar
        placeholder="搜索图书、作者或ISBN"
        style={styles.searchbar}
        onFocus={() => navigation.navigate('Search')}
        clearButtonMode="while-editing"
      />

      <ScrollView style={styles.content}>
        {/* 分类导航 */}
        <Title style={styles.sectionTitle}>图书分类</Title>
        <View style={styles.categoryGrid}>
          {categories.map((cat) => (
            <TouchableOpacity
              key={cat}
              style={styles.categoryItem}
              onPress={() => navigation.navigate('Search', { category: cat })}
            >
              <Text style={styles.categoryText}>{cat}</Text>
            </TouchableOpacity>
          ))}
        </View>

        {/* 快捷操作 */}
        <Title style={styles.sectionTitle}>常用操作</Title>
        <View style={styles.actionsGrid}>
          {quickActions.map((action) => (
            <Card
              key={action.label}
              style={styles.actionCard}
              onPress={() => navigation.navigate(action.route)}
            >
              <Card.Content style={styles.actionContent}>
                <Text style={styles.actionIcon}>{action.icon}</Text>
                <Text style={styles.actionLabel}>{action.label}</Text>
              </Card.Content>
            </Card>
          ))}
        </View>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f5f5f5',
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    backgroundColor: '#fff',
    padding: 16,
    paddingTop: 50,
    paddingBottom: 16,
  },
  greeting: {
    fontSize: 20,
    fontWeight: 'bold',
  },
  info: {
    color: '#666',
    marginTop: 2,
  },
  searchbar: {
    marginHorizontal: 16,
    marginTop: 16,
    marginBottom: 8,
  },
  content: {
    paddingHorizontal: 16,
    paddingTop: 8,
  },
  sectionTitle: {
    marginTop: 16,
    marginBottom: 8,
  },
  categoryGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  categoryItem: {
    backgroundColor: '#fff',
    paddingVertical: 10,
    paddingHorizontal: 18,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: '#ddd',
  },
  categoryText: {
    fontSize: 14,
  },
  actionsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 12,
    marginBottom: 30,
  },
  actionCard: {
    width: '47%',
  },
  actionContent: {
    alignItems: 'center',
    padding: 10,
  },
  actionIcon: {
    fontSize: 28,
    marginBottom: 6,
  },
  actionLabel: {
    fontSize: 14,
    fontWeight: '600',
  },
});