// src/components/TripCard.js
import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';
import { COLORS, SIZES, SHADOWS } from '../utils/theme';
import { formatCurrency, getTotalExpenses, formatDate } from '../utils/helpers';

export default function TripCard({ trip, onPress, currency = 'INR' }) {
  const total = getTotalExpenses(trip.expenses || []);
  const budget = parseFloat(trip.budget) || 0;
  const remaining = budget - total;
  const progress = budget > 0 ? Math.min(total / budget, 1) : 0;

  return (
    <TouchableOpacity style={styles.card} onPress={onPress} activeOpacity={0.85}>

      {/* Trip name + date */}
      <View style={styles.headerRow}>
        <View style={styles.iconBadge}>
          <Text style={styles.iconEmoji}>✈️</Text>
        </View>
        <View style={styles.headerText}>
          <Text style={styles.title} numberOfLines={1}>{trip.name}</Text>
          <Text style={styles.date}>{formatDate(trip.date)}</Text>
        </View>
        <Text style={styles.chevron}>›</Text>
      </View>

      {/* Members */}
      <View style={styles.infoRow}>
        <Text style={styles.infoEmoji}>👥</Text>
        <Text style={styles.infoText}>{trip.members || 'No members'}</Text>
      </View>

      {/* Budget progress bar */}
      {budget > 0 && (
        <>
          <View style={styles.progressBg}>
            <View style={[
              styles.progressFill,
              { width: `${progress * 100}%`, backgroundColor: progress > 0.9 ? COLORS.danger : COLORS.primary },
            ]} />
          </View>
          <View style={styles.budgetRow}>
            <Text style={styles.budgetLabel}>
              Spent: {formatCurrency(total, currency)}
            </Text>
            <Text style={[styles.budgetLabel, { color: remaining < 0 ? COLORS.danger : COLORS.success }]}>
              {remaining < 0
                ? `Over by ${formatCurrency(Math.abs(remaining), currency)}`
                : `Left: ${formatCurrency(remaining, currency)}`}
            </Text>
          </View>
        </>
      )}

      {/* Expense count pill */}
      <View style={styles.pillRow}>
        <View style={styles.pill}>
          <Text style={styles.pillText}>
            {(trip.expenses || []).length} expense{(trip.expenses || []).length !== 1 ? 's' : ''}
          </Text>
        </View>
      </View>

    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  card: { backgroundColor: COLORS.card, padding: SIZES.padding, borderRadius: 20, marginBottom: 14, ...SHADOWS.medium },
  headerRow: { flexDirection: 'row', alignItems: 'center', marginBottom: 10 },
  iconBadge: { backgroundColor: COLORS.primary, borderRadius: 20, width: 40, height: 40, alignItems: 'center', justifyContent: 'center', marginRight: 10 },
  iconEmoji: { fontSize: 18 },
  headerText: { flex: 1 },
  title: { fontSize: SIZES.fontLarge, fontWeight: 'bold', color: COLORS.text },
  date: { fontSize: SIZES.fontSmall, color: COLORS.gray, marginTop: 2 },
  chevron: { fontSize: 24, color: COLORS.gray },
  infoRow: { flexDirection: 'row', alignItems: 'center', marginBottom: 10 },
  infoEmoji: { fontSize: 14, marginRight: 6 },
  infoText: { fontSize: SIZES.fontBody, color: COLORS.subtext },
  progressBg: { height: 6, backgroundColor: COLORS.lightGray, borderRadius: 3, marginBottom: 4, overflow: 'hidden' },
  progressFill: { height: 6, borderRadius: 3 },
  budgetRow: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: 8 },
  budgetLabel: { fontSize: SIZES.fontSmall, color: COLORS.subtext, fontWeight: '600' },
  pillRow: { flexDirection: 'row' },
  pill: { backgroundColor: COLORS.lightGray, borderRadius: 20, paddingHorizontal: 10, paddingVertical: 3 },
  pillText: { fontSize: SIZES.fontSmall, color: COLORS.subtext, fontWeight: '600' },
});