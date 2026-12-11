"use client";

import { startTransition, useActionState, useEffect, useRef, useState } from "react";
import { FaCamera, FaXmark } from "react-icons/fa6";
import { infosReseaux } from "@/components/IconesReseaux";
import type { Utilisateur } from "@/lib/data";
import { reseaux } from "@/lib/reseaux";
import { TAILLE_MAX_IMAGE, type ProfilActionState } from "@/lib/schemas";
import { modifierProfil } from "./actions";

const champ =
  "w-full rounded-xl border border-black/20 bg-background px-4 py-2.5 outline-none transition " +
  "focus:border-violet-500 focus:ring-4 focus:ring-violet-100 dark:border-white/20 dark:focus:ring-violet-900 " +
  "aria-[invalid=true]:border-red-500";
const etiquette = "mb-1.5 block text-sm font-semibold";
const erreur = "mt-1.5 text-sm text-red-600";

type ChampImage = "photo" | "banniere";

export default function ModifierProfil({ utilisateur }: { utilisateur: Utilisateur }) {
  const dialogue = useRef<HTMLDialogElement>(null);
  const [etat, envoyer, enCours] = useActionState<ProfilActionState, FormData>(
    modifierProfil,
    {},
  );

  // Chaque ouverture repart des valeurs enregistrées (nouvelle clé = formulaire remis à zéro)
  const [cle, setCle] = useState(0);
  const [apercus, setApercus] = useState<Partial<Record<ChampImage, string>>>({});
  const [retirees, setRetirees] = useState<Partial<Record<ChampImage, boolean>>>({});
  const [erreursImage, setErreursImage] = useState<Partial<Record<ChampImage, string>>>({});
  const [bio, setBio] = useState(utilisateur.bio ?? "");
  // Ouverture (clé) lors du dernier envoi : les erreurs d'une ouverture précédente sont masquées
  const [cleEnvoi, setCleEnvoi] = useState(-1);
  const erreurs = cleEnvoi === cle ? etat.errors : undefined;

  // Ferme la fenêtre après un enregistrement réussi
  useEffect(() => {
    if (etat.envoi) dialogue.current?.close();
  }, [etat.envoi]);

  function ouvrir() {
    setCle((c) => c + 1);
    setBio(utilisateur.bio ?? "");
    setRetirees({});
    setErreursImage({});
    dialogue.current?.showModal();
  }

  // À la fermeture, on libère les aperçus créés pour les images choisies
  function nettoyer() {
    Object.values(apercus).forEach((url) => url && URL.revokeObjectURL(url));
    setApercus({});
  }

  function choisirImage(champImage: ChampImage, input: HTMLInputElement) {
    const fichier = input.files?.[0];
    if (apercus[champImage]) URL.revokeObjectURL(apercus[champImage]);

    if (fichier && fichier.size > TAILLE_MAX_IMAGE) {
      input.value = "";
      setApercus((a) => ({ ...a, [champImage]: undefined }));
      setErreursImage((e) => ({ ...e, [champImage]: "L'image ne doit pas dépasser 5 Mo." }));
      return;
    }

    setErreursImage((e) => ({ ...e, [champImage]: undefined }));
    setRetirees((r) => ({ ...r, [champImage]: false }));
    setApercus((a) => ({
      ...a,
      [champImage]: fichier ? URL.createObjectURL(fichier) : undefined,
    }));
  }

  function retirerImage(champImage: ChampImage) {
    const input = document.getElementById(`champ-${champImage}`) as HTMLInputElement | null;
    if (input) input.value = "";
    if (apercus[champImage]) URL.revokeObjectURL(apercus[champImage]);
    setApercus((a) => ({ ...a, [champImage]: undefined }));
    setRetirees((r) => ({ ...r, [champImage]: true }));
  }

  // Image à afficher : nouvel aperçu, sinon l'image actuelle (sauf si retirée)
  const image = (champImage: ChampImage) =>
    apercus[champImage] ?? (retirees[champImage] ? undefined : utilisateur[champImage]);
  const erreurImage = (champImage: ChampImage) =>
    erreursImage[champImage] ?? erreurs?.[champImage]?.[0];

  // Envoi sans remise à zéro automatique du formulaire (les saisies restent en cas d'erreur)
  function soumettre(evenement: React.FormEvent<HTMLFormElement>) {
    evenement.preventDefault();
    const donnees = new FormData(evenement.currentTarget);
    setCleEnvoi(cle);
    startTransition(() => envoyer(donnees));
  }

  const photo = image("photo");
  const banniere = image("banniere");

  return (
    <>
      <button
        type="button"
        onClick={ouvrir}
        className="rounded-full border px-5 py-2 text-sm font-medium"
      >
        Modifier mon profil
      </button>

      <dialog
        ref={dialogue}
        onClose={nettoyer}
        aria-labelledby="titre-modifier-profil"
        className="m-auto w-[calc(100%-2rem)] max-w-xl rounded-2xl bg-background p-0 text-foreground shadow-2xl backdrop:bg-black/60 backdrop:backdrop-blur-sm"
      >
        <form key={cle} onSubmit={soumettre} noValidate>
          <div className="flex items-center justify-between border-b border-black/10 px-6 py-4 dark:border-white/10">
            <h2 id="titre-modifier-profil" className="text-lg font-bold">
              Modifier mon profil
            </h2>
            <button
              type="button"
              onClick={() => dialogue.current?.close()}
              aria-label="Fermer"
              className="rounded-full p-2 transition hover:bg-black/5 dark:hover:bg-white/10"
            >
              <FaXmark aria-hidden className="size-5" />
            </button>
          </div>

          <div className="max-h-[70vh] space-y-6 overflow-y-auto px-6 py-6">
            {/* ----- Bannière + photo ----- */}
            <fieldset>
              <legend className={etiquette}>Bannière et photo de profil</legend>

              <div className="relative">
                <div className="relative flex h-32 items-center justify-center overflow-hidden rounded-xl border border-black/10 bg-black/5 text-sm opacity-90 dark:border-white/10 dark:bg-white/5">
                  {banniere ? (
                    // eslint-disable-next-line @next/next/no-img-element -- aperçu local (blob:)
                    <img src={banniere} alt="" className="absolute inset-0 size-full object-cover" />
                  ) : (
                    <span className="opacity-60">Aucune bannière</span>
                  )}
                  <div className="absolute right-2 top-2 flex gap-2">
                    <label
                      htmlFor="champ-banniere"
                      className="flex cursor-pointer items-center gap-1.5 rounded-full bg-black/60 px-3 py-1.5 text-xs font-medium text-white backdrop-blur transition hover:bg-black/80 has-[:focus-visible]:outline-2"
                    >
                      <FaCamera aria-hidden /> Changer la bannière
                    </label>
                    {banniere && (
                      <button
                        type="button"
                        onClick={() => retirerImage("banniere")}
                        className="rounded-full bg-black/60 px-3 py-1.5 text-xs font-medium text-white backdrop-blur transition hover:bg-black/80"
                      >
                        Retirer
                      </button>
                    )}
                  </div>
                </div>

                {/* Photo, posée sur le bas de la bannière comme sur le profil */}
                <div className="-mt-10 ml-4 flex items-end gap-3">
                  <div className="relative flex size-20 shrink-0 items-center justify-center overflow-hidden rounded-full border-4 border-background bg-background text-xl font-bold outline outline-1 outline-black/10 dark:outline-white/10">
                    {photo ? (
                      // eslint-disable-next-line @next/next/no-img-element -- aperçu local (blob:)
                      <img src={photo} alt="" className="absolute inset-0 size-full object-cover" />
                    ) : (
                      <span aria-hidden>
                        {utilisateur.prenom[0]}
                        {utilisateur.nom[0]}
                      </span>
                    )}
                  </div>
                  <div className="flex gap-2 pb-1">
                    <label
                      htmlFor="champ-photo"
                      className="flex cursor-pointer items-center gap-1.5 rounded-full border px-3 py-1.5 text-xs font-medium transition hover:bg-black/5 dark:hover:bg-white/10"
                    >
                      <FaCamera aria-hidden /> Changer la photo
                    </label>
                    {photo && (
                      <button
                        type="button"
                        onClick={() => retirerImage("photo")}
                        className="rounded-full border px-3 py-1.5 text-xs font-medium transition hover:bg-black/5 dark:hover:bg-white/10"
                      >
                        Retirer
                      </button>
                    )}
                  </div>
                </div>
              </div>

              {/* Champs fichiers réels (masqués, déclenchés par les boutons ci-dessus) */}
              {(["banniere", "photo"] as const).map((champImage) => (
                <input
                  key={champImage}
                  id={`champ-${champImage}`}
                  name={champImage}
                  type="file"
                  accept="image/jpeg,image/png,image/webp,image/gif"
                  onChange={(e) => choisirImage(champImage, e.currentTarget)}
                  className="sr-only"
                  aria-label={champImage === "photo" ? "Photo de profil" : "Bannière"}
                />
              ))}
              {retirees.photo && <input type="hidden" name="supprimer-photo" value="on" />}
              {retirees.banniere && <input type="hidden" name="supprimer-banniere" value="on" />}

              <p className="mt-3 text-xs opacity-60">JPG, PNG, WebP ou GIF · 5 Mo maximum par image.</p>
              {erreurImage("banniere") && (
                <p className={erreur} role="alert">Bannière : {erreurImage("banniere")}</p>
              )}
              {erreurImage("photo") && (
                <p className={erreur} role="alert">Photo : {erreurImage("photo")}</p>
              )}
            </fieldset>

            {/* ----- Bio ----- */}
            <div>
              <label htmlFor="champ-bio" className={etiquette}>
                Bio <span className="font-normal opacity-60">(facultatif)</span>
              </label>
              <textarea
                id="champ-bio"
                name="bio"
                rows={3}
                maxLength={160}
                value={bio}
                onChange={(e) => setBio(e.target.value)}
                placeholder="Quelques mots sur toi, ce que tu aimes créer…"
                aria-invalid={Boolean(erreurs?.bio)}
                aria-describedby="compteur-bio"
                className={`${champ} resize-none`}
              />
              <p id="compteur-bio" className="mt-1 text-right text-xs opacity-60">
                {bio.length}/160
              </p>
              {erreurs?.bio && <p className={erreur}>{erreurs.bio[0]}</p>}
            </div>

            {/* ----- Réseaux sociaux ----- */}
            <fieldset className="space-y-3">
              <legend className={etiquette}>Réseaux sociaux</legend>
              <p className="-mt-1 text-xs opacity-60">
                Seuls les liens remplis apparaissent sur ton profil.
              </p>
              {reseaux.map((reseau) => {
                const { nom, Icone, exemple } = infosReseaux[reseau];
                const message = erreurs?.[reseau]?.[0];
                return (
                  <div key={reseau}>
                    <div className="relative">
                      <Icone
                        aria-hidden
                        className="pointer-events-none absolute left-4 top-1/2 size-4 -translate-y-1/2 opacity-60"
                      />
                      <input
                        id={`champ-${reseau}`}
                        name={reseau}
                        type="url"
                        inputMode="url"
                        defaultValue={utilisateur.reseaux[reseau] ?? ""}
                        placeholder={exemple}
                        aria-label={nom}
                        aria-invalid={Boolean(message)}
                        aria-describedby={message ? `erreur-${reseau}` : undefined}
                        className={`${champ} pl-11`}
                      />
                    </div>
                    {message && (
                      <p id={`erreur-${reseau}`} className={erreur}>
                        {message}
                      </p>
                    )}
                  </div>
                );
              })}
            </fieldset>
          </div>

          <div className="flex justify-end gap-3 border-t border-black/10 px-6 py-4 dark:border-white/10">
            <button
              type="button"
              onClick={() => dialogue.current?.close()}
              className="rounded-full border px-5 py-2 text-sm font-medium"
            >
              Annuler
            </button>
            <button
              type="submit"
              disabled={enCours}
              className="rounded-full bg-foreground px-5 py-2 text-sm font-medium text-background transition-opacity hover:opacity-80 disabled:opacity-50"
            >
              {enCours ? "Enregistrement…" : "Enregistrer"}
            </button>
          </div>
        </form>
      </dialog>
    </>
  );
}
