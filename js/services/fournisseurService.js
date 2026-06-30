import { API_BASE_URL } from "../config/api.js";
import { apiRequest } from "./apiClient.js";
import { createId } from "../utils/id.js";

export async function getFournisseurs() {
  return apiRequest(`${API_BASE_URL}/fournisseurs`, {}, "Erreur lors du chargement des fournisseurs.");
}

export async function createFournisseur(data) {
  const nouveauFournisseur = {
    id: createId("fourn"),
    nom: String(data.nom).trim(),
    prenom: String(data.prenom).trim(),
    telephone: String(data.telephone).trim(),
    email: String(data.email).trim(),
    password: String(data.password), // Ajout du mot de passe
    role: "fournisseur" // Forcé par défaut
  };

  return apiRequest(
    `${API_BASE_URL}/fournisseurs`,
    {
      method: "POST",
      body: JSON.stringify(nouveauFournisseur),
    },
    "Impossible de créer le fournisseur."
  );
}
