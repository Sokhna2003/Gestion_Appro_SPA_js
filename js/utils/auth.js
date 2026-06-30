
// Stocke l'utilisateur en cours dans le navigateur
export function setCurrentUser(user) {
  localStorage.setItem("currentUser", JSON.stringify(user));
}

// Récupère l'utilisateur actuellement connecté
export function getCurrentUser() {
  const user = localStorage.getItem("currentUser");
  return user ? JSON.parse(user) : null;
}

// Déconnecte l'utilisateur
export function logout() {
  localStorage.removeItem("currentUser");
}

// Vérifie si l'utilisateur connecté est un Admin
export function isAdmin() {
  const user = getCurrentUser();
  return user?.role === "admin";
}
