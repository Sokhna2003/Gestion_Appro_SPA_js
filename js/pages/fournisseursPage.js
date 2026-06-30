// js/pages/fournisseursPage.js
import { pageHeader } from "../components/pageHeader.js";
import { renderTable } from "../components/table.js";
import { openModal } from "../components/modal.js";
import { showToast } from "../components/toast.js";
import { escapeHtml } from "../utils/html.js";
import { getFournisseurs, createFournisseur } from "../services/fournisseurService.js";

function fournisseurFormBody() {
  const inputClass = "w-full rounded-2xl border border-slate-200 bg-white px-4 py-3 text-sm font-medium text-slate-800 outline-none transition focus:border-indigo-500 focus:ring-4 focus:ring-indigo-100";
  const labelClass = "mb-1 block text-xs font-extrabold uppercase tracking-[0.14em] text-slate-500 mt-3";

  return `
    <div>
      <label class="${labelClass}">Nom *</label>
      <input class="${inputClass}" type="text" id="fournNom" placeholder="ex: Martin" />
      <p id="err-fournNom" class="hidden text-xs font-bold text-rose-600 mt-1"></p>
    </div>
    <div>
      <label class="${labelClass}">Prénom *</label>
      <input class="${inputClass}" type="text" id="fournPrenom" placeholder="ex: Paul" />
      <p id="err-fournPrenom" class="hidden text-xs font-bold text-rose-600 mt-1"></p>
    </div>
    <div>
      <label class="${labelClass}">Téléphone *</label>
      <input class="${inputClass}" type="text" id="fournTel" placeholder="ex: 0601020304" />
      <p id="err-fournTel" class="hidden text-xs font-bold text-rose-600 mt-1"></p>
    </div>
    <div>
      <label class="${labelClass}">Email *</label>
      <input class="${inputClass}" type="email" id="fournEmail" placeholder="ex: paul@fourn.com" />
      <p id="err-fournEmail" class="hidden text-xs font-bold text-rose-600 mt-1"></p>
    </div>
    <div>
      <label class="${labelClass}">Mot de passe de connexion *</label>
      <input class="${inputClass}" type="password" id="fournPassword" placeholder="••••••••" />
      <p id="err-fournPassword" class="hidden text-xs font-bold text-rose-600 mt-1"></p>
    </div>
  `;
}

export async function renderFournisseursPage() {
  const app = document.getElementById("app");
  const fournisseurs = await getFournisseurs();

  app.innerHTML = `
    <section>
      ${pageHeader({
        kicker: "Administration",
        title: "Fournisseurs",
        subtitle: "Ajoutez et gérez les comptes d'accès de vos fournisseurs partenaires.",
        actionLabel: "Ajouter un fournisseur",
        actionId: "addFournBtn",
        actionIcon: "fa-user-plus"
      })}

      <article class="rounded-[2rem] border border-slate-200 bg-white p-6 shadow-sm">
        ${renderTable({
          rows: fournisseurs,
          emptyMessage: "Aucun fournisseur enregistré.",
          columns: [
            { label: "Nom complet", render: (f) => `<span class="font-bold text-slate-950">${escapeHtml(f.prenom)} ${escapeHtml(f.nom)}</span>` },
            { label: "Téléphone", render: (f) => escapeHtml(f.telephone) },
            { label: "Email", render: (f) => `<span class="text-indigo-600 font-medium">${escapeHtml(f.email)}</span>` }
          ]
        })}
      </article>
    </section>
  `;

  document.getElementById("addFournBtn").addEventListener("click", openFournisseurForm);
}

function openFournisseurForm() {
  openModal({
    title: "Ajouter un fournisseur",
    icon: "fa-truck",
    body: fournisseurFormBody(),
    confirmLabel: "Créer le compte",
    onConfirm: async (modal) => {
      const nom = modal.querySelector("#fournNom").value;
      const prenom = modal.querySelector("#fournPrenom").value;
      const telephone = modal.querySelector("#fournTel").value;
      const email = modal.querySelector("#fournEmail").value;
      const password = modal.querySelector("#fournPassword").value;

      let hasError = false;
      const setError = (id, msg) => {
        const el = modal.querySelector(`#err-${id}`);
        if(el) { el.textContent = msg; el.classList.remove("hidden"); }
        hasError = true;
      };

      if (!nom.trim()) setError("fournNom", "Le nom est obligatoire.");
      if (!prenom.trim()) setError("fournPrenom", "Le prénom est obligatoire.");
      if (!telephone.trim()) setError("fournTel", "Le téléphone est obligatoire.");
      if (!email.trim()) setError("fournEmail", "L'email est obligatoire.");
      if (!password) setError("fournPassword", "Le mot de passe est obligatoire.");

      if (hasError) return false;

      try {
        await createFournisseur({ nom, prenom, telephone, email, password });
        showToast("Compte fournisseur créé avec succès.");
        await renderFournisseursPage();
        return true;
      } catch (e) {
        showToast(e.message, "error");
        return false;
      }
    }
  });
}
