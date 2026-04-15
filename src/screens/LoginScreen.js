// src/screens/LoginScreen.js
import React, { useState } from 'react';
import { View, Text, TextInput, StyleSheet, TouchableOpacity, Alert, KeyboardAvoidingView, Platform, ScrollView } from 'react-native';
import { loginUser } from '../api/mockApi';
import { COLORS, SIZES, SHADOWS } from '../utils/theme';

export default function LoginScreen({ navigation, onLoginSuccess }) {
  const [email, setEmail]       = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading]   = useState(false);
  const [showPass, setShowPass] = useState(false);

  const handleLogin = async () => {
    if (!email.trim() || !password) return Alert.alert('Missing Info', 'Enter email and password.');
    setLoading(true);
    const { user, error } = await loginUser(email.trim().toLowerCase(), password);
    setLoading(false);
    if (error) return Alert.alert('Login Failed', error);
    onLoginSuccess(user);
  };

  return (
    <KeyboardAvoidingView style={styles.flex} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
      <ScrollView contentContainerStyle={styles.container} keyboardShouldPersistTaps="handled">
        <View style={styles.logoBox}>
          <Text style={styles.logoEmoji}>✈️</Text>
          <Text style={styles.logoTitle}>TripSync</Text>
          <Text style={styles.logoSubtitle}>Plan trips. Track expenses. Travel smart.</Text>
        </View>

        <View style={styles.card}>
          <Text style={styles.heading}>Welcome Back 👋</Text>

          <Text style={styles.label}>Email</Text>
          <View style={styles.inputRow}>
            <Text style={styles.inputIcon}>📧</Text>
            <TextInput
              style={styles.input}
              placeholder="you@example.com"
              placeholderTextColor={COLORS.gray}
              value={email}
              onChangeText={setEmail}
              keyboardType="email-address"
              autoCapitalize="none"
            />
          </View>

          <Text style={styles.label}>Password</Text>
          <View style={styles.inputRow}>
            <Text style={styles.inputIcon}>🔒</Text>
            <TextInput
              style={styles.input}
              placeholder="Enter password"
              placeholderTextColor={COLORS.gray}
              value={password}
              onChangeText={setPassword}
              secureTextEntry={!showPass}
            />
            <TouchableOpacity onPress={() => setShowPass(!showPass)}>
              <Text style={styles.showBtn}>{showPass ? 'Hide' : 'Show'}</Text>
            </TouchableOpacity>
          </View>

          <TouchableOpacity
            style={[styles.btn, loading && styles.btnDisabled]}
            onPress={handleLogin}
            disabled={loading}
          >
            <Text style={styles.btnText}>{loading ? 'Logging in...' : 'Login'}</Text>
          </TouchableOpacity>
        </View>

        <TouchableOpacity onPress={() => navigation.navigate('Register')}>
          <Text style={styles.link}>Don't have an account? <Text style={styles.linkBold}>Register</Text></Text>
        </TouchableOpacity>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1, backgroundColor: COLORS.background },
  container: { flexGrow: 1, padding: SIZES.padding, justifyContent: 'center' },
  logoBox: { alignItems: 'center', marginBottom: 32 },
  logoEmoji: { fontSize: 56, marginBottom: 8 },
  logoTitle: { fontSize: 34, fontWeight: 'bold', color: COLORS.primary, letterSpacing: 1 },
  logoSubtitle: { fontSize: SIZES.fontBody, color: COLORS.subtext, marginTop: 4, textAlign: 'center' },
  card: { backgroundColor: COLORS.white, borderRadius: SIZES.radiusLarge, padding: 24, ...SHADOWS.medium, marginBottom: 24 },
  heading: { fontSize: SIZES.fontXL, fontWeight: 'bold', color: COLORS.text, marginBottom: 20 },
  label: { fontSize: SIZES.fontSmall, fontWeight: '700', color: COLORS.subtext, marginBottom: 6, textTransform: 'uppercase', letterSpacing: 0.5 },
  inputRow: { flexDirection: 'row', alignItems: 'center', backgroundColor: COLORS.background, borderRadius: SIZES.radiusSmall, borderWidth: 1, borderColor: COLORS.border, paddingHorizontal: 12, marginBottom: 16 },
  inputIcon: { fontSize: 16, marginRight: 8 },
  input: { flex: 1, paddingVertical: 12, fontSize: SIZES.fontMedium, color: COLORS.text },
  showBtn: { color: COLORS.primary, fontWeight: '700', fontSize: SIZES.fontSmall },
  btn: { backgroundColor: COLORS.primary, borderRadius: SIZES.radius, padding: 14, alignItems: 'center', marginTop: 4, ...SHADOWS.small },
  btnDisabled: { opacity: 0.6 },
  btnText: { color: COLORS.white, fontSize: SIZES.fontMedium, fontWeight: 'bold' },
  link: { textAlign: 'center', color: COLORS.subtext, fontSize: SIZES.fontBody },
  linkBold: { color: COLORS.primary, fontWeight: 'bold' },
});