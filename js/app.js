import { renderSidebar } from "./components/sidebar.js";
import { renderNavbar } from "./components/navbar.js";
import { navigate } from "./router.js";
import { getCurrentUser, logout } from "./utils/auth.js"; 
import { renderLoginPage } from "./pages/loginPage.js";



function mountLayout() {
  // Injecte les structures HTML fixes
  document.getElementById("sidebarRoot").innerHTML = renderSidebar();
  document.getElementById("navbarRoot").innerHTML = renderNavbar();

  const avatarBtn = document.getElementById("avatarBtn");
  const userDropdown = document.getElementById("userDropdown");

  //  Gestion de l'ouverture et fermeture du volet Dropdown au clic sur l'avatar
  if (avatarBtn && userDropdown) {
    avatarBtn.addEventListener("click", (event) => {
      event.stopPropagation(); // Empêche le clic de fermer immédiatement le menu
      userDropdown.classList.toggle("hidden");
    });

    // Ferme automatiquement le menu si on clique n'importe où ailleurs à l'écran
    document.addEventListener("click", (event) => {
      if (!userDropdown.classList.contains("hidden") && !userDropdown.contains(event.target)) {
        userDropdown.classList.add("hidden");
      }
    });
  }

  // Délégation d'événement pour le bouton Déconnexion
  document.addEventListener("click", (event) => {
    // On cherche si le clic provient du bouton ou de son icône/texte à l'intérieur
    const logoutBtn = event.target.closest("#logoutBtn");
    
    if (logoutBtn) {
      event.preventDefault();
      logout(); // Supprime l'utilisateur de la session (localStorage)
      window.location.reload(); // Redémarre proprement l'application
    }
  });
}



function initSidebar() {
  const sidebar = document.getElementById("sidebar");
  const overlay = document.getElementById("sidebarOverlay");
  const toggle = document.getElementById("sidebarToggle");

  const close = () => {
    sidebar.classList.add("-translate-x-full");
    overlay.classList.add("hidden");
  };

  toggle.addEventListener("click", () => {
    sidebar.classList.remove("-translate-x-full");
    overlay.classList.remove("hidden");
  });

  overlay.addEventListener("click", close);

  return { close };
}

function initNavigation(sidebar) {
  document.querySelectorAll("[data-page]").forEach((button) => {
    button.addEventListener("click", async () => {
      await navigate(button.dataset.page);
      if (window.innerWidth < 1024) sidebar.close();
    });
  });
}

function startApp() {
  const user = getCurrentUser();
  // SI L'UTILISATEUR N'EST PAS CONNECTÉ 
  if (!user) {
    renderLoginPage(); // On affiche uniquement l'écran de connexion
    return; // On arrête l'exécution du reste du site
  }
  // SI L'UTILISATEUR EST CONNECTÉ
  mountLayout();
  const sidebar = initSidebar();
  initNavigation(sidebar);
  // Redirection par défaut selon le rôle pour le confort utilisateur
  if (user.role === "admin") {
    navigate("categories");
  } else {
    navigate("produits");
  }
}
  
startApp();