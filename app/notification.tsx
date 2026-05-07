import React, { useEffect, useState } from 'react';
import { FlatList, View } from 'react-native';
import { List, Button, IconButton } from 'react-native-paper';
import api from '../src/api/axios';

export default function NotificationScreen() {
    const [notes, setNotes] = useState<any[]>([]);

    const fetchNotes = () => api.get('/api/notifications').then(res => setNotes(res.data));
    useEffect(() => { fetchNotes(); }, []);

    const markAllRead = async () => {
        await api.put('/api/notifications/read-all');
        fetchNotes();
    };

    return (
        <View style={{ flex: 1 }}>
            <Button icon="check-all" onPress={markAllRead}>全部标记为已读</Button>
            <FlatList
                data={notes}
                renderItem={({ item }) => (
                    <List.Item
                        title={item.content}
                        description={new Date(item.createTime).toLocaleString()}
                        left={p => <List.Icon {...p} icon={item.content.includes('逾期') ? 'alert' : 'book-check'} color={item.isRead ? '#ccc' : '#2196F3'} />}
                        onPress={async () => {
                            if (!item.isRead) {
                                await api.put(`/api/notifications/${item.id}/read`);
                                fetchNotes();
                            }
                        }}
                    />
                )}
            />
        </View>
    );
}