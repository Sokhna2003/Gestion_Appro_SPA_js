import { pageHeader } from "../components/pageHeader.js";
import { renderTable } from "../components/table.js";
import { openModal, openConfirm } from "../components/modal.js";
import { showToast } from "../components/toast.js";
import { escapeHtml } from "../utils/html.js";
import { getCategories } from "../services/categorieService.js";
import { uploadProductImage } from "../services/cloudinaryService.js";
import {
  getProduits,
  createProduit,
  updateProduit,
  deleteProduit,
} from "../services/produitService.js";

function produitFormBody(produit, categories) {
  const optionsCategories = categories
    .map((cat) => {
      const selected = cat.id === produit?.categorieId ? "selected" : "";
      return `<option value="${escapeHtml(cat.id)}" ${selected}>${escapeHtml(cat.libelle)}</option>`;
    })
    .join("");

  const inputClass = "w-full rounded-2xl border border-slate-200 bg-white px-4 py-3 text-sm font-medium text-slate-800 outline-none transition focus:border-indigo-500 focus:ring-4 focus:ring-indigo-100";
  const labelClass = "mb-2 block text-xs font-extrabold uppercase tracking-[0.14em] text-slate-500";

  return `
    <div>
      <label class="${labelClass}" for="prodNom">Nom du produit *</label>
      <input class="${inputClass}" type="text" id="prodNom" value="${escapeHtml(produit?.nom || "")}" placeholder="ex: Clavier Sans Fil" autocomplete="off" />
      <!-- Message d'erreur sous le champ Nom -->
      <p id="err-prodNom" class="hidden text-xs font-bold text-rose-600 mt-1"></p>
    </div>
    <div>
      <label class="${labelClass}" for="prodRef">Référence *</label>
      <input class="${inputClass}" type="text" id="prodRef" value="${escapeHtml(produit?.reference || "")}" placeholder="ex: CLAV-99" autocomplete="off" />
      <!-- Message d'erreur sous le champ Référence -->
      <p id="err-prodRef" class="hidden text-xs font-bold text-rose-600 mt-1"></p>
    </div>
    <div>
      <label class="${labelClass}" for="prodCat">Catégorie *</label>
      <select class="${inputClass} appearance-none" id="prodCat">
        <option value="">-- Sélectionner une catégorie --</option>
        ${optionsCategories}
      </select>
      <!-- Message d'erreur sous le champ Catégorie -->
      <p id="err-prodCat" class="hidden text-xs font-bold text-rose-600 mt-1"></p>
    </div>
    <div class="grid grid-cols-2 gap-4">
      <div>
        <label class="${labelClass}" for="prodPA">Prix d'achat (€) *</label>
        <input class="${inputClass}" type="number" step="0.01" id="prodPA" value="${produit?.prixAchat ?? ""}" placeholder="0.00" />
        <!-- Message d'erreur sous le champ Prix d'achat -->
        <p id="err-prodPA" class="hidden text-xs font-bold text-rose-600 mt-1"></p>
      </div>
      <div>
        <label class="${labelClass}" for="prodPV">Prix de vente (€) *</label>
        <input class="${inputClass}" type="number" step="0.01" id="prodPV" value="${produit?.prixVente ?? ""}" placeholder="0.00" />
        <!-- Message d'erreur sous le champ Prix de vente -->
        <p id="err-prodPV" class="hidden text-xs font-bold text-rose-600 mt-1"></p>
      </div>
    </div>
    <div>
      <label class="${labelClass}" for="prodQte">Quantité en stock *</label>
      <input class="${inputClass}" type="number" id="prodQte" value="${produit?.quantite ?? ""}" placeholder="ex: 10" />
      <!-- Message d'erreur sous le champ Quantité -->
      <p id="err-prodQte" class="hidden text-xs font-bold text-rose-600 mt-1"></p>
    </div>
    <div>
      <label class="${labelClass}" for="prodImage">Illustration du produit (Optionnel)</label>
      <input class="${inputClass} file:mr-4 file:rounded-xl file:border-0 file:bg-indigo-50 file:px-3 file:py-1 file:text-xs file:font-bold file:text-indigo-700 hover:file:bg-indigo-100" type="file" id="prodImage" accept="image/*" />
      <p id="err-prodImage" class="hidden text-xs font-bold text-rose-600 mt-1"></p>
      ${produit?.imageUrl ? `<p class="mt-1 text-[11px] text-slate-400">Une image est déjà associée à cet article.</p>` : ""}
    </div>
  `;
}


