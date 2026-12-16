import { StrictMode, useEffect, useState } from 'react'
import { createRoot } from 'react-dom/client'

/* ==========================================================================
   1. SERVICE : appels HTTP vers le backend NestJS (http://localhost:3000)
   ========================================================================== */

const API = 'http://localhost:3000/stages'

// Fonction commune à tous les appels HTTP
async function appel(url, options) {
  let reponse
  try {
    reponse = await fetch(url, {
      headers: { 'Content-Type': 'application/json' },
      ...options,
    })
  } catch {
    throw new Error('Serveur indisponible')
  }
  const data = await reponse.json()
  if (!reponse.ok) throw new Error([data.message].flat().join(', '))
  return data
}

const getStages = () => appel(API)
const getStageById = (id) => appel(`${API}/${id}`)
const createStage = (stage) =>
  appel(API, { method: 'POST', body: JSON.stringify(stage) })
const updateStage = (id, stage) =>
  appel(`${API}/${id}`, { method: 'PATCH', body: JSON.stringify(stage) })
const deleteStage = (id) => appel(`${API}/${id}`, { method: 'DELETE' })

/* ==========================================================================
   2. COMPOSANTS : Header, StageCard, StageDetails, StageForm
   ========================================================================== */

function Header() {
  return (
    <header className="bg-slate-900 text-white shadow-sm">
      <div className="mx-auto max-w-6xl px-4 py-5">
        <h1 className="text-2xl font-bold">SmartStage</h1>
        <p className="mt-1 text-sm text-slate-300">
          Découvrez votre prochain stage
        </p>
      </div>
    </header>
  )
}

function StageCard({ stage, onVoirDetails, onModifier, onSupprimer }) {
  return (
    <article className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
      <h3 className="text-lg font-semibold text-slate-900">{stage.titre}</h3>
      <p className="mt-2 text-sm text-slate-600">
        {stage.entreprise} — {stage.ville}
      </p>
      <p className="mt-2 text-sm">{stage.domaine}</p>
      <p className="mt-1 text-sm">Durée : {stage.duree}</p>
      <div className="mt-4 flex flex-wrap gap-2">
        <button
          onClick={() => onVoirDetails(stage.id)}
          className="rounded-lg bg-blue-700 px-4 py-2 text-sm font-medium text-white hover:bg-blue-800"
        >
          Voir les détails
        </button>
        <button
          onClick={() => onModifier(stage)}
          className="rounded-lg border border-slate-300 bg-white px-4 py-2 text-sm font-medium text-slate-800 hover:bg-slate-100"
        >
          Modifier
        </button>
        <button
          onClick={() => onSupprimer(stage)}
          className="rounded-lg border border-red-300 bg-white px-4 py-2 text-sm font-medium text-red-700 hover:bg-red-50"
        >
          Supprimer
        </button>
      </div>
    </article>
  )
}

function StageDetails({ stage, onFermer }) {
  return (
    <aside className="mt-8 rounded-xl border border-blue-200 bg-blue-50 p-5">
      <h3 className="text-xl font-bold">{stage.titre}</h3>
      <p className="mt-2 text-sm text-slate-600">
        {stage.entreprise} — {stage.ville}
      </p>
      <p className="mt-1 text-sm">
        {stage.domaine} — Durée : {stage.duree}
      </p>
      <p className="mt-2">{stage.description}</p>
      <button
        onClick={onFermer}
        className="mt-4 rounded-lg bg-slate-800 px-4 py-2 text-white"
      >
        Fermer
      </button>
    </aside>
  )
}

const champs = [
  ['titre', 'Titre', 150],
  ['entreprise', 'Entreprise', 100],
  ['ville', 'Ville', 100],
  ['domaine', 'Domaine', 100],
  ['duree', 'Durée', 50],
]

// Formulaire utilisé pour l'ajout et la modification
function StageForm({ initial, onEnregistrer, onAnnuler }) {
  const [form, setForm] = useState(
    initial ?? { titre: '', entreprise: '', ville: '', domaine: '', duree: '', description: '' },
  )
  const changer = (e) => setForm({ ...form, [e.target.name]: e.target.value })

  function envoyer(e) {
    e.preventDefault()
    onEnregistrer(form)
  }

  return (
    <form
      onSubmit={envoyer}
      className="mb-6 grid gap-3 rounded-xl border border-slate-200 bg-white p-5 shadow-sm sm:grid-cols-2"
    >
      <h3 className="text-lg font-semibold text-slate-900 sm:col-span-2">
        {initial ? 'Modifier une offre' : 'Ajouter une offre'}
      </h3>
      {champs.map(([nom, label, max]) => (
        <input
          key={nom}
          name={nom}
          placeholder={label}
          maxLength={max}
          value={form[nom]}
          onChange={changer}
          required
          className="rounded-lg border border-slate-300 bg-white px-4 py-2"
        />
      ))}
      <textarea
        name="description"
        placeholder="Description"
        rows={3}
        value={form.description}
        onChange={changer}
        required
        className="rounded-lg border border-slate-300 bg-white px-4 py-2 sm:col-span-2"
      />
      <div className="flex flex-wrap gap-2 sm:col-span-2">
        <button className="rounded-lg bg-blue-700 px-4 py-2 text-sm font-medium text-white hover:bg-blue-800">
          Enregistrer
        </button>
        <button
          type="button"
          onClick={onAnnuler}
          className="rounded-lg border border-slate-300 bg-white px-4 py-2 text-sm font-medium text-slate-800 hover:bg-slate-100"
        >
          Annuler
        </button>
      </div>
    </form>
  )
}

