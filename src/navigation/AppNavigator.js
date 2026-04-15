// src/navigation/AppNavigator.js
import React, { useEffect, useState } from 'react';
import { Text, ActivityIndicator, View } from 'react-native';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { createStackNavigator } from '@react-navigation/stack';

import LoginScreen       from '../screens/LoginScreen';
import RegisterScreen    from '../screens/RegisterScreen';
import HomeScreen        from '../screens/HomeScreen';
import AddTripScreen     from '../screens/AddTripScreen';
import TripDetailsScreen from '../screens/TripDetailsScreen';
import ExpenseScreen     from '../screens/ExpenseScreen';
import AddExpenseScreen  from '../screens/AddExpenseScreen';
import ExploreScreen     from '../screens/ExploreScreen';

import { getCurrentUser } from '../api/mockApi';
import { COLORS } from '../utils/theme';

const Tab   = createBottomTabNavigator();
const Stack = createStackNavigator();

const headerStyle = {
  headerStyle: { backgroundColor: COLORS.primary },
  headerTintColor: COLORS.white,
  headerTitleStyle: { fontWeight: 'bold' },
};

function AuthStack({ onLoginSuccess }) {
  return (
    <Stack.Navigator screenOptions={{ headerShown: false }}>
      <Stack.Screen name="Login">
        {(props) => <LoginScreen {...props} onLoginSuccess={onLoginSuccess} />}
      </Stack.Screen>
      <Stack.Screen name="Register">
        {(props) => <RegisterScreen {...props} onLoginSuccess={onLoginSuccess} />}
      </Stack.Screen>
    </Stack.Navigator>
  );
}

function HomeStack({ onLogout }) {
  return (
    <Stack.Navigator screenOptions={headerStyle}>
      <Stack.Screen name="Home" options={{ title: 'TripSync ✈️' }}>
        {(props) => <HomeScreen {...props} onLogout={onLogout} />}
      </Stack.Screen>
      <Stack.Screen name="TripDetails" component={TripDetailsScreen} options={{ title: 'Trip Details' }} />
      <Stack.Screen name="Expense"     component={ExpenseScreen}     options={{ title: 'Expenses' }} />
      <Stack.Screen name="AddExpense"  component={AddExpenseScreen}  options={{ title: 'Add Expense' }} />
    </Stack.Navigator>
  );
}

function AddTripStack() {
  return (
    <Stack.Navigator screenOptions={headerStyle}>
      <Stack.Screen name="AddTrip" component={AddTripScreen} options={{ title: 'New Trip' }} />
    </Stack.Navigator>
  );
}

function ExploreStack() {
  return (
    <Stack.Navigator screenOptions={headerStyle}>
      <Stack.Screen name="Explore" component={ExploreScreen} options={{ title: 'Explore' }} />
    </Stack.Navigator>
  );
}

function MainTabs({ onLogout }) {
  const TAB_ICONS = { Trips: '🗺️', AddTrip: '➕', Explore: '🧭' };
  return (
    <Tab.Navigator
      screenOptions={({ route }) => ({
        headerShown: false,
        tabBarActiveTintColor: COLORS.primary,
        tabBarInactiveTintColor: COLORS.gray,
        tabBarStyle: {
          backgroundColor: COLORS.white,
          borderTopColor: COLORS.border,
          paddingBottom: 6,
          paddingTop: 4,
          height: 60,
        },
        tabBarLabelStyle: { fontSize: 11, fontWeight: '600' },
        tabBarIcon: ({ focused }) => (
          <Text style={{ fontSize: focused ? 22 : 18 }}>{TAB_ICONS[route.name]}</Text>
        ),
      })}
    >
      <Tab.Screen name="Trips" options={{ tabBarLabel: 'Trips' }}>
        {(props) => <HomeStack {...props} onLogout={onLogout} />}
      </Tab.Screen>
      <Tab.Screen name="AddTrip" component={AddTripStack} options={{ tabBarLabel: 'New Trip' }} />
      <Tab.Screen name="Explore" component={ExploreStack} options={{ tabBarLabel: 'Explore' }} />
    </Tab.Navigator>
  );
}

export default function AppNavigator() {
  const [user, setUser]         = useState(null);
  const [checking, setChecking] = useState(true);

  useEffect(() => {
    getCurrentUser().then((u) => { setUser(u); setChecking(false); });
  }, []);

  if (checking) {
    return (
      <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center', backgroundColor: COLORS.background }}>
        <ActivityIndicator size="large" color={COLORS.primary} />
      </View>
    );
  }

  if (user) {
    return <MainTabs onLogout={() => setUser(null)} />;
  }

  return <AuthStack onLoginSuccess={(u) => setUser(u)} />;
}