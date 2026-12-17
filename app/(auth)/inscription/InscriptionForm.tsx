
"use client";

import { useState } from "react";
import Link from "next/link";
import styles from "./InscriptionForm.module.css";
import { authClient } from "@/lib/auth-client";

type Iut = {
  id: string;
  nom: string;
  ville: string;
};

type Props = {
  iuts: Iut[];
};

export default function InscriptionForm({ iuts }: Props) {
  const [nom, setNom] = useState("");
  const [prenom, setPrenom] = useState("");
  const [email, setEmail] = useState("");
  const [motDePasse, setMotDePasse] = useState("");
  const [iutId, setIutId] = useState("");
  const [erreur, setErreur] = useState("");
  const [chargement, setChargement] = useState(false);

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setErreur("");
    setChargement(true);

    try {
      const resultat = await authClient.signUp.email({
        name: `${prenom} ${nom}`,
        nom,
        prenom,
        email,
        password: motDePasse,
        iutId,
      });

      if (resultat.error) {
        setErreur(resultat.error.message || "Impossible de créer le compte.");
        return;
      }

      window.location.href = "/connexion";
    } catch {
      setErreur("Une erreur est survenue pendant l'inscription.");
    } finally {
      setChargement(false);
    }
  }

  return (
<main className={styles.container}>
      <section className={styles.card}>
        <header className={styles.header}>
          <h1 className={styles.title}>Créer un compte</h1>
          <p className={styles.description}>
            Rejoignez la communauté MMI et partagez vos projets avec les
            étudiants de toute la France.
          </p>
        </header>

        <form onSubmit={handleSubmit} className={styles.form}>
          <div className={styles.fieldsRow}>
            <div className={styles.field}>
              <label htmlFor="prenom" className={styles.label}>Prénom</label>
              <input
                id="prenom"
                type="text"
                autoComplete="given-name"
                value={prenom}
                onChange={(e) => setPrenom(e.target.value)}
                className={styles.input}
                required
              />
            </div>

            <div className={styles.field}>
              <label htmlFor="nom" className={styles.label}>Nom</label>
              <input
                id="nom"
                type="text"
                autoComplete="family-name"
                value={nom}
                onChange={(e) => setNom(e.target.value)}
                className={styles.input}
                required
              />
            </div>
          </div>

          <div className={styles.field}>
            <label htmlFor="email" className={styles.label}>Adresse e-mail</label>
            <input
              id="email"
              type="email"
              autoComplete="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className={styles.input}
              required
            />
          </div>

          <div className={styles.field}>
            <label htmlFor="motDePasse" className={styles.label}>Mot de passe</label>
            <input
              id="motDePasse"
              type="password"
              autoComplete="new-password"
              value={motDePasse}
              onChange={(e) => setMotDePasse(e.target.value)}
              className={styles.input}
              minLength={8}
              required
            />
            <p className={styles.help}>8 caractères minimum.</p>
          </div>

          <div className={styles.field}>
            <label htmlFor="iut" className={styles.label}>Mon IUT</label>
            <select
              id="iut"
              value={iutId}
              onChange={(e) => setIutId(e.target.value)}
              className={styles.select}
              required
            >
              <option value="">Choisir mon IUT</option>
              {iuts.map((iut) => (
                <option key={iut.id} value={iut.id}>
                  {iut.nom} — {iut.ville}
                </option>
              ))}
            </select>

            {iuts.length === 0 && (
              <p className={styles.help}>
                Aucun IUT disponible pour le moment.
              </p>
            )}
          </div>

          {erreur && (
            <p role="alert" className={styles.error}>
              {erreur}
            </p>
          )}

          <button
            type="submit"
            disabled={chargement || iuts.length === 0}
            className={styles.button}
          >
            {chargement ? "Création du compte..." : "Créer mon compte"}
          </button>
        </form>

        <p className={styles.footer}>
          Déjà inscrit ?{" "}
          <Link href="/connexion" className={styles.link}>
            Se connecter
          </Link>
        </p>
      </section>
    </main>
  );
}
