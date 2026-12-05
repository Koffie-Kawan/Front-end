import { SEED_BAHAN, SEED_RESEP } from './seed';

const materialById = new Map(SEED_BAHAN.map((material) => [material.id, material]));
const recipesByName = new Map();

SEED_RESEP.forEach((recipe) => {
  const key = recipe.namaMenu.toLowerCase();
  recipesByName.set(key, [...(recipesByName.get(key) || []), recipe]);
});

export function recipeFor(nama = '') {
  const recipes = recipesByName.get(String(nama).trim().toLowerCase());
  if (recipes) {
    return recipes.reduce((usage, recipe) => {
      const material = materialById.get(recipe.bahanId);
      if (material && material.isiPerSatuan > 0) {
        usage[material.id] = (usage[material.id] || 0) + recipe.takaran / material.isiPerSatuan;
      }
      return usage;
    }, {});
  }

  // Menu tambahan tanpa resep Excel memakai estimasi generik agar tetap bisa diuji.
  return { b2: 0.15, b3: 0.05, b20: 0.12, b21: 0.02 };
}
