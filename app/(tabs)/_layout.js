// Alt sekme (Tabs) navigasyonu. Stack'in içinde iç içe (nested) çalışır.

import { Tabs, router } from 'expo-router';
import { Pressable } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { renkler, golge } from '../../src/constants/theme';
import { useAlisverisStore } from '../../src/store/useAlisverisStore';

export default function SekmeLayout() {
  // Alışveriş sekmesinde alınmamış ürün sayısını rozet olarak gösteriyoruz.
  const bekleyenSayisi = useAlisverisStore((s) => s.liste.filter((x) => !x.alindi).length);

  return (
    <Tabs
      screenOptions={{
        headerStyle: { backgroundColor: renkler.birincil },
        headerTintColor: renkler.beyaz,
        headerTitleStyle: { fontWeight: '800', fontSize: 20 },
        headerShadowVisible: false,
        tabBarActiveTintColor: renkler.birincil,
        tabBarInactiveTintColor: renkler.yaziIkincil,
        tabBarLabelStyle: { fontSize: 12, fontWeight: '700' },
        tabBarStyle: {
          backgroundColor: renkler.kart,
          borderTopWidth: 0,
          ...golge,
        },
        sceneStyle: { backgroundColor: renkler.arkaPlan },
        headerRight: () => (
          <Pressable
            onPress={() => router.push('/ayarlar')}
            hitSlop={12}
            style={{ marginRight: 16 }}
            accessibilityLabel="Ayarlar"
          >
            <Ionicons name="settings-outline" size={22} color={renkler.beyaz} />
          </Pressable>
        ),
      }}
    >
      <Tabs.Screen
        name="index"
        options={{
          title: 'Dolabım',
          tabBarIcon: ({ color, size }) => <Ionicons name="file-tray-full-outline" color={color} size={size} />,
        }}
      />
      <Tabs.Screen
        name="oneriler"
        options={{
          title: 'Ne Pişirsem?',
          tabBarIcon: ({ color, size }) => <Ionicons name="flame-outline" color={color} size={size} />,
        }}
      />
      <Tabs.Screen
        name="tarifler"
        options={{
          title: 'Tarifler',
          tabBarIcon: ({ color, size }) => <Ionicons name="book-outline" color={color} size={size} />,
        }}
      />
      <Tabs.Screen
        name="alisveris"
        options={{
          title: 'Alışveriş',
          tabBarBadge: bekleyenSayisi > 0 ? bekleyenSayisi : undefined,
          tabBarIcon: ({ color, size }) => <Ionicons name="cart-outline" color={color} size={size} />,
        }}
      />
    </Tabs>
  );
}
