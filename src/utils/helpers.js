// src/utils/helpers.js

// Show a number as Indian Rupees e.g. ₹150.00
export const formatCurrency = (amount) => `₹${(parseFloat(amount) || 0).toFixed(2)}`;

// Add up all expense amounts in a trip
export const getTotalExpenses = (expenses) =>
  expenses.reduce((sum, e) => sum + (parseFloat(e.amount) || 0), 0);

// Turn "Alice, Bob, Charlie" → ["Alice", "Bob", "Charlie"]
export const parseMembers = (str) => {
  if (!str) return [];
  return str.split(',').map((m) => m.trim()).filter(Boolean);
};

// Make a readable date like "20 Jun 2025"
export const formatDate = (dateString) => {
  if (!dateString) return '';
  const d = new Date(dateString);
  return isNaN(d) ? dateString : d.toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' });
};

// Calculate tax breakdown from a base amount
// e.g. baseAmount=100, cgstRate=9, sgstRate=9 → { cgst:9, sgst:9, total:118 }
export const calculateTax = (baseAmount, cgstRate = 0, sgstRate = 0, gstRate = 0) => {
  const base = parseFloat(baseAmount) || 0;
  const cgst = parseFloat(((base * cgstRate) / 100).toFixed(2));
  const sgst = parseFloat(((base * sgstRate) / 100).toFixed(2));
  const gst  = parseFloat(((base * gstRate)  / 100).toFixed(2));
  const total = parseFloat((base + cgst + sgst + gst).toFixed(2));
  return { cgst, sgst, gst, total };
};

// Work out who owes money and who gets money back
// Returns { Alice: 50, Bob: -50 } → Alice gets ₹50 back, Bob owes ₹50
export const calculateBalances = (expenses) => {
  const balances = {};
  expenses.forEach(({ paidBy, amount, splits }) => {
    if (paidBy) balances[paidBy] = (balances[paidBy] || 0) + (parseFloat(amount) || 0);
    (splits || []).forEach(({ name, share }) => {
      balances[name] = (balances[name] || 0) - (parseFloat(share) || 0);
    });
  });
  return balances;
};