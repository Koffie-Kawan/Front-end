// Takaran bahan per 1 porsi (ESTIMASI, bisa disesuaikan dengan takaran asli Koffie Kawan).
// Kunci bahan mengikuti id di seed: b1 Sirup (botol), b2 Susu UHT (kotak), b3 SKM (kaleng),
// b4 Gula Aren (kg), b5 Gula Pasir (kg), b6 Biji Kopi (kg).
const KOPI = 0.018;

export function recipeFor(nama = '') {
  const n = nama.toLowerCase();
  if (n === 'extra espresso') return { b6: 0.009 };
  if (n === 'extra sirup') return { b1: 0.03 };
  if (n.startsWith('kopi susu jawa')) return { b6: KOPI, b2: 0.1, b4: 0.025 };
  if (n.startsWith('kopi susu pisang')) return { b6: KOPI, b2: 0.1, b4: 0.015, b1: 0.03 };
  if (n.startsWith('kopi susu')) return { b6: KOPI, b2: 0.1, b4: 0.015 };
  if (n.includes('yakult')) return { b1: 0.03, b5: 0.01 };
  if (n === 'americano' || n === 'long black') return { b6: KOPI };
  if (n === 'cappuccino' || n === 'coffee latte') return { b6: KOPI, b2: 0.15 };
  if (['caramel', 'pandan', 'hazelnut', 'vanilla', 'butterscotch'].includes(n))
    return { b6: KOPI, b2: 0.12, b1: 0.04 };
  // Choco*, Chococinno, Redvelvet, Matcha, Strawberry, dan menu baru
  return { b2: 0.15, b3: 0.05, b1: 0.03 };
}
