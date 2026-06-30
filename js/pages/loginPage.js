/**
 * @file loginPage.js
 * @description Gère l'affichage graphique et la soumission du formulaire de connexion.
 */

import { showToast } from "../components/toast.js";
import { loginUser } from "../services/authService.js";

//  Affiche l'écran de connexion complet
export function renderLoginPage() {
  const app = document.getElementById("app");

  // Masque la sidebar et la navbar au chargement de la page de connexion
  const sidebarRoot = document.getElementById("sidebarRoot");
  const navbarRoot = document.getElementById("navbarRoot");
  if (sidebarRoot) sidebarRoot.classList.add("hidden");
  if (navbarRoot) navbarRoot.classList.add("hidden");

  // Structure visuelle moderne et centrée
  app.innerHTML = `
    <div class="grid min-h-[75vh] place-items-center p-4">
      <div class="w-full max-w-md rounded-[2rem] border border-slate-200 bg-white p-8 shadow-xl">
        
        <div class="mb-8 text-center">
          <div class="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-gradient-to-br from-indigo-600 to-cyan-500 text-xl font-black text-white shadow-lg">
            <i class="fa-solid fa-layer-group"></i>
          </div>
          <h1 class="mt-4 text-2xl font-black text-slate-950">Gestion Appro</h1>
          <p class="mt-1 text-sm text-slate-500">Connectez-vous pour accéder à votre espace.</p>
        </div>

        <form id="loginForm" class="grid gap-4">
          <div>
            <label class="mb-2 block text-xs font-extrabold uppercase tracking-[0.14em] text-slate-500" for="loginEmail">Adresse e-mail</label>
            <input class="w-full rounded-2xl border border-slate-200 bg-white px-4 py-3 text-sm font-medium text-slate-800 outline-none transition focus:border-indigo-500 focus:ring-4 focus:ring-indigo-100" type="email" id="loginEmail" placeholder="ex: admin@appro.fr" autocomplete="username" />
            <p id="err-loginEmail" class="hidden text-xs font-bold text-rose-600 mt-1"></p>
          </div>

          <div>
            <label class="mb-2 block text-xs font-extrabold uppercase tracking-[0.14em] text-slate-500" for="loginPassword">Mot de passe</label>
            <input class="w-full rounded-2xl border border-slate-200 bg-white px-4 py-3 text-sm font-medium text-slate-800 outline-none transition focus:border-indigo-500 focus:ring-4 focus:ring-indigo-100" type="password" id="loginPassword" placeholder="••••••••" autocomplete="current-password" />
            <p id="err-loginPassword" class="hidden text-xs font-bold text-rose-600 mt-1"></p>
          </div>

          <button type="submit" class="mt-2 w-full rounded-2xl bg-indigo-600 py-3.5 text-sm font-black text-white shadow-lg shadow-indigo-200 transition hover:bg-indigo-700">
            Se connecter
          </button>
        </form>

      </div>
    </div>
  `;

  // Écouteur d'événement pour intercepter la soumission
  document.getElementById("loginForm").addEventListener("submit", async (e) => {
    e.preventDefault();

    const email = document.getElementById("loginEmail").value;
    const password = document.getElementById("loginPassword").value;

    // Réinitialisation des messages d'erreur
    document.getElementById("err-loginEmail").classList.add("hidden");
    document.getElementById("err-loginPassword").classList.add("hidden");

    let hasError = false;

    // Validation locale des champs vides
    if (!email.trim()) {
      const errEmail = document.getElementById("err-loginEmail");
      errEmail.textContent = "L'adresse e-mail est obligatoire.";
      errEmail.classList.remove("hidden");
      hasError = true;
    }
    if (!password) {
      const errPass = document.getElementById("err-loginPassword");
      errPass.textContent = "Le mot de passe est obligatoire.";
      errPass.classList.remove("hidden");
      hasError = true;
    }

    if (hasError) return;

    try {
      // Tentative de connexion via le service
      const user = await loginUser(email, password);
      showToast(`Ravi de vous revoir, ${user.prenom} !`, "success");

      // Réaffiche la sidebar et la navbar pour l'application
      if (sidebarRoot) sidebarRoot.classList.remove("hidden");
      if (navbarRoot) navbarRoot.classList.remove("hidden");

      // Force le rechargement complet de la mise en page globale pour recalculer les rôles
      window.location.reload();
    } catch (error) {
      showToast(error.message, "error");
    }
  });
}