function openProduitForm(produit = null, categories) {
  openModal({
    title: produit ? "Modifier le produit" : "Nouveau produit",
    icon: "fa-box",
    body: produitFormBody(produit, categories),
    confirmLabel: produit ? "Enregistrer" : "Créer",
    onConfirm: async (modal) => {
      const nom = modal.querySelector("#prodNom").value;
      const reference = modal.querySelector("#prodRef").value;
      const categorieId = modal.querySelector("#prodCat").value;
      const prixAchat = modal.querySelector("#prodPA").value;
      const prixVente = modal.querySelector("#prodPV").value;
      const quantite = modal.querySelector("#prodQte").value;
      const imageFileInput = modal.querySelector("#prodImage");

      // Réinitialisation complète des messages d'erreur à l'écran
      modal.querySelectorAll("p[id^='err-']").forEach(p => {
        p.textContent = "";
        p.classList.add("hidden");
      });

      // Variable témoin pour détecter s'il y a au moins une erreur

      let hasError = false;

      // Fonction utilitaire locale pour afficher l'erreur sous un champ précis
      const setError = (fieldId, errorMessage) => {
        const errorElement = modal.querySelector(`#err-${fieldId}`);
        if (errorElement) {
          errorElement.textContent = errorMessage;
          errorElement.classList.remove("hidden");
        }
        hasError = true;
      };

      // Bloc de vérifications des champs obligatoires
      if (!nom.trim()) setError("prodNom", "Le nom du produit est obligatoire.");
      if (!reference.trim()) setError("prodRef", "La référence est obligatoire.");
      if (!categorieId) setError("prodCat", "Veuillez sélectionner une catégorie.");
      if (!prixAchat) setError("prodPA", "Le prix d'achat est obligatoire.");
      if (!prixVente) setError("prodPV", "Le prix de vente est obligatoire.");
      if (!quantite) setError("prodQte", "La quantité en stock est obligatoire.");

      // Si au moins un champ est vide, on arrête le script ici (la modale reste ouverte)
      if (hasError) return false;

      try {
        let imageUrl = produit?.imageUrl || "";
        let imagePublicId = produit?.imagePublicId || "";

        // Téléversement vers Cloudinary si une image est sélectionnée
        if (imageFileInput && imageFileInput.files && imageFileInput.files.length > 0) {
          const file = imageFileInput.files[0];
          showToast("Téléversement de l'image sur Cloudinary...", "success");
          
          const uploadResult = await uploadProductImage(file);
          
          if (uploadResult) {
            imageUrl = uploadResult.imageUrl;
            imagePublicId = uploadResult.imagePublicId;
          }
        }

        const payload = { nom, reference, categorieId, prixAchat, prixVente, quantite, imageUrl, imagePublicId };

        // Sauvegarde finale
        if (produit) {
          await updateProduit(produit.id, payload);
          showToast("Produit modifié avec succès.");
        } else {
          await createProduit(payload);
          showToast("Produit créé avec succès.");
        }

        await renderProduitsPage();
        return true; 
      } catch (error) {
        // Si l'erreur provient de la taille/type de l'image (cloudinaryService)
        if (error.message.includes("image") || error.message.includes("Mo")) {
          setError("prodImage", error.message);
        } else {
          showToast(error.message, "error");
        }
        return false; 
      }
    },
  });
}


