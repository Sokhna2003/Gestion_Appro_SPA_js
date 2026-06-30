/**
@file //authService.js
@description //Gère la vérification des identifiants et le contrôle de session.
*/


import { API_BASE_URL } from "../config/api.js";
import { apiRequest } from "./apiClient.js";
import { setCurrentUser, logout } from "../utils/auth.js";

// Tente de connecter un utilisateur en vérifiant son e-mail et son mot de passe.
// Recheche d'abord dans la table utilisateurs (admin) puis dans la table fournisseurs.

export async function loginUser(email, password) {
  //  Recherche dans la table des utilisateurs (Admin)
  const urlAdmin = `${API_BASE_URL}/utilisateurs?email=${encodeURIComponent(email)}&password=${encodeURIComponent(password)}`;
  const admins = await apiRequest(urlAdmin, {}, "Erreur lors de la vérification admin.");

  if (admins && admins.length > 0) {
    const admin = admins[0];
    setCurrentUser(admin); // Sauvegarde la session dans le localStorage
    return admin;
  }

  //  Si non trouvé, recherche dans la table des fournisseurs
  const urlFourn = `${API_BASE_URL}/fournisseurs?email=${encodeURIComponent(email)}&password=${encodeURIComponent(password)}`;
  const fournisseurs = await apiRequest(urlFourn, {}, "Erreur lors de la vérification fournisseur.");

  if (fournisseurs && fournisseurs.length > 0) {
    const fournisseur = fournisseurs[0];
    setCurrentUser(fournisseur); // Sauvegarde la session dans le localStorage
    return fournisseur;
  }

  //  Si aucun des deux ne correspond
  throw new Error("Identifiants incorrects. Veuillez réessayer.");
}
