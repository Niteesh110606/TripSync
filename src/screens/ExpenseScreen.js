// src/screens/ExpenseScreen.js
import React, { useState, useCallback } from 'react';
import {
  View, Text, FlatList, StyleSheet,
  TouchableOpacity, Alert, Image, Modal, Dimensions,
} from 'react-native';
import { useFocusEffect } from '@react-navigation/native';
import { getTripById, deleteExpense } from '../api/mockApi';
import { COLORS, SIZES, SHADOWS } from '../utils/theme';
import { formatCurrency, getTotalExpenses } from '../utils/helpers';

const { width: SW, height: SH } = Dimensions.get('window');

const CATEGORY_EMOJI = {
  Food: '🍽️', Transport: '🚗', Hotel: '🏨',
  Shopping: '🛍️', Activities: '🎯', General: '🧾',
};

export default function ExpenseScreen({ route, navigation }) {
  const { tripId } = route.params;
  const [trip, setTrip] = useState(null);
  const [fullscreenReceipt, setFullscreenReceipt] = useState(null);

  useFocusEffect(useCallback(() => { loadTrip(); }, [tripId]));

  const loadTrip = async () => {
    const data = await getTripById(tripId);
    setTrip(data);
  };

  const handleDelete = (expenseId, expenseTitle) => {
    Alert.alert('Delete Expense', `Delete "${expenseTitle}"?`, [
      { text: 'Cancel', style: 'cancel' },
      { text: 'Delete', style: 'destructive', onPress: async () => { await deleteExpense(tripId, expenseId); loadTrip(); } },
    ]);
  };

  if (!trip) return <View style={styles.centered}><Text style={{ color: COLORS.gray }}>Loading...</Text></View>;

  const expenses = trip.expenses || [];
  const total = getTotalExpenses(expenses);

  const renderExpense = ({ item }) => (
    <View style={styles.expenseCard}>
      <View style={styles.expenseLeft}>
        <View style={styles.categoryIcon}>
          <Text style={styles.categoryEmoji}>{CATEGORY_EMOJI[item.category] || '🧾'}</Text>
        </View>
        <View style={styles.expenseInfo}>
          <Text style={styles.expenseTitle}>{item.title}</Text>
          <Text style={styles.expenseMeta}>Paid by <Text style={styles.paidBy}>{item.paidBy}</Text></Text>
          {item.category && item.category !== 'General' && <Text style={styles.categoryLabel}>{item.category}</Text>}
          {item.note ? <Text style={styles.noteText}>📝 {item.note}</Text> : null}
          {item.splits && item.splits.length > 0 && (
            <View style={styles.splitsContainer}>
              {item.splits.map((s, i) => (
                <Text key={i} style={styles.splitItem}>{s.name}: {formatCurrency(s.share)}</Text>
              ))}
            </View>
          )}
          {item.receiptUri && (
            <TouchableOpacity style={styles.receiptThumbWrapper} onPress={() => setFullscreenReceipt(item.receiptUri)}>
              <Image source={{ uri: item.receiptUri }} style={styles.receiptThumb} />
              <View style={styles.receiptThumbOverlay}>
                <Text style={styles.receiptThumbText}>🔍 View Receipt</Text>
              </View>
            </TouchableOpacity>
          )}
        </View>
      </View>
      <View style={styles.expenseRight}>
        <Text style={styles.expenseAmount}>{formatCurrency(item.amount)}</Text>
        <TouchableOpacity onPress={() => handleDelete(item.id, item.title)} style={styles.deleteBtn}>
          <Text style={styles.deleteEmoji}>🗑️</Text>
        </TouchableOpacity>
      </View>
    </View>
  );

  return (
    <View style={styles.container}>
      <View style={styles.totalBanner}>
        <Text style={styles.totalLabel}>Total Expenses</Text>
        <Text style={styles.totalAmount}>{formatCurrency(total)}</Text>
        <Text style={styles.totalCount}>{expenses.length} item{expenses.length !== 1 ? 's' : ''}</Text>
      </View>

      <FlatList
        data={expenses}
        keyExtractor={(item) => item.id.toString()}
        renderItem={renderExpense}
        ListEmptyComponent={
          <View style={styles.emptyBox}>
            <Text style={styles.emptyEmoji}>🧾</Text>
            <Text style={styles.emptyText}>No expenses yet</Text>
            <Text style={styles.emptySubtext}>Tap ➕ to add your first expense</Text>
          </View>
        }
        contentContainerStyle={styles.list}
        showsVerticalScrollIndicator={false}
      />

      <TouchableOpacity style={styles.fab} onPress={() => navigation.navigate('AddExpense', { tripId })}>
        <Text style={styles.fabText}>＋</Text>
      </TouchableOpacity>

      <Modal visible={!!fullscreenReceipt} transparent animationType="fade" onRequestClose={() => setFullscreenReceipt(null)}>
        <View style={styles.modalOverlay}>
          <TouchableOpacity style={styles.modalClose} onPress={() => setFullscreenReceipt(null)}>
            <Text style={styles.modalCloseText}>✕</Text>
          </TouchableOpacity>
          {fullscreenReceipt && <Image source={{ uri: fullscreenReceipt }} style={styles.fullscreenImage} resizeMode="contain" />}
        </View>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.background },
  centered: { flex: 1, justifyContent: 'center', alignItems: 'center' },
  totalBanner: { backgroundColor: COLORS.primary, padding: 20, alignItems: 'center' },
  totalLabel: { fontSize: SIZES.fontBody, color: 'rgba(255,255,255,0.8)', fontWeight: '600' },
  totalAmount: { fontSize: 32, fontWeight: 'bold', color: COLORS.white, marginVertical: 4 },
  totalCount: { fontSize: SIZES.fontSmall, color: 'rgba(255,255,255,0.7)' },
  list: { padding: SIZES.padding, paddingBottom: 90 },
  expenseCard: { backgroundColor: COLORS.white, borderRadius: SIZES.radius, padding: SIZES.padding, marginBottom: 12, flexDirection: 'row', alignItems: 'flex-start', justifyContent: 'space-between', ...SHADOWS.small },
  expenseLeft: { flexDirection: 'row', flex: 1 },
  categoryIcon: { backgroundColor: COLORS.lightGray, borderRadius: 20, width: 40, height: 40, alignItems: 'center', justifyContent: 'center', marginRight: 10 },
  categoryEmoji: { fontSize: 20 },
  expenseInfo: { flex: 1 },
  expenseTitle: { fontSize: SIZES.fontMedium, fontWeight: 'bold', color: COLORS.text },
  expenseMeta: { fontSize: SIZES.fontSmall, color: COLORS.gray, marginTop: 2 },
  paidBy: { color: COLORS.primary, fontWeight: '700' },
  categoryLabel: { fontSize: SIZES.fontSmall, color: COLORS.accent, marginTop: 2, fontWeight: '600' },
  noteText: { fontSize: SIZES.fontSmall, color: COLORS.subtext, marginTop: 2, fontStyle: 'italic' },
  splitsContainer: { marginTop: 6, backgroundColor: COLORS.background, borderRadius: SIZES.radiusSmall, padding: 6 },
  splitItem: { fontSize: SIZES.fontSmall, color: COLORS.subtext, paddingVertical: 1 },
  receiptThumbWrapper: { marginTop: 8, borderRadius: SIZES.radiusSmall, overflow: 'hidden', width: 120, height: 80 },
  receiptThumb: { width: 120, height: 80 },
  receiptThumbOverlay: { position: 'absolute', bottom: 0, left: 0, right: 0, backgroundColor: 'rgba(0,0,0,0.5)', alignItems: 'center', paddingVertical: 4 },
  receiptThumbText: { color: COLORS.white, fontSize: 10, fontWeight: '700' },
  expenseRight: { alignItems: 'flex-end', gap: 8 },
  expenseAmount: { fontSize: SIZES.fontLarge, fontWeight: 'bold', color: COLORS.text },
  deleteBtn: { padding: 4 },
  deleteEmoji: { fontSize: 18 },
  emptyBox: { alignItems: 'center', marginTop: 60, gap: 8 },
  emptyEmoji: { fontSize: 60 },
  emptyText: { fontSize: SIZES.fontXL, fontWeight: 'bold', color: COLORS.gray },
  emptySubtext: { fontSize: SIZES.fontBody, color: COLORS.gray, textAlign: 'center' },
  fab: { position: 'absolute', bottom: 24, right: 24, backgroundColor: COLORS.primary, width: 56, height: 56, borderRadius: 28, alignItems: 'center', justifyContent: 'center', ...SHADOWS.large },
  fabText: { color: COLORS.white, fontSize: 28, lineHeight: 32 },
  modalOverlay: { flex: 1, backgroundColor: 'rgba(0,0,0,0.92)', justifyContent: 'center', alignItems: 'center' },
  modalClose: { position: 'absolute', top: 50, right: 20, zIndex: 10, backgroundColor: 'rgba(255,255,255,0.2)', borderRadius: 20, padding: 8 },
  modalCloseText: { color: COLORS.white, fontSize: 18, fontWeight: 'bold' },
  fullscreenImage: { width: SW, height: SH * 0.75 },
});