export async function renderProduitsPage() {
  const app = document.getElementById("app");
  const [produits, categories] = await Promise.all([getProduits(), getCategories()]);

  app.innerHTML = `
    <section>
      ${pageHeader({
        kicker: "Stock",
        title: "Produits",
        subtitle: "Gérez votre inventaire de produits et vos images Cloudinary.",
        actionLabel: "Nouveau produit",
        actionId: "addProduitBtn",
        actionIcon: "fa-plus",
      })}

      <article class="rounded-[2rem] border border-slate-200 bg-white p-6 shadow-sm">
        <div class="mb-5">
          <h2 class="text-xl font-black text-slate-950">Liste des articles</h2>
          <p class="text-sm text-slate-500">${produits.length} produit(s) en inventaire.</p>
        </div>

        ${renderTable({
          rows: produits,
          emptyMessage: "Aucun produit en stock.",
          columns: [
            { 
              label: "Visuel", 
              render: (p) => {
                const src = p.imageUrl || "https://placehold.co";
                return `<img src="${escapeHtml(src)}" alt="${escapeHtml(p.nom)}" class="h-10 w-10 rounded-xl border border-slate-100 object-cover shadow-sm" onerror="this.src='https://placehold.co'"/>`;
              } 
            },
            { label: "Réf", render: (p) => `<code class="rounded bg-slate-100 px-2 py-0.5 text-xs font-bold text-slate-700">${escapeHtml(p.reference)}</code>` },
            { label: "Nom", render: (p) => `<strong class="font-bold text-slate-950">${escapeHtml(p.nom)}</strong>` },
            { 
              label: "Catégorie", 
              render: (p) => {
                const cat = categories.find((c) => c.id === p.categorieId);
                return escapeHtml(cat ? cat.libelle : "Inconnue");
              }
            },
            { label: "P. Vente", render: (p) => `${Number(p.prixVente).toFixed(2)} €` },
            { 
              label: "Stock", 
              render: (p) => {
                const badgeColor = p.quantite <= 3 ? "bg-rose-50 text-rose-700 ring-rose-600/10" : "bg-emerald-50 text-emerald-700 ring-emerald-600/10";
                return `<span class="inline-flex items-center rounded-md px-2 py-1 text-xs font-medium ring-1 ring-inset ${badgeColor}">${p.quantite} u.</span>`;
              } 
            },
            {
              label: "Actions",
              render: (p) => `
                <div class="flex gap-2">
                  <button class="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-extrabold text-slate-700 transition hover:bg-slate-50" data-edit-prod="${escapeHtml(p.id)}">
                    <i class="fa-solid fa-pen"></i>
                  </button>
                  <button class="inline-flex items-center gap-1.5 rounded-xl bg-rose-600 px-2.5 py-1.5 text-xs font-extrabold text-white transition hover:bg-rose-700" data-delete-prod="${escapeHtml(p.id)}">
                    <i class="fa-solid fa-trash"></i>
                  </button>
                </div>
              `,
            },
          ],
        })}
      </article>
    </section>
  `;

  bindProduitEvents(produits, categories);
}

function bindProduitEvents(produits, categories) {
  document.getElementById("addProduitBtn").addEventListener("click", () => openProduitForm(null, categories));

  document.querySelectorAll("[data-edit-prod]").forEach((button) => {
    button.addEventListener("click", () => {
      const produit = produits.find((p) => p.id === button.dataset.editProd);
      if (produit) openProduitForm(produit, categories);
    });
  });

  document.querySelectorAll("[data-delete-prod]").forEach((button) => {
    button.addEventListener("click", () => {
      const id = button.dataset.deleteProd;
      
      openConfirm({
        message: "Voulez-vous vraiment supprimer définitivement ce produit de l'inventaire ?",
        onConfirm: async () => {
          try {
            await deleteProduit(id);
            showToast("Produit supprimé de l'inventaire.");
            await renderProduitsPage();
          } catch (error) {
            showToast(error.message, "error");
          }
        },
      });
    });
  });
}

export { renderProduitsPage as renderProductsPage };
