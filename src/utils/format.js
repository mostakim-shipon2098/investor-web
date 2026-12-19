// Shared number/currency formatting. All amounts on the platform are in Bangladeshi Taka (৳).
export const formatCurrency = (amount) =>
  `৳${Number(amount || 0).toLocaleString('en-IN', { maximumFractionDigits: 0 })}`;

export const formatNumber = (num) => new Intl.NumberFormat('en-US').format(Number(num || 0));
