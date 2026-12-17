
"use client";

import { useState } from "react";
import Link from "next/link";
import styles from "../inscription/InscriptionForm.module.css";
import { authClient } from "@/lib/auth-client";

export default function ConnexionForm() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [erreur, setErreur] = useState("");
  const [chargement, setChargement] = useState(false);

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setErreur("");
    setChargement(true);

    try {
      const { error } = await authClient.signIn.email({
        email,
        password,
      });

      if (error) {
        setErreur("Adresse e-mail ou mot de passe incorrect.");
        return;
      }

      window.location.href = "/profil";
    } catch {
      setErreur("Une erreur est survenue. Réessaie.");
    } finally {
      setChargement(false);
    }
  }

  return (
    <main className={styles.container}>
      <section className={styles.card}>
        <header className={styles.header}>
          <h1 className={styles.title}>Connexion</h1>
          <p className={styles.description}>
            Connecte-toi pour accéder à ton espace personnel.
          </p>
        </header>

        <form className={styles.form} onSubmit={handleSubmit}>
          <div className={styles.field}>
            <label className={styles.label} htmlFor="email">
              Adresse e-mail
            </label>
            <input
              className={styles.input}
              id="email"
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="exemple@email.com"
              autoComplete="email"
              required
            />
          </div>

          <div className={styles.field}>
            <label className={styles.label} htmlFor="password">
              Mot de passe
            </label>
            <input
              className={styles.input}
              id="password"
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Ton mot de passe"
              autoComplete="current-password"
              required
            />
          </div>

          {erreur && (
            <p className={styles.error} role="alert">
              {erreur}
            </p>
          )}

          <button
            className={styles.button}
            type="submit"
            disabled={chargement}
          >
            {chargement ? "Connexion..." : "Se connecter"}
          </button>
        </form>

        <footer className={styles.footer}>
          Pas encore de compte ?{" "}
          <Link className={styles.link} href="/inscription">
            S'inscrire
          </Link>
        </footer>
      </section>
    </main>
  );
}
