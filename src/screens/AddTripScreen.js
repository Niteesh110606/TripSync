// src/screens/AddTripScreen.js
import React, { useState } from 'react';
import {
  View,
  Text,
  TextInput,
  StyleSheet,
  ScrollView,
  Alert,
  KeyboardAvoidingView,
  Platform,
} from 'react-native';
import CustomButton from '../components/CustomButton';
import { addTrip } from '../api/mockApi';
import { COLORS, SIZES, SHADOWS } from '../utils/theme';

/**
 * FIXED: The 'Field' component is now outside the main function.
 * This prevents the TextInput from losing focus after every character typed.
 */
const Field = ({ emoji, label, hint, value, onChangeText, keyboardType = 'default', prefix }) => (
  <View style={styles.fieldWrapper}>
    <Text style={styles.fieldLabel}>{label}</Text>
    <View style={styles.inputRow}>
      <Text style={styles.inputEmoji}>{emoji}</Text>
      {prefix ? <Text style={styles.prefix}>{prefix}</Text> : null}
      <TextInput
        style={styles.input}
        placeholder={hint}
        placeholderTextColor={COLORS.gray}
        value={value}
        onChangeText={onChangeText}
        keyboardType={keyboardType}
        autoCapitalize="none"
      />
    </View>
  </View>
);

export default function AddTripScreen({ navigation }) {
  const [name, setName] = useState('');
  const [date, setDate] = useState('');
  const [members, setMembers] = useState('');
  const [budget, setBudget] = useState('');
  const [loading, setLoading] = useState(false);

  const handleAdd = async () => {
    if (!name.trim()) {
      Alert.alert('Missing Info', 'Please enter a trip name.');
      return;
    }
    if (!members.trim()) {
      Alert.alert('Missing Info', 'Please enter at least one member.');
      return;
    }
    
    setLoading(true);
    try {
      await addTrip({ 
        name: name.trim(), 
        date, 
        members: members.trim(), 
        budget 
      });
      navigation.navigate('Trips');
    } catch (error) {
      Alert.alert('Error', 'Failed to save trip. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <KeyboardAvoidingView 
      style={{ flex: 1 }} 
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
    >
      <ScrollView 
        style={styles.container} 
        contentContainerStyle={styles.content} 
        keyboardShouldPersistTaps="handled"
      >
        <Text style={styles.heading}>Plan a New Trip ✈️</Text>
        <Text style={styles.subheading}>Fill in the details and let's get going!</Text>

        <View style={styles.card}>
          <Field 
            emoji="📍" 
            label="Trip Name *" 
            hint="e.g. Goa Weekend Trip" 
            value={name} 
            onChangeText={setName} 
          />
          <Field 
            emoji="📅" 
            label="Date" 
            hint="e.g. 2025-12-20" 
            value={date} 
            onChangeText={setDate} 
          />
          <Field 
            emoji="👥" 
            label="Members *" 
            hint="e.g. Alice, Bob, Charlie" 
            value={members} 
            onChangeText={setMembers} 
          />
          <Field 
            emoji="💰" 
            label="Budget (Optional)" 
            hint="0" 
            prefix="₹" 
            value={budget} 
            onChangeText={setBudget} 
            keyboardType="numeric" 
          />
        </View>

        <CustomButton 
          title="Create Trip ✈️" 
          onPress={handleAdd} 
          loading={loading} 
          style={{ marginTop: 8 }} 
        />
        
        <CustomButton 
          title="Cancel" 
          onPress={() => navigation.goBack()} 
          variant="outline" 
        />
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: { 
    flex: 1, 
    backgroundColor: COLORS.background 
  },
  content: { 
    padding: SIZES.padding, 
    paddingBottom: 40 
  },
  heading: { 
    fontSize: 28, 
    fontWeight: 'bold', 
    color: COLORS.text, 
    marginBottom: 4 
  },
  subheading: { 
    fontSize: SIZES.fontBody, 
    color: COLORS.subtext, 
    marginBottom: 20 
  },
  card: { 
    backgroundColor: COLORS.white, 
    borderRadius: SIZES.radiusLarge, 
    padding: SIZES.padding, 
    ...SHADOWS.medium, 
    marginBottom: 10 
  },
  fieldWrapper: { 
    marginBottom: 16 
  },
  fieldLabel: { 
    fontSize: SIZES.fontSmall, 
    fontWeight: '700', 
    color: COLORS.subtext, 
    marginBottom: 6, 
    textTransform: 'uppercase', 
    letterSpacing: 0.5 
  },
  inputRow: { 
    flexDirection: 'row', 
    alignItems: 'center', 
    backgroundColor: COLORS.background, 
    borderRadius: SIZES.radiusSmall, 
    borderWidth: 1, 
    borderColor: COLORS.border, 
    paddingHorizontal: 10 
  },
  inputEmoji: { 
    fontSize: 16, 
    marginRight: 8 
  },
  prefix: { 
    fontSize: SIZES.fontMedium, 
    color: COLORS.text, 
    marginRight: 4 
  },
  input: { 
    flex: 1, 
    paddingVertical: 12, 
    fontSize: SIZES.fontMedium, 
    color: COLORS.text 
  },
});