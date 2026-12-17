
"use client";

import { useActionState } from "react";
import { submitProject } from "./actions";
import type { ProjectActionState } from "@/lib/schemas";
import styles from "@/app/(auth)/inscription/InscriptionForm.module.css";

const initialState: ProjectActionState = {};

export default function FormulaireSoumission() {
  const [state, formAction, pending] = useActionState(
    submitProject,
    initialState,
  );

  const currentYear = new Date().getFullYear();

  return (
    <main className={styles.container}>
      <section className={styles.card}>
        <header className={styles.header}>
          <h1 className={styles.title}>Soumettre un projet</h1>
          <p className={styles.description}>
            Partage ton travail avec la communauté MMI et recueille des retours.
            Les champs marqués d'un * sont obligatoires.
          </p>
        </header>

        <form action={formAction} className={styles.form}>
          <div className={styles.field}>
            <label htmlFor="title" className={styles.label}>
              Titre *
            </label>
            <input
              id="title"
              name="title"
              required
              maxLength={100}
              placeholder="Le nom de ton projet"
              aria-invalid={Boolean(state.errors?.title)}
              className={styles.input}
            />
            {state.errors?.title && (
              <p className={styles.error}>{state.errors.title}</p>
            )}
          </div>

          <div className={styles.field}>
            <label htmlFor="description" className={styles.label}>
              Description *
            </label>
            <textarea
              id="description"
              name="description"
              required
              minLength={20}
              maxLength={500}
              rows={5}
              placeholder="De quoi s'agit-il ? Quels outils as-tu utilisés ?"
              aria-invalid={Boolean(state.errors?.description)}
              className={styles.input}
              style={{ height: "auto", padding: "0.75rem 1rem" }}
            />
            {state.errors?.description && (
              <p className={styles.error}>{state.errors.description}</p>
            )}
            <p className={styles.help}>500 caractères maximum.</p>
          </div>

          <div className={styles.fieldsRow}>
            <div className={styles.field}>
              <label htmlFor="year" className={styles.label}>
                Année *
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
                className={styles.input}
              />
              {state.errors?.year && (
                <p className={styles.error}>{state.errors.year}</p>
              )}
            </div>

            <div className={styles.field}>
              <label htmlFor="domain" className={styles.label}>
                Domaine *
              </label>
              <select
                id="domain"
                name="domain"
                required
                defaultValue=""
                aria-invalid={Boolean(state.errors?.domain)}
                className={styles.select}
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
                <p className={styles.error}>{state.errors.domain}</p>
              )}
            </div>
          </div>

          <div className={styles.field}>
            <label htmlFor="demoUrl" className={styles.label}>
              Lien démo (facultatif)
            </label>
            <input
              id="demoUrl"
              name="demoUrl"
              type="url"
              placeholder="https://…"
              aria-invalid={Boolean(state.errors?.demoUrl)}
              className={styles.input}
            />
            {state.errors?.demoUrl && (
              <p className={styles.error}>{state.errors.demoUrl}</p>
            )}
          </div>

          <div className={styles.field}>
            <label htmlFor="codeUrl" className={styles.label}>
              Lien code (facultatif)
            </label>
            <input
              id="codeUrl"
              name="codeUrl"
              type="url"
              placeholder="https://github.com/…"
              aria-invalid={Boolean(state.errors?.codeUrl)}
              className={styles.input}
            />
            {state.errors?.codeUrl && (
              <p className={styles.error}>{state.errors.codeUrl}</p>
            )}
          </div>

          <div className={styles.field}>
            <label className="flex items-center gap-3 text-sm">
              <input
                name="commentsEnabled"
                type="checkbox"
                className="size-4"
                aria-invalid={Boolean(state.errors?.commentsEnabled)}
              />
              Autoriser les commentaires sur ce projet
            </label>
            {state.errors?.commentsEnabled && (
              <p className={styles.error}>
                {state.errors.commentsEnabled}
              </p>
            )}
          </div>

          {state.message && (
            <p className={styles.help} role="status">
              {state.message}
            </p>
          )}

          <button
            type="submit"
            disabled={pending}
            className={styles.button}
          >
            {pending ? "Enregistrement…" : "Publier le projet"}
          </button>
        </form>
      </section>
    </main>
  );
}
