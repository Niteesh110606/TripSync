// src/screens/ExploreScreen.js
import React, { useEffect, useState } from 'react';
import { View, Text, FlatList, StyleSheet, TouchableOpacity, TextInput, ActivityIndicator, RefreshControl } from 'react-native';
import { fetchExplorePosts } from '../api/mockApi';
import { COLORS, SIZES, SHADOWS } from '../utils/theme';

export default function ExploreScreen() {
  const [posts, setPosts]         = useState([]);
  const [search, setSearch]       = useState('');
  const [loading, setLoading]     = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError]         = useState(null);

  useEffect(() => { loadData(); }, []);

  const loadData = async () => {
    try {
      setError(null);
      const data = await fetchExplorePosts();
      setPosts(data);
    } catch (e) {
      setError('Failed to load. Check your connection.');
    } finally {
      setLoading(false);
    }
  };

  const onRefresh = async () => { setRefreshing(true); await loadData(); setRefreshing(false); };

  const filtered = posts.filter((p) => p.title.toLowerCase().includes(search.toLowerCase()));

  if (loading) {
    return (
      <View style={styles.centered}>
        <ActivityIndicator size="large" color={COLORS.primary} />
        <Text style={{ color: COLORS.gray, marginTop: 8 }}>Loading destinations...</Text>
      </View>
    );
  }

  if (error) {
    return (
      <View style={styles.centered}>
        <Text style={{ fontSize: 50 }}>📡</Text>
        <Text style={{ color: COLORS.danger, textAlign: 'center', marginVertical: 8 }}>{error}</Text>
        <TouchableOpacity style={styles.retryBtn} onPress={loadData}>
          <Text style={{ color: COLORS.white, fontWeight: '700' }}>Retry</Text>
        </TouchableOpacity>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      {/* Search bar */}
      <View style={styles.searchBar}>
        <Text style={{ fontSize: 16 }}>🔍</Text>
        <TextInput
          style={styles.searchInput}
          placeholder="Search destinations..."
          placeholderTextColor={COLORS.gray}
          value={search}
          onChangeText={setSearch}
        />
        {search.length > 0 && (
          <TouchableOpacity onPress={() => setSearch('')}>
            <Text style={{ color: COLORS.gray, fontSize: 18 }}>✕</Text>
          </TouchableOpacity>
        )}
      </View>

      {/* Destination cards */}
      <FlatList
        data={filtered}
        keyExtractor={(item) => item.id.toString()}
        renderItem={({ item }) => (
          <View style={styles.card}>
            <View style={styles.cardHeader}>
              <View style={styles.avatar}>
                <Text style={styles.avatarText}>{item.title[0].toUpperCase()}</Text>
              </View>
              <View style={{ flex: 1 }}>
                <Text style={styles.cardTitle} numberOfLines={2}>{item.title}</Text>
                <Text style={styles.cardTag}>📍 Destination #{item.id}</Text>
              </View>
            </View>
            <Text style={styles.cardBody} numberOfLines={3}>{item.body}</Text>
            <View style={styles.cardFooter}>
              <Text style={styles.stat}>❤️ {(item.id * 7) % 99 + 1}</Text>
              <Text style={styles.stat}>💬 {(item.id * 3) % 20}</Text>
            </View>
          </View>
        )}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} />}
        contentContainerStyle={styles.list}
        ListEmptyComponent={<Text style={styles.empty}>No destinations found.</Text>}
        showsVerticalScrollIndicator={false}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.background },
  centered: { flex: 1, justifyContent: 'center', alignItems: 'center', padding: 30, gap: 12 },
  retryBtn: { backgroundColor: COLORS.primary, paddingHorizontal: 24, paddingVertical: 10, borderRadius: SIZES.radius },
  searchBar: { flexDirection: 'row', alignItems: 'center', backgroundColor: COLORS.white, margin: SIZES.padding, marginBottom: 8, borderRadius: SIZES.radius, paddingHorizontal: 12, paddingVertical: 10, gap: 8, ...SHADOWS.small },
  searchInput: { flex: 1, fontSize: SIZES.fontBody, color: COLORS.text },
  list: { padding: SIZES.padding, paddingTop: 4, paddingBottom: 30 },
  empty: { textAlign: 'center', color: COLORS.gray, marginTop: 40 },
  card: { backgroundColor: COLORS.white, borderRadius: SIZES.radius, padding: SIZES.padding, marginBottom: 12, ...SHADOWS.small },
  cardHeader: { flexDirection: 'row', marginBottom: 10 },
  avatar: { width: 44, height: 44, borderRadius: 22, backgroundColor: COLORS.primary, alignItems: 'center', justifyContent: 'center', marginRight: 10 },
  avatarText: { color: COLORS.white, fontSize: SIZES.fontLarge, fontWeight: 'bold' },
  cardTitle: { fontSize: SIZES.fontBody, fontWeight: '700', color: COLORS.text, textTransform: 'capitalize', marginBottom: 4 },
  cardTag: { fontSize: SIZES.fontSmall, color: COLORS.primary, fontWeight: '600' },
  cardBody: { fontSize: SIZES.fontBody, color: COLORS.subtext, lineHeight: 20, marginBottom: 10 },
  cardFooter: { flexDirection: 'row', gap: 16 },
  stat: { fontSize: SIZES.fontSmall, color: COLORS.gray, fontWeight: '600' },
});