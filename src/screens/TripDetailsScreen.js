// src/screens/TripDetailsScreen.js
import React, { useState, useCallback } from 'react';
import { View, Text, StyleSheet, ScrollView, Alert, TouchableOpacity } from 'react-native';
import { useFocusEffect } from '@react-navigation/native';
import CustomButton from '../components/CustomButton';
import { getTripById, deleteTrip } from '../api/mockApi';
import { COLORS, SIZES, SHADOWS } from '../utils/theme';
import { formatCurrency, getTotalExpenses, formatDate, parseMembers, calculateBalances } from '../utils/helpers';

export default function TripDetailsScreen({ route, navigation }) {
  const { tripId } = route.params;
  const [trip, setTrip] = useState(null);

  useFocusEffect(
    useCallback(() => { loadTrip(); }, [tripId])
  );

  const loadTrip = async () => {
    const data = await getTripById(tripId);
    if (data) {
      setTrip(data);
      navigation.setOptions({ title: data.name });
    }
  };

  const handleDelete = () => {
    Alert.alert('Delete Trip', `Delete "${trip?.name}"? This cannot be undone.`, [
      { text: 'Cancel', style: 'cancel' },
      { text: 'Delete', style: 'destructive', onPress: async () => { await deleteTrip(tripId); navigation.goBack(); } },
    ]);
  };

  if (!trip) {
    return <View style={styles.centered}><Text style={{ color: COLORS.gray }}>Loading...</Text></View>;
  }

  const members = parseMembers(trip.members);
  const total = getTotalExpenses(trip.expenses || []);
  const budget = parseFloat(trip.budget) || 0;
  const remaining = budget - total;
  const balances = calculateBalances(trip.expenses || []);

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.content}>
      {/* Hero */}
      <View style={styles.heroCard}>
        <Text style={styles.heroIcon}>✈️</Text>
        <Text style={styles.heroTitle}>{trip.name}</Text>
        <Text style={styles.heroDate}>📅 {formatDate(trip.date)}</Text>
      </View>

      {/* Budget */}
      {budget > 0 && (
        <View style={styles.card}>
          <Text style={styles.cardTitle}>💰 Budget Overview</Text>
          <View style={styles.budgetRow}>
            <View style={styles.budgetItem}>
              <Text style={styles.budgetValue}>{formatCurrency(budget)}</Text>
              <Text style={styles.budgetLabel}>Budget</Text>
            </View>
            <View style={styles.budgetItem}>
              <Text style={[styles.budgetValue, { color: COLORS.danger }]}>{formatCurrency(total)}</Text>
              <Text style={styles.budgetLabel}>Spent</Text>
            </View>
            <View style={styles.budgetItem}>
              <Text style={[styles.budgetValue, { color: remaining >= 0 ? COLORS.success : COLORS.danger }]}>
                {formatCurrency(Math.abs(remaining))}
              </Text>
              <Text style={styles.budgetLabel}>{remaining >= 0 ? 'Remaining' : 'Over Budget'}</Text>
            </View>
          </View>
        </View>
      )}

      {/* Members */}
      <View style={styles.card}>
        <Text style={styles.cardTitle}>👥 Members</Text>
        <View style={styles.membersRow}>
          {members.map((m, i) => (
            <View key={i} style={styles.memberChip}>
              <Text style={styles.memberChipText}>{m}</Text>
            </View>
          ))}
        </View>
      </View>

      {/* Balances */}
      {Object.keys(balances).length > 0 && (
        <View style={styles.card}>
          <Text style={styles.cardTitle}>⚖️ Balances</Text>
          {Object.entries(balances).map(([name, balance]) => (
            <View key={name} style={styles.balanceRow}>
              <Text style={styles.balanceName}>{name}</Text>
              <Text style={[styles.balanceAmount, { color: balance >= 0 ? COLORS.success : COLORS.danger }]}>
                {balance >= 0 ? `gets back ${formatCurrency(balance)}` : `owes ${formatCurrency(Math.abs(balance))}`}
              </Text>
            </View>
          ))}
        </View>
      )}

      {/* Actions */}
      <View style={styles.card}>
        <CustomButton title="🧾 View Expenses" onPress={() => navigation.navigate('Expense', { tripId })} />
        <CustomButton title="➕ Add Expense" onPress={() => navigation.navigate('AddExpense', { tripId })} variant="secondary" />
        <CustomButton title="🗑️ Delete Trip" onPress={handleDelete} variant="danger" />
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.background },
  content: { padding: SIZES.padding, paddingBottom: 40 },
  centered: { flex: 1, justifyContent: 'center', alignItems: 'center' },
  heroCard: { backgroundColor: COLORS.primary, borderRadius: 20, padding: 24, alignItems: 'center', marginBottom: 16, ...SHADOWS.medium },
  heroIcon: { fontSize: 40, marginBottom: 8 },
  heroTitle: { fontSize: 26, fontWeight: 'bold', color: COLORS.white, marginBottom: 6, textAlign: 'center' },
  heroDate: { color: 'rgba(255,255,255,0.85)', fontSize: SIZES.fontBody },
  card: { backgroundColor: COLORS.white, borderRadius: SIZES.radius, padding: SIZES.padding, marginBottom: 14, ...SHADOWS.small },
  cardTitle: { fontSize: SIZES.fontMedium, fontWeight: '700', color: COLORS.text, marginBottom: 12 },
  budgetRow: { flexDirection: 'row', justifyContent: 'space-around' },
  budgetItem: { alignItems: 'center' },
  budgetValue: { fontSize: SIZES.fontLarge, fontWeight: 'bold', color: COLORS.text },
  budgetLabel: { fontSize: SIZES.fontSmall, color: COLORS.gray, marginTop: 2 },
  membersRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  memberChip: { backgroundColor: COLORS.lightGray, borderRadius: 20, paddingHorizontal: 12, paddingVertical: 6 },
  memberChipText: { fontSize: SIZES.fontBody, color: COLORS.text, fontWeight: '600' },
  balanceRow: { flexDirection: 'row', justifyContent: 'space-between', paddingVertical: 6, borderBottomWidth: 1, borderBottomColor: COLORS.lightGray },
  balanceName: { fontSize: SIZES.fontBody, fontWeight: '600', color: COLORS.text },
  balanceAmount: { fontSize: SIZES.fontBody, fontWeight: '700' },
});