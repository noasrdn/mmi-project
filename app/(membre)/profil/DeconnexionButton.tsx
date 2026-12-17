
"use client";

import { useState } from "react";
import { authClient } from "@/lib/auth-client";

export default function DeconnexionButton() {
  const [chargement, setChargement] = useState(false);
  const [erreur, setErreur] = useState("");

  async function handleDeconnexion() {
    setChargement(true);
    setErreur("");

    try {
      const { error } = await authClient.signOut();

      if (error) {
        setErreur("Impossible de se déconnecter. Réessaie.");
        setChargement(false);
        return;
      }

      window.location.href = "/connexion";
    } catch {
      setErreur("Une erreur est survenue.");
      setChargement(false);
    }
  }

  return (
    <div>
      <button
        type="button"
        onClick={handleDeconnexion}
        disabled={chargement}
        className="rounded-full border border-red-500 px-5 py-2 text-sm font-medium text-red-600 hover:bg-red-50 disabled:opacity-50"
      >
        {chargement ? "Déconnexion..." : "Déconnexion"}
      </button>

      {erreur && (
        <p className="mt-2 text-sm text-red-600" role="alert">
          {erreur}
        </p>
      )}
    </div>
  );
}
