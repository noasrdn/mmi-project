"use client";

import { useActionState } from "react";
import type { Domaine } from "@/lib/data";
import { soumettreProjet, type EtatFormulaire } from "./actions";

export default function Formulaire({ domaines }: { domaines: Domaine[] }) {
  const [etat, action, enCours] = useActionState<EtatFormulaire, FormData>(
    soumettreProjet,
    {},
  );
  const erreurs = etat.erreurs ?? {};
  const v = etat.valeurs ?? {};

  return (
    <form action={action} noValidate>
      <div>
        <label htmlFor="titre">Titre</label>
        <input id="titre" name="titre" required defaultValue={v.titre} />
        {erreurs.titre && <p role="alert">{erreurs.titre[0]}</p>}
      </div>

      <div>
        <label htmlFor="description">Description (500 caractères max)</label>
        <textarea
          id="description"
          name="description"
          required
          minLength={20}
          maxLength={500}
          defaultValue={v.description}
        />
        {erreurs.description && <p role="alert">{erreurs.description[0]}</p>}
      </div>

      <div>
        <label htmlFor="domaineId">Domaine</label>
        <select
          id="domaineId"
          name="domaineId"
          required
          defaultValue={v.domaineId ?? ""}
        >
          <option value="">Choisir…</option>
          {domaines.map((d) => (
            <option key={d.id} value={d.id}>
              {d.nom}
            </option>
          ))}
        </select>
        {erreurs.domaineId && <p role="alert">{erreurs.domaineId[0]}</p>}
      </div>

      <div>
        <label htmlFor="annee">Année</label>
        <input
          id="annee"
          name="annee"
          type="number"
          required
          min={2000}
          max={new Date().getFullYear()}
          inputMode="numeric"
          defaultValue={v.annee ?? new Date().getFullYear()}
        />
        {erreurs.annee && <p role="alert">{erreurs.annee[0]}</p>}
      </div>

      <div>
        <label htmlFor="lienDemo">Lien démo</label>
        <input
          id="lienDemo"
          name="lienDemo"
          type="url"
          defaultValue={v.lienDemo}
        />
        {erreurs.lienDemo && <p role="alert">{erreurs.lienDemo[0]}</p>}
      </div>

      <div>
        <label htmlFor="lienCode">Lien code</label>
        <input
          id="lienCode"
          name="lienCode"
          type="url"
          defaultValue={v.lienCode}
        />
        {erreurs.lienCode && <p role="alert">{erreurs.lienCode[0]}</p>}
      </div>

      <div>
        <label>
          <input
            type="checkbox"
            name="commentairesActifs"
            defaultChecked={etat.valeurs ? v.commentairesActifs === "on" : true}
          />
          Autoriser les commentaires
        </label>
        {erreurs.commentairesActifs && (
          <p role="alert">{erreurs.commentairesActifs[0]}</p>
        )}
      </div>

      <button type="submit" disabled={enCours}>
        {enCours ? "Publication…" : "Publier"}
      </button>
    </form>
  );
}
