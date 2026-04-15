// src/screens/RegisterScreen.js
import React, { useState } from 'react';
import {
  View, Text, TextInput, StyleSheet, TouchableOpacity,
  Alert, KeyboardAvoidingView, Platform, ScrollView,
} from 'react-native';
import { registerUser } from '../api/mockApi';
import { COLORS, SIZES, SHADOWS } from '../utils/theme';

// ─────────────────────────────────────────────────────────
// InputField is defined OUTSIDE RegisterScreen on purpose.
// If it were inside, React would treat it as a brand-new
// component on every re-render and the keyboard would lose
// focus after each keystroke.
// ─────────────────────────────────────────────────────────
const InputField = ({ icon, placeholder, value, onChange, keyboard = 'default', secure = false, showPass, onTogglePass }) => (
  <View style={styles.inputRow}>
    <Text style={styles.inputIcon}>{icon}</Text>
    <TextInput
      style={styles.input}
      placeholder={placeholder}
      placeholderTextColor={COLORS.gray}
      value={value}
      onChangeText={onChange}
      keyboardType={keyboard}
      autoCapitalize="none"
      secureTextEntry={secure && !showPass}
    />
    {secure && (
      <TouchableOpacity onPress={onTogglePass}>
        <Text style={styles.showBtn}>{showPass ? 'Hide' : 'Show'}</Text>
      </TouchableOpacity>
    )}
  </View>
);

export default function RegisterScreen({ navigation, onLoginSuccess }) {
  const [name, setName]         = useState('');
  const [email, setEmail]       = useState('');
  const [password, setPassword] = useState('');
  const [confirm, setConfirm]   = useState('');
  const [loading, setLoading]   = useState(false);
  const [showPass, setShowPass] = useState(false);

  const handleRegister = async () => {
    if (!name.trim())         return Alert.alert('Missing Info', 'Enter your name.');
    if (!email.trim())        return Alert.alert('Missing Info', 'Enter your email.');
    if (password.length < 6)  return Alert.alert('Weak Password', 'Password must be at least 6 characters.');
    if (password !== confirm)  return Alert.alert('Mismatch', 'Passwords do not match.');

    setLoading(true);
    const { user, error } = await registerUser(name.trim(), email.trim().toLowerCase(), password);
    setLoading(false);

    if (error) return Alert.alert('Registration Failed', error);
    onLoginSuccess(user);
  };

  return (
    <KeyboardAvoidingView style={styles.flex} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
      <ScrollView contentContainerStyle={styles.container} keyboardShouldPersistTaps="handled">

        <View style={styles.logoBox}>
          <Text style={styles.logoEmoji}>🗺️</Text>
          <Text style={styles.logoTitle}>Join TripSync</Text>
          <Text style={styles.logoSubtitle}>Create your free account</Text>
        </View>

        <View style={styles.card}>
          <Text style={styles.heading}>Create Account</Text>

          <Text style={styles.label}>Full Name</Text>
          <InputField
            icon="👤"
            placeholder="e.g. Riya Sharma"
            value={name}
            onChange={setName}
          />

          <Text style={styles.label}>Email</Text>
          <InputField
            icon="📧"
            placeholder="you@example.com"
            value={email}
            onChange={setEmail}
            keyboard="email-address"
          />

          <Text style={styles.label}>Password</Text>
          <InputField
            icon="🔒"
            placeholder="At least 6 characters"
            value={password}
            onChange={setPassword}
            secure
            showPass={showPass}
            onTogglePass={() => setShowPass(!showPass)}
          />

          <Text style={styles.label}>Confirm Password</Text>
          <InputField
            icon="✅"
            placeholder="Repeat password"
            value={confirm}
            onChange={setConfirm}
            secure
            showPass={showPass}
            onTogglePass={() => setShowPass(!showPass)}
          />

          <TouchableOpacity
            style={[styles.btn, loading && styles.btnDisabled]}
            onPress={handleRegister}
            disabled={loading}
          >
            <Text style={styles.btnText}>
              {loading ? 'Creating account...' : 'Register ✈️'}
            </Text>
          </TouchableOpacity>
        </View>

        <TouchableOpacity onPress={() => navigation.navigate('Login')}>
          <Text style={styles.link}>
            Already have an account?{' '}
            <Text style={styles.linkBold}>Login</Text>
          </Text>
        </TouchableOpacity>

      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  flex:        { flex: 1, backgroundColor: COLORS.background },
  container:   { flexGrow: 1, padding: SIZES.padding, justifyContent: 'center' },
  logoBox:     { alignItems: 'center', marginBottom: 28 },
  logoEmoji:   { fontSize: 52, marginBottom: 8 },
  logoTitle:   { fontSize: 30, fontWeight: 'bold', color: COLORS.primary },
  logoSubtitle:{ fontSize: SIZES.fontBody, color: COLORS.subtext, marginTop: 4 },
  card:        { backgroundColor: COLORS.white, borderRadius: SIZES.radiusLarge, padding: 24, ...SHADOWS.medium, marginBottom: 24 },
  heading:     { fontSize: SIZES.fontXL, fontWeight: 'bold', color: COLORS.text, marginBottom: 20 },
  label:       { fontSize: SIZES.fontSmall, fontWeight: '700', color: COLORS.subtext, marginBottom: 6, textTransform: 'uppercase', letterSpacing: 0.5 },
  inputRow:    { flexDirection: 'row', alignItems: 'center', backgroundColor: COLORS.background, borderRadius: SIZES.radiusSmall, borderWidth: 1, borderColor: COLORS.border, paddingHorizontal: 12, marginBottom: 16 },
  inputIcon:   { fontSize: 16, marginRight: 8 },
  input:       { flex: 1, paddingVertical: 12, fontSize: SIZES.fontMedium, color: COLORS.text },
  showBtn:     { color: COLORS.primary, fontWeight: '700', fontSize: SIZES.fontSmall },
  btn:         { backgroundColor: COLORS.primary, borderRadius: SIZES.radius, padding: 14, alignItems: 'center', marginTop: 4, ...SHADOWS.small },
  btnDisabled: { opacity: 0.6 },
  btnText:     { color: COLORS.white, fontSize: SIZES.fontMedium, fontWeight: 'bold' },
  link:        { textAlign: 'center', color: COLORS.subtext, fontSize: SIZES.fontBody },
  linkBold:    { color: COLORS.primary, fontWeight: 'bold' },
});