/* ==========================================================================
   3. APPLICATION PRINCIPALE
   ========================================================================== */

function App() {
  const [stages, setStages] = useState([])
  const [chargement, setChargement] = useState(true)
  const [erreur, setErreur] = useState('')
  const [recherche, setRecherche] = useState('')
  const [ville, setVille] = useState('')
  const [selection, setSelection] = useState(null)
  // null : fermé, {} : ajout, offre : modification
  const [edition, setEdition] = useState(null)

  // Chargement des offres au montage
  useEffect(() => {
    getStages()
      .then(setStages)
      .catch((e) => setErreur(e.message))
      .finally(() => setChargement(false))
  }, [])

  async function voirDetails(id) {
    try {
      setErreur('')
      setSelection(await getStageById(id))
    } catch (e) {
      setErreur(e.message)
    }
  }

  async function enregistrer({ id, ...donnees }) {
    try {
      setErreur('')
      if (id) await updateStage(id, donnees)
      else await createStage(donnees)
      setEdition(null)
      setSelection(null)
      setStages(await getStages()) // actualise la liste
    } catch (e) {
      setErreur(e.message)
    }
  }

  async function supprimer(stage) {
    if (!window.confirm(`Supprimer l'offre « ${stage.titre} » ?`)) return
    try {
      setErreur('')
      await deleteStage(stage.id)
      setSelection(null)
      setEdition(null)
      setStages(await getStages())
    } catch (e) {
      setErreur(e.message)
    }
  }

  function reinitialiser() {
    setRecherche('')
    setVille('')
  }

  const villes = [...new Set(stages.map((s) => s.ville))]
  const resultats = stages.filter(
    (s) =>
      s.titre.toLowerCase().includes(recherche.toLowerCase()) &&
      (ville === '' || s.ville === ville),
  )

  return (
    <div className="min-h-screen bg-slate-50">
      <Header />
      <main className="mx-auto max-w-6xl px-4 py-8">
        <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
          <h2 className="text-2xl font-bold text-slate-900">Offres de stage</h2>
          <button
            onClick={() => setEdition({})}
            className="rounded-lg bg-blue-700 px-4 py-2 text-sm font-medium text-white hover:bg-blue-800"
          >
            Ajouter une offre
          </button>
        </div>

        <div className="mb-6 grid gap-3 sm:grid-cols-[1fr_1fr_auto]">
          <input
            value={recherche}
            onChange={(e) => setRecherche(e.target.value)}
            placeholder="Rechercher par titre"
            className="rounded-lg border border-slate-300 bg-white px-4 py-2"
          />
          <select
            value={ville}
            onChange={(e) => setVille(e.target.value)}
            className="rounded-lg border border-slate-300 bg-white px-4 py-2"
          >
            <option value="">Toutes les villes</option>
            {villes.map((v) => (
              <option key={v} value={v}>
                {v}
              </option>
            ))}
          </select>
          <button
            onClick={reinitialiser}
            className="rounded-lg border border-slate-300 bg-white px-4 py-2 text-sm font-medium text-slate-800 hover:bg-slate-100"
          >
            Réinitialiser
          </button>
        </div>

        {edition && (
          <StageForm
            key={edition.id ?? 'nouveau'}
            initial={edition.id ? edition : null}
            onEnregistrer={enregistrer}
            onAnnuler={() => setEdition(null)}
          />
        )}

        {chargement && <p>Chargement des offres...</p>}
        {erreur && <p className="mb-4 text-red-700">{erreur}</p>}

        {!chargement && (
          <>
            <p className="mb-4 text-sm text-slate-600">
              {resultats.length} offre(s) trouvée(s)
            </p>
            {resultats.length === 0 && <p>Aucune offre trouvée.</p>}
            <section className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
              {resultats.map((s) => (
                <StageCard
                  key={s.id}
                  stage={s}
                  onVoirDetails={voirDetails}
                  onModifier={setEdition}
                  onSupprimer={supprimer}
                />
              ))}
            </section>
          </>
        )}

        {selection && (
          <StageDetails stage={selection} onFermer={() => setSelection(null)} />
        )}
      </main>
    </div>
  )
}

/* ==========================================================================
   4. DÉMARRAGE
   ========================================================================== */

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <App />
  </StrictMode>,
)
