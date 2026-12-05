import { SEED_RESEP } from '../data/seed';

const recipesByMenuId = new Map();
SEED_RESEP.forEach((recipe) => {
  recipesByMenuId.set(recipe.menuId, [...(recipesByMenuId.get(recipe.menuId) || []), recipe]);
});

export function buildUsageSummary(orders, bahan) {
  const usageByMaterial = new Map();
  orders.filter((order) => order.paid).forEach((order) => {
    order.items.forEach((item) => {
      (recipesByMenuId.get(item.menuId) || []).forEach((recipe) => {
        usageByMaterial.set(
          recipe.bahanId,
          (usageByMaterial.get(recipe.bahanId) || 0) + recipe.takaran * item.qty,
        );
      });
    });
  });

  return bahan
    .filter((material) => usageByMaterial.has(material.id) && material.isiPerSatuan > 0)
    .map((material, index) => {
      const pemakaian = usageByMaterial.get(material.id);
      const pemakaianSatuanBeli = Math.round((pemakaian / material.isiPerSatuan) * 100) / 100;
      return {
        no: index + 1,
        kode: material.kode,
        nama: material.nama,
        satuanResep: material.satuanResep,
        pemakaian,
        satuan: material.satuan,
        isiPerSatuan: material.isiPerSatuan,
        hargaBeli: material.hargaBeli,
        pemakaianSatuanBeli,
        estimasiBiaya: Math.round((pemakaianSatuanBeli * material.hargaBeli) / 100) * 100,
      };
    });
}
