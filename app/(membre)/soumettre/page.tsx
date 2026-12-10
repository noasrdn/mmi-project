import { Suspense } from "react";
import FormulaireSoumission from "./FormulaireSoumission";

// Suspense : le formulaire lit l'année courante (new Date()),
// qui doit être calculée à chaque visite et non au pré-rendu.
export default function SubmitProjectPage() {
  return (
    <Suspense fallback={<p className="p-12 text-center">Chargement du formulaire…</p>}>
      <FormulaireSoumission />
    </Suspense>
  );
}
