import { getDomaines } from "@/lib/data";
import Formulaire from "./formulaire";

export default async function PageSoumettre() {
  const domaines = await getDomaines();

  return (
    <main className="mx-auto w-full max-w-3xl flex-1 px-6 py-12">
      <h1 className="text-3xl font-semibold">Soumettre un projet</h1>
      <Formulaire domaines={domaines} />
    </main>
  );
}
