"use client";

import { useActionState } from "react";
import { submitProject } from "./actions";
import type { ProjectActionState } from "@/lib/schemas";

const initialState: ProjectActionState = {};

// Style commun à tous les champs (modifiable à un seul endroit)
const champ =
  "w-full rounded-xl border border-stone-300 bg-white px-4 py-2.5 text-stone-900 " +
  "placeholder:text-stone-400 outline-none transition " +
  "focus:border-violet-500 focus:ring-4 focus:ring-violet-100 " +
  "aria-[invalid=true]:border-red-500 aria-[invalid=true]:ring-4 aria-[invalid=true]:ring-red-100";

const etiquette = "mb-1.5 block text-sm font-semibold text-stone-800";
const erreur = "mt-1.5 text-sm text-red-700";

export default function FormulaireSoumission() {
  const [state, formAction, pending] = useActionState(
    submitProject,
    initialState,
  );
  const currentYear = new Date().getFullYear();

  return (
    <main className="min-h-screen bg-stone-50 px-6 py-14 text-stone-900">
      <div className="mx-auto w-full max-w-2xl">
        <p className="text-sm font-semibold uppercase tracking-widest text-violet-600">
          Partage ton travail
        </p>
        <h1 className="mt-2 text-4xl font-bold tracking-tight">
          Soumettre un projet
        </h1>
        <p className="mt-3 text-stone-600">
          Montre ce que tu as créé et recueille des retours. Les champs marqués
          d’un <span className="text-rose-600">*</span> sont obligatoires.
        </p>

        <form
          action={formAction}
          className="mt-10 space-y-6 rounded-2xl border border-stone-200 bg-white p-6 shadow-sm sm:p-8"
        >
          <div>
            <label htmlFor="title" className={etiquette}>
              Titre <span className="text-rose-600">*</span>
            </label>
            <input
              id="title"
              name="title"
              required
              maxLength={100}
              placeholder="Le nom de ton projet"
              aria-invalid={Boolean(state.errors?.title)}
              aria-describedby={state.errors?.title ? "title-error" : undefined}
              className={champ}
            />
            {state.errors?.title && (
              <p id="title-error" className={erreur}>
                {state.errors.title}
              </p>
            )}
          </div>

          <div>
            <label htmlFor="description" className={etiquette}>
              Description <span className="text-rose-600">*</span>{" "}
              <span className="font-normal text-stone-500">
                (500 caractères maximum)
              </span>
            </label>
            <textarea
              id="description"
              name="description"
              required
              minLength={20}
              maxLength={500}
              rows={5}
              placeholder="De quoi s’agit-il ? Quels outils as-tu utilisés ?"
              aria-invalid={Boolean(state.errors?.description)}
              aria-describedby={
                state.errors?.description ? "description-error" : undefined
              }
              className={`${champ} resize-y`}
            />
            {state.errors?.description && (
              <p id="description-error" className={erreur}>
                {state.errors.description}
              </p>
            )}
          </div>

          <div className="grid gap-6 sm:grid-cols-2">
            <div>
              <label htmlFor="year" className={etiquette}>
                Année <span className="text-rose-600">*</span>
              </label>
              <input
                id="year"
                name="year"
                type="number"
                required
                min={2000}
                max={currentYear + 1}
                defaultValue={currentYear}
                aria-invalid={Boolean(state.errors?.year)}
                aria-describedby={state.errors?.year ? "year-error" : undefined}
                className={champ}
              />
              {state.errors?.year && (
                <p id="year-error" className={erreur}>
                  {state.errors.year}
                </p>
              )}
            </div>

            <div>
              <label htmlFor="domain" className={etiquette}>
                Domaine <span className="text-rose-600">*</span>
              </label>
              <select
                id="domain"
                name="domain"
                required
                defaultValue=""
                aria-invalid={Boolean(state.errors?.domain)}
                aria-describedby={
                  state.errors?.domain ? "domain-error" : undefined
                }
                className={champ}
              >
                <option value="" disabled>
                  Choisir un domaine
                </option>
                <option value="Design graphique">Design graphique</option>
                <option value="Développement web">Développement web</option>
                <option value="Audiovisuel">Audiovisuel</option>
                <option value="Communication">Communication</option>
                <option value="Autre">Autre</option>
              </select>
              {state.errors?.domain && (
                <p id="domain-error" className={erreur}>
                  {state.errors.domain}
                </p>
              )}
            </div>
          </div>

          <div className="grid gap-6 sm:grid-cols-2">
            <div>
              <label htmlFor="demoUrl" className={etiquette}>
                Lien démo{" "}
                <span className="font-normal text-stone-500">(facultatif)</span>
              </label>
              <input
                id="demoUrl"
                name="demoUrl"
                type="url"
                placeholder="https://…"
                aria-invalid={Boolean(state.errors?.demoUrl)}
                aria-describedby={
                  state.errors?.demoUrl ? "demoUrl-error" : undefined
                }
                className={champ}
              />
              {state.errors?.demoUrl && (
                <p id="demoUrl-error" className={erreur}>
                  {state.errors.demoUrl}
                </p>
              )}
            </div>

            <div>
              <label htmlFor="codeUrl" className={etiquette}>
                Lien code{" "}
                <span className="font-normal text-stone-500">(facultatif)</span>
              </label>
              <input
                id="codeUrl"
                name="codeUrl"
                type="url"
                placeholder="https://github.com/…"
                aria-invalid={Boolean(state.errors?.codeUrl)}
                aria-describedby={
                  state.errors?.codeUrl ? "codeUrl-error" : undefined
                }
                className={champ}
              />
              {state.errors?.codeUrl && (
                <p id="codeUrl-error" className={erreur}>
                  {state.errors.codeUrl}
                </p>
              )}
            </div>
          </div>

          <div>
            <label className="flex cursor-pointer items-center gap-3 rounded-xl border border-stone-200 bg-stone-50 px-4 py-3 text-stone-800">
              <input
                name="commentsEnabled"
                type="checkbox"
                className="size-4 accent-violet-600"
                aria-invalid={Boolean(state.errors?.commentsEnabled)}
                aria-describedby={
                  state.errors?.commentsEnabled
                    ? "commentsEnabled-error"
                    : undefined
                }
              />
              Autoriser les commentaires sur ce projet
            </label>
            {state.errors?.commentsEnabled && (
              <p id="commentsEnabled-error" className={erreur}>
                {state.errors.commentsEnabled}
              </p>
            )}
          </div>

          {state.message && (
            <p
              role="status"
              className="rounded-xl bg-green-50 px-4 py-3 text-sm text-green-800"
            >
              {state.message}
            </p>
          )}

          <button
            type="submit"
            disabled={pending}
            className="w-full rounded-xl bg-violet-600 px-6 py-3 font-semibold text-white shadow-sm transition hover:bg-violet-700 focus:outline-none focus:ring-4 focus:ring-violet-200 disabled:opacity-60 sm:w-auto"
          >
            {pending ? "Enregistrement…" : "Publier le projet"}
          </button>
        </form>
      </div>
    </main>
  );
}