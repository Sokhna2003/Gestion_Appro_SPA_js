import { ENDPOINTS } from "../config/api.js";
import { apiRequest } from "./apiClient.js";
import { createId } from "../utils/id.js";
import { required } from "../utils/validators.js";

function normalizeProduit(data) {
  return {
    id: data.id,
    nom: String(data.nom).trim(),
    reference: String(data.reference).trim().toUpperCase(),
    categorieId: data.categorieId, 
    prixAchat: Number(data.prixAchat) || 0, 
    prixVente: Number(data.prixVente) || 0, 
    quantite: Number(data.quantite) || 0,  
    imageUrl: data.imageUrl || "https://placehold.co",
    imagePublicId: data.imagePublicId || ""
  };
}

export async function getProduits() {
  return apiRequest(ENDPOINTS.produits, {}, "Impossible de charger les produits.");
}

export async function createProduit(data) {
  required(data.nom, "Le nom du produit est obligatoire.");
  required(data.reference, "La référence du produit est obligatoire.");
  required(data.categorieId, "La catégorie est obligatoire.");

  const produit = normalizeProduit({
    id: createId("prod"),
    ...data,
  });

  return apiRequest(
    ENDPOINTS.produits,
    {
      method: "POST",
      body: JSON.stringify(produit),
    },
    "Impossible de créer le produit."
  );
}

export async function updateProduit(id, data) {
  required(data.nom, "Le nom du produit est obligatoire.");
  required(data.reference, "La référence du produit est obligatoire.");
  required(data.categorieId, "La catégorie est obligatoire.");

  return apiRequest(
    `${ENDPOINTS.produits}/${id}`,
    {
      method: "PATCH",
      body: JSON.stringify(normalizeProduit({ id, ...data })),
    },
    "Impossible de modifier le produit."
  );
}

export async function deleteProduit(id) {
  return apiRequest(
    `${ENDPOINTS.produits}/${id}`,
    { 
      method: "DELETE" 
    },
    "Impossible de supprimer le produit."
  );
}
