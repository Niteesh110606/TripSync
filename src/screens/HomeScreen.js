// src/screens/HomeScreen.js
import React, { useState, useCallback } from 'react';
import {
  View, Text, FlatList, StyleSheet,
  TouchableOpacity, Alert,
} from 'react-native';
import { useFocusEffect } from '@react-navigation/native';
import { getTrips, logoutUser } from '../api/mockApi';
import { COLORS, SIZES, SHADOWS } from '../utils/theme';
import { formatCurrency, getTotalExpenses, formatDate } from '../utils/helpers';

export default function HomeScreen({ navigation, onLogout }) {
  const [trips, setTrips] = useState([]);

  useFocusEffect(
    useCallback(() => { loadTrips(); }, [])
  );

  const loadTrips = async () => {
    const data = await getTrips();
    setTrips(data || []);
  };

  const handleLogout = () => {
    Alert.alert('Logout', 'Are you sure you want to logout?', [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Logout', style: 'destructive', onPress: async () => {
          await logoutUser();
          onLogout();
        }
      },
    ]);
  };

  const renderTrip = ({ item }) => {
    const total      = getTotalExpenses(item.expenses || []);
    const budget     = parseFloat(item.budget) || 0;
    const overBudget = budget > 0 && total > budget;

    return (
      <TouchableOpacity
        style={styles.card}
        onPress={() => navigation.navigate('TripDetails', { tripId: item.id })}
        activeOpacity={0.85}
      >
        <View style={styles.cardHeader}>
          <Text style={styles.cardIcon}>✈️</Text>
          <View style={{ flex: 1 }}>
            <Text style={styles.cardTitle}>{item.name}</Text>
            <Text style={styles.cardDate}>📅 {formatDate(item.date)}</Text>
          </View>
          {overBudget && <Text style={styles.overTag}>Over Budget</Text>}
        </View>

        <View style={styles.cardFooter}>
          <View>
            <Text style={styles.footerLabel}>Total Spent</Text>
            <Text style={styles.footerValue}>{formatCurrency(total)}</Text>
          </View>
          {budget > 0 && (
            <View style={{ alignItems: 'flex-end' }}>
              <Text style={styles.footerLabel}>Budget</Text>
              <Text style={styles.footerValue}>{formatCurrency(budget)}</Text>
            </View>
          )}
          <View style={{ alignItems: 'flex-end' }}>
            <Text style={styles.footerLabel}>Members</Text>
            <Text style={styles.footerValue}>
              {item.members ? item.members.split(',').length : 0} 👥
            </Text>
          </View>
        </View>
      </TouchableOpacity>
    );
  };

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <View>
          <Text style={styles.headerTitle}>My Trips 🗺️</Text>
          <Text style={styles.headerSub}>{trips.length} trip{trips.length !== 1 ? 's' : ''} planned</Text>
        </View>
        <TouchableOpacity onPress={handleLogout} style={styles.logoutBtn}>
          <Text style={styles.logoutText}>Logout</Text>
        </TouchableOpacity>
      </View>

      <FlatList
        data={trips}
        keyExtractor={(item) => item.id.toString()}
        renderItem={renderTrip}
        contentContainerStyle={styles.list}
        showsVerticalScrollIndicator={false}
        ListEmptyComponent={
          <View style={styles.emptyBox}>
            <Text style={styles.emptyEmoji}>🌍</Text>
            <Text style={styles.emptyText}>No trips yet!</Text>
            <Text style={styles.emptySub}>Tap "New Trip" below to get started</Text>
          </View>
        }
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.background },
  header: {
    backgroundColor: COLORS.primary,
    padding: SIZES.padding,
    paddingTop: 50,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  headerTitle: { fontSize: 24, fontWeight: 'bold', color: COLORS.white },
  headerSub: { fontSize: SIZES.fontSmall, color: 'rgba(255,255,255,0.8)', marginTop: 2 },
  logoutBtn: {
    backgroundColor: 'rgba(255,255,255,0.2)',
    paddingHorizontal: 14,
    paddingVertical: 7,
    borderRadius: 20,
  },
  logoutText: { color: COLORS.white, fontWeight: '700', fontSize: SIZES.fontSmall },
  list: { padding: SIZES.padding, paddingBottom: 30 },
  card: {
    backgroundColor: COLORS.white,
    borderRadius: SIZES.radiusLarge,
    padding: SIZES.padding,
    marginBottom: 14,
    ...SHADOWS.medium,
  },
  cardHeader: { flexDirection: 'row', alignItems: 'center', marginBottom: 12 },
  cardIcon: { fontSize: 28, marginRight: 10 },
  cardTitle: { fontSize: SIZES.fontLarge, fontWeight: 'bold', color: COLORS.text },
  cardDate: { fontSize: SIZES.fontSmall, color: COLORS.subtext, marginTop: 2 },
  overTag: {
    backgroundColor: COLORS.danger,
    color: COLORS.white,
    fontSize: 10,
    fontWeight: '700',
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 10,
  },
  cardFooter: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    borderTopWidth: 1,
    borderTopColor: COLORS.lightGray,
    paddingTop: 10,
  },
  footerLabel: { fontSize: SIZES.fontSmall, color: COLORS.gray },
  footerValue: { fontSize: SIZES.fontBody, fontWeight: '700', color: COLORS.text, marginTop: 2 },
  emptyBox: { alignItems: 'center', marginTop: 80, gap: 10 },
  emptyEmoji: { fontSize: 64 },
  emptyText: { fontSize: SIZES.fontXL, fontWeight: 'bold', color: COLORS.gray },
  emptySub: { fontSize: SIZES.fontBody, color: COLORS.gray, textAlign: 'center' },
});