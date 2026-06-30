import { getCurrentUser } from "../utils/auth.js";
import { escapeHtml } from "../utils/html.js";

export function renderNavbar() {
  const user = getCurrentUser();
  const completName = user ? `${user.prenom} ${user.nom}` : "Utilisateur";

  return `
    <header class="fixed inset-x-0 top-0 z-20 flex h-16 items-center justify-between border-b border-slate-200 bg-white/90 px-4 backdrop-blur lg:left-72">
      <div class="flex items-center gap-3">
        <button id="sidebarToggle" class="flex h-10 w-10 items-center justify-center rounded-xl border border-slate-200 bg-white text-slate-600 transition hover:bg-slate-50 lg:hidden" aria-label="Ouvrir le menu">
          <i class="fa-solid fa-bars"></i>
        </button>
        <div class="flex items-center gap-2 text-sm font-bold text-slate-500">
          <i class="fa-solid fa-house text-slate-400"></i>
          <span id="navbarTitle">Catégories</span>
        </div>
      </div>

      <!-- Zone Profil avec Menu Déroulant -->
      <div class="relative">
        <!-- Bouton Avatar cliquable -->
        <button id="avatarBtn" class="flex h-10 w-10 items-center justify-center rounded-full bg-slate-100 text-slate-500 border border-slate-200 transition hover:bg-slate-200 outline-none">
          <i class="fa-solid fa-user"></i>
        </button>

        <!-- Menu déroulant (Dropdown) caché par défaut -->
        <div id="userDropdown" class="hidden absolute right-0 mt-2 w-56 rounded-2xl border border-slate-200 bg-white p-4 shadow-xl z-50 animate-in fade-in slide-in-from-top-1 duration-100">
          <div class="mb-3 border-b border-slate-100 pb-2.5">
            <p class="text-xs font-extrabold uppercase tracking-wider text-slate-400">Connecté en tant que</p>
            <p class="mt-0.5 text-sm font-black text-slate-950 truncate">${escapeHtml(completName)}</p>
            <p class="text-[11px] font-bold text-indigo-600 uppercase tracking-tight mt-0.5">${escapeHtml(user?.role || "")}</p>
          </div>
          
          <button id="logoutBtn" class="flex w-full items-center gap-2 rounded-xl bg-rose-50 px-3 py-2 text-left text-xs font-black text-rose-600 transition hover:bg-rose-100">
            <i class="fa-solid fa-power-off"></i>
            <span>Se déconnecter</span>
          </button>
        </div>
      </div>
    </header>
  `;
}
