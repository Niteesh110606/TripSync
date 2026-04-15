// src/api/mockApi.js
import { getData, saveData, KEYS } from '../utils/storage';

// ─── AUTH ─────────────────────────────────────────────────────────────────────

export const registerUser = async (name, email, password) => {
  const users = (await getData(KEYS.USERS)) || [];
  if (users.find((u) => u.email === email)) return { error: 'Email already registered' };
  const user = { id: Date.now().toString(), name, email, password };
  users.push(user);
  await saveData(KEYS.USERS, users);
  await saveData(KEYS.CURRENT_USER, user);
  return { user };
};

export const loginUser = async (email, password) => {
  const users = (await getData(KEYS.USERS)) || [];
  const user = users.find((u) => u.email === email && u.password === password);
  if (!user) return { error: 'Invalid email or password' };
  await saveData(KEYS.CURRENT_USER, user);
  return { user };
};

export const logoutUser = async () => {
  await saveData(KEYS.CURRENT_USER, null);
};

export const getCurrentUser = async () => {
  return await getData(KEYS.CURRENT_USER);
};

// ─── TRIPS ────────────────────────────────────────────────────────────────────

export const getTrips = async () => (await getData(KEYS.TRIPS)) || [];

export const addTrip = async (trip) => {
  const trips = await getTrips();
  const newTrip = {
    id: Date.now().toString(),
    name: trip.name,
    date: trip.date,
    members: trip.members,
    budget: trip.budget || '0',
    expenses: [],
    createdAt: new Date().toISOString(),
  };
  trips.push(newTrip);
  await saveData(KEYS.TRIPS, trips);
  return newTrip;
};

export const deleteTrip = async (tripId) => {
  const trips = await getTrips();
  await saveData(KEYS.TRIPS, trips.filter((t) => t.id !== tripId));
  return true;
};

export const getTripById = async (tripId) => {
  const trips = await getTrips();
  return trips.find((t) => t.id === tripId) || null;
};

// ─── EXPENSES ─────────────────────────────────────────────────────────────────

export const addExpense = async (tripId, expense) => {
  const trips = await getTrips();
  const newExpense = {
    id: Date.now().toString(),
    title: expense.title,
    amount: expense.amount,       // total including taxes
    baseAmount: expense.baseAmount,
    cgst: expense.cgst || 0,
    sgst: expense.sgst || 0,
    gst: expense.gst || 0,
    paidBy: expense.paidBy,
    splits: expense.splits || [], // [{ name, share }] — each person's custom share
    category: expense.category || 'General',
    note: expense.note || '',
    receiptUri: expense.receiptUri || null,
    createdAt: new Date().toISOString(),
  };
  const updated = trips.map((t) =>
    t.id === tripId ? { ...t, expenses: [...(t.expenses || []), newExpense] } : t
  );
  await saveData(KEYS.TRIPS, updated);
  return newExpense;
};

export const deleteExpense = async (tripId, expenseId) => {
  const trips = await getTrips();
  const updated = trips.map((t) =>
    t.id === tripId
      ? { ...t, expenses: t.expenses.filter((e) => e.id !== expenseId) }
      : t
  );
  await saveData(KEYS.TRIPS, updated);
  return true;
};

// ─── EXPLORE ──────────────────────────────────────────────────────────────────

export const fetchExplorePosts = async () => {
  const res = await fetch('https://jsonplaceholder.typicode.com/posts?_limit=20');
  if (!res.ok) throw new Error('Network error');
  return res.json();
};