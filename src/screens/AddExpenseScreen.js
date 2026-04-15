// src/screens/AddExpenseScreen.js
import React, { useState, useEffect } from 'react';
import { View, Text, TextInput, StyleSheet, ScrollView, Alert, TouchableOpacity, KeyboardAvoidingView, Platform, Image } from 'react-native';
import { launchCamera, launchImageLibrary } from 'react-native-image-picker';
import CustomButton from '../components/CustomButton';
import { addExpense, getTripById } from '../api/mockApi';
import { COLORS, SIZES, SHADOWS } from '../utils/theme';
import { parseMembers, calculateTax, formatCurrency } from '../utils/helpers';

const CATEGORIES = ['General', 'Food', 'Transport', 'Hotel', 'Shopping', 'Activities'];

export default function AddExpenseScreen({ route, navigation }) {
  const { tripId } = route.params;
  const [trip, setTrip]           = useState(null);
  const [members, setMembers]     = useState([]);
  const [title, setTitle]         = useState('');
  const [baseAmount, setBaseAmount] = useState('');
  const [cgstRate, setCgstRate]   = useState('');
  const [sgstRate, setSgstRate]   = useState('');
  const [gstRate, setGstRate]     = useState('');
  const [paidBy, setPaidBy]       = useState('');
  const [category, setCategory]   = useState('General');
  const [note, setNote]           = useState('');
  const [receiptUri, setReceiptUri] = useState(null);
  const [splits, setSplits]       = useState({});  // { memberName: amountString }
  const [loading, setLoading]     = useState(false);

  useEffect(() => { loadTrip(); }, []);

  const loadTrip = async () => {
    const data = await getTripById(tripId);
    if (data) {
      setTrip(data);
      const parsed = parseMembers(data.members);
      setMembers(parsed);
      if (parsed.length > 0) setPaidBy(parsed[0]);
      // Start with empty split for each member
      const emptySplits = {};
      parsed.forEach((m) => { emptySplits[m] = ''; });
      setSplits(emptySplits);
    }
  };

  const tax = calculateTax(baseAmount, cgstRate, sgstRate, gstRate);
  const totalAmount = tax.total;

  const splitTotal = Object.values(splits).reduce((s, v) => s + (parseFloat(v) || 0), 0);
  const splitDiff  = parseFloat((totalAmount - splitTotal).toFixed(2));

  const pickReceipt = () => {
    Alert.alert('Receipt Photo', 'Choose source', [
      { text: '📷 Camera',  onPress: () => launchCamera({ mediaType: 'photo', quality: 0.7 }, (r) => { if (r.assets?.[0]) setReceiptUri(r.assets[0].uri); }) },
      { text: '🖼️ Gallery', onPress: () => launchImageLibrary({ mediaType: 'photo', quality: 0.7 }, (r) => { if (r.assets?.[0]) setReceiptUri(r.assets[0].uri); }) },
      { text: 'Cancel', style: 'cancel' },
    ]);
  };

  const handleSave = async () => {
    if (!title.trim()) return Alert.alert('Missing', 'Enter expense title.');
    if (!baseAmount || isNaN(parseFloat(baseAmount))) return Alert.alert('Missing', 'Enter a valid amount.');
    if (!paidBy) return Alert.alert('Missing', 'Select who paid.');
    if (Math.abs(splitDiff) > 0.01) return Alert.alert('Split Mismatch', `Splits must add up to ₹${totalAmount.toFixed(2)}. Difference: ₹${splitDiff}`);
    const splitArray = Object.entries(splits).map(([name, share]) => ({ name, share: parseFloat(share) || 0 }));
    setLoading(true);
    await addExpense(tripId, { title: title.trim(), amount: totalAmount, baseAmount: parseFloat(baseAmount), cgst: tax.cgst, sgst: tax.sgst, gst: tax.gst, paidBy, splits: splitArray, category, note: note.trim(), receiptUri });
    setLoading(false);
    navigation.goBack();
  };

  return (
    <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
      <ScrollView style={styles.container} contentContainerStyle={styles.content} keyboardShouldPersistTaps="handled">
        <Text style={styles.heading}>Add Expense 💸</Text>
        <Text style={styles.sub}>{trip?.name}</Text>

        {/* --- Details --- */}
        <View style={styles.card}>
          <Text style={styles.cardTitle}>Details</Text>
          {[
            { label: 'Title *', icon: '✏️', value: title, onChange: setTitle, hint: 'e.g. Dinner at beach' },
            { label: 'Note', icon: '📝', value: note, onChange: setNote, hint: 'Any extra details...' },
          ].map(({ label, icon, value, onChange, hint }) => (
            <View key={label} style={styles.fieldWrap}>
              <Text style={styles.fieldLabel}>{label}</Text>
              <View style={styles.inputRow}>
                <Text style={styles.icon}>{icon}</Text>
                <TextInput style={styles.input} placeholder={hint} placeholderTextColor={COLORS.gray} value={value} onChangeText={onChange} />
              </View>
            </View>
          ))}

          {/* Amount + taxes */}
          <View style={styles.fieldWrap}>
            <Text style={styles.fieldLabel}>Base Amount (₹) *</Text>
            <View style={styles.inputRow}>
              <Text style={styles.icon}>💵</Text>
              <TextInput style={styles.input} placeholder="0.00" placeholderTextColor={COLORS.gray} value={baseAmount} onChangeText={setBaseAmount} keyboardType="numeric" />
            </View>
          </View>

          <Text style={styles.taxHeading}>🧾 Tax (Optional)</Text>
          <View style={styles.taxRow}>
            {[['CGST %', cgstRate, setCgstRate], ['SGST %', sgstRate, setSgstRate], ['GST %', gstRate, setGstRate]].map(([lbl, val, setter]) => (
              <View key={lbl} style={styles.taxField}>
                <Text style={styles.taxLabel}>{lbl}</Text>
                <TextInput style={styles.taxInput} placeholder="0" placeholderTextColor={COLORS.gray} value={val} onChangeText={setter} keyboardType="numeric" />
              </View>
            ))}
          </View>

          {baseAmount ? (
            <View style={styles.taxSummary}>
              {tax.cgst > 0 && <Text style={styles.taxLine}>CGST: {formatCurrency(tax.cgst)}</Text>}
              {tax.sgst > 0 && <Text style={styles.taxLine}>SGST: {formatCurrency(tax.sgst)}</Text>}
              {tax.gst  > 0 && <Text style={styles.taxLine}>GST:  {formatCurrency(tax.gst)}</Text>}
              <Text style={styles.taxTotal}>Total (with tax): {formatCurrency(totalAmount)}</Text>
            </View>
          ) : null}
        </View>

        {/* --- Receipt --- */}
        <View style={styles.card}>
          <Text style={styles.cardTitle}>📷 Receipt</Text>
          {receiptUri ? (
            <View>
              <Image source={{ uri: receiptUri }} style={styles.receiptImg} />
              <View style={styles.receiptBtns}>
                <TouchableOpacity onPress={pickReceipt}><Text style={styles.retake}>📷 Retake</Text></TouchableOpacity>
                <TouchableOpacity onPress={() => setReceiptUri(null)}><Text style={styles.remove}>✕ Remove</Text></TouchableOpacity>
              </View>
            </View>
          ) : (
            <TouchableOpacity style={styles.cameraBox} onPress={pickReceipt}>
              <Text style={{ fontSize: 36 }}>📷</Text>
              <Text style={styles.cameraText}>Tap to capture receipt</Text>
            </TouchableOpacity>
          )}
        </View>

        {/* --- Who Paid --- */}
        <View style={styles.card}>
          <Text style={styles.cardTitle}>👤 Who Paid?</Text>
          <View style={styles.chipRow}>
            {members.map((m) => (
              <TouchableOpacity key={m} style={[styles.chip, paidBy === m && styles.chipOn]} onPress={() => setPaidBy(m)}>
                <Text style={[styles.chipText, paidBy === m && { color: COLORS.white }]}>{m}</Text>
              </TouchableOpacity>
            ))}
          </View>
        </View>

        {/* --- Category --- */}
        <View style={styles.card}>
          <Text style={styles.cardTitle}>🏷️ Category</Text>
          <View style={styles.chipRow}>
            {CATEGORIES.map((c) => (
              <TouchableOpacity key={c} style={[styles.chip, category === c && styles.chipOn]} onPress={() => setCategory(c)}>
                <Text style={[styles.chipText, category === c && { color: COLORS.white }]}>{c}</Text>
              </TouchableOpacity>
            ))}
          </View>
        </View>

        {/* --- Custom Splits --- */}
        {members.length > 0 && (
          <View style={styles.card}>
            <Text style={styles.cardTitle}>⚖️ Who Owes What?</Text>
            <Text style={styles.splitHint}>Enter each person's share manually (total must equal {formatCurrency(totalAmount)})</Text>
            {members.map((m) => (
              <View key={m} style={styles.splitRow}>
                <Text style={styles.splitName}>{m}</Text>
                <View style={styles.splitInput}>
                  <Text style={{ color: COLORS.gray }}>₹</Text>
                  <TextInput
                    style={styles.splitAmtInput}
                    placeholder="0"
                    placeholderTextColor={COLORS.gray}
                    value={splits[m] || ''}
                    onChangeText={(v) => setSplits({ ...splits, [m]: v })}
                    keyboardType="numeric"
                  />
                </View>
              </View>
            ))}
            <View style={styles.splitSummary}>
              <Text style={styles.splitTotal}>Split Total: {formatCurrency(splitTotal)}</Text>
              <Text style={[styles.splitDiff, { color: Math.abs(splitDiff) < 0.01 ? COLORS.success : COLORS.danger }]}>
                {Math.abs(splitDiff) < 0.01 ? '✅ Balanced' : `⚠️ Diff: ₹${splitDiff}`}
              </Text>
            </View>
          </View>
        )}

        <CustomButton title="Save Expense 💾" onPress={handleSave} loading={loading} />
        <CustomButton title="Cancel" onPress={() => navigation.goBack()} variant="outline" />
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.background },
  content: { padding: SIZES.padding, paddingBottom: 40 },
  heading: { fontSize: 26, fontWeight: 'bold', color: COLORS.text, marginBottom: 2 },
  sub: { fontSize: SIZES.fontBody, color: COLORS.subtext, marginBottom: 16 },
  card: { backgroundColor: COLORS.white, borderRadius: SIZES.radius, padding: SIZES.padding, marginBottom: 14, ...SHADOWS.small },
  cardTitle: { fontSize: SIZES.fontMedium, fontWeight: '700', color: COLORS.text, marginBottom: 12 },
  fieldWrap: { marginBottom: 14 },
  fieldLabel: { fontSize: SIZES.fontSmall, fontWeight: '700', color: COLORS.subtext, marginBottom: 6, textTransform: 'uppercase' },
  inputRow: { flexDirection: 'row', alignItems: 'center', backgroundColor: COLORS.background, borderRadius: SIZES.radiusSmall, borderWidth: 1, borderColor: COLORS.border, paddingHorizontal: 10 },
  icon: { fontSize: 16, marginRight: 8 },
  input: { flex: 1, paddingVertical: 12, fontSize: SIZES.fontMedium, color: COLORS.text },
  taxHeading: { fontSize: SIZES.fontBody, fontWeight: '600', color: COLORS.text, marginBottom: 8 },
  taxRow: { flexDirection: 'row', gap: 8, marginBottom: 10 },
  taxField: { flex: 1 },
  taxLabel: { fontSize: SIZES.fontSmall, color: COLORS.subtext, marginBottom: 4, fontWeight: '600' },
  taxInput: { borderWidth: 1, borderColor: COLORS.border, borderRadius: SIZES.radiusSmall, padding: 8, fontSize: SIZES.fontBody, color: COLORS.text, backgroundColor: COLORS.background, textAlign: 'center' },
  taxSummary: { backgroundColor: COLORS.background, borderRadius: SIZES.radiusSmall, padding: 10, marginTop: 4 },
  taxLine: { fontSize: SIZES.fontSmall, color: COLORS.subtext, marginBottom: 2 },
  taxTotal: { fontSize: SIZES.fontBody, fontWeight: 'bold', color: COLORS.primary, marginTop: 4 },
  cameraBox: { borderWidth: 2, borderColor: COLORS.border, borderStyle: 'dashed', borderRadius: SIZES.radius, padding: 24, alignItems: 'center', gap: 8 },
  cameraText: { fontSize: SIZES.fontMedium, fontWeight: '700', color: COLORS.primary },
  receiptImg: { width: '100%', height: 180, borderRadius: SIZES.radius, resizeMode: 'cover' },
  receiptBtns: { flexDirection: 'row', justifyContent: 'space-between', marginTop: 8 },
  retake: { color: COLORS.primary, fontWeight: '700' },
  remove: { color: COLORS.danger, fontWeight: '700' },
  chipRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  chip: { borderWidth: 1.5, borderColor: COLORS.border, borderRadius: 20, paddingHorizontal: 14, paddingVertical: 7, backgroundColor: COLORS.background },
  chipOn: { borderColor: COLORS.primary, backgroundColor: COLORS.primary },
  chipText: { fontSize: SIZES.fontBody, color: COLORS.text, fontWeight: '600' },
  splitHint: { fontSize: SIZES.fontSmall, color: COLORS.gray, marginBottom: 10 },
  splitRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginBottom: 10 },
  splitName: { fontSize: SIZES.fontBody, fontWeight: '600', color: COLORS.text, flex: 1 },
  splitInput: { flexDirection: 'row', alignItems: 'center', borderWidth: 1, borderColor: COLORS.border, borderRadius: SIZES.radiusSmall, paddingHorizontal: 10, backgroundColor: COLORS.background, width: 110 },
  splitAmtInput: { flex: 1, paddingVertical: 8, fontSize: SIZES.fontBody, color: COLORS.text, marginLeft: 4 },
  splitSummary: { flexDirection: 'row', justifyContent: 'space-between', marginTop: 8, paddingTop: 8, borderTopWidth: 1, borderTopColor: COLORS.lightGray },
  splitTotal: { fontSize: SIZES.fontBody, fontWeight: '600', color: COLORS.text },
  splitDiff: { fontSize: SIZES.fontBody, fontWeight: '700' },
});