// js/components/sidebar.js
import { getCurrentUser } from "../utils/auth.js";

export function renderSidebar() {
  const user = getCurrentUser();
  
  // Tableau de navigation de base (vide)
  let links = [];

  if (user?.role === "admin") {
    // L'admin voit TOUT
    links = [
      { page: "categories", label: "Catégories", icon: "fa-tags" },
      { page: "produits", label: "Produits", icon: "fa-box" },
      { page: "fournisseurs", label: "Fournisseurs", icon: "fa-truck" }
    ];
  } else if (user?.role === "fournisseur") {
    // Le fournisseur ne voit QUE les produits
    links = [
      { page: "produits", label: "Produits", icon: "fa-box" }
    ];
  }

  const items = links.map((link) => `
    <button class="nav-link flex items-center gap-3 rounded-2xl px-4 py-3 text-left text-sm font-semibold text-slate-600 transition hover:bg-slate-100 hover:text-slate-950" data-page="${link.page}">
      <i class="fa-solid ${link.icon} w-5 text-center"></i>
      <span>${link.label}</span>
    </button>
  `).join("");

  return `
    <aside id="sidebar" class="fixed inset-y-0 left-0 z-40 w-72 -translate-x-full border-r border-slate-200 bg-white transition-transform duration-300 lg:translate-x-0">
      <div class="flex items-center gap-3 px-5 py-5">
        <div class="flex h-12 w-12 items-center justify-center rounded-2xl bg-gradient-to-br from-indigo-600 to-cyan-500 text-sm font-black text-white shadow-lg">
          <i class="fa-solid fa-layer-group"></i>
        </div>
        <div>
          <h1 class="text-lg font-extrabold text-slate-950">Gestion Appro</h1>
          <p class="text-xs text-indigo-600 font-bold uppercase tracking-wider">${user?.role || "Visiteur"}</p>
        </div>
      </div>
      <nav class="grid gap-2 px-4 pb-4">${items}</nav>
    </aside>
    <div id="sidebarOverlay" class="fixed inset-0 z-30 hidden bg-slate-950/40 backdrop-blur-sm lg:hidden"></div>
  `;
}
