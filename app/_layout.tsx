import { Stack } from 'expo-router';
import React, { useEffect } from 'react';
import { ActivityIndicator, View } from 'react-native';
import { Provider as PaperProvider } from 'react-native-paper';
import useAuthStore from '../src/store/authStore';

export default function RootLayout() {
  const { token, loadStoredAuth } = useAuthStore();

  useEffect(() => {
    loadStoredAuth();
  }, []);

  if (token === undefined) {
    return (
      <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center' }}>
        <ActivityIndicator size="large" />
      </View>
    );
  }

  return (
    <PaperProvider>
      <Stack screenOptions={{ headerShown: false }}>
        {token == null ? (
          <Stack.Screen name="index" />
        ) : (
          <>
            <Stack.Screen name="home" />
            <Stack.Screen name="search" />
            <Stack.Screen name="bookDetail" />
            <Stack.Screen name="borrow" />
            <Stack.Screen name="reservation" />
            <Stack.Screen name="notification" />
            <Stack.Screen name="profile" />
          </>
        )}
      </Stack>
    </PaperProvider>
  );
}