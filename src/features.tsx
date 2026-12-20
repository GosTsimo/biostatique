import { useEffect, useMemo, useRef, useState } from 'react'
import { Tex, Rich } from './components/Tex'

/* =====================================================================
   Ajouts : laboratoire holographique, animations TD, badges/certificat,
   voyage dans le temps (loi des grands nombres).
   Aucune donnée inventée : les paramètres des animations TD viennent des
   champs donnees/reponse de src/content/exercices.json.
   ===================================================================== */

const fmt = (x: number, d = 4) => Number(x.toFixed(d)).toString().replace('.', ',')
const fact = (n: number) => { let r = 1; for (let i = 2; i <= n; i++) r *= i; return r }
const comb = (n: number, k: number) => k < 0 || k > n ? 0 : fact(n) / (fact(k) * fact(n - k))
const binomP = (n: number, p: number, k: number) => comb(n, k) * p ** k * (1 - p) ** (n - k)
const poisP = (l: number, k: number) => Math.exp(-l) * l ** k / fact(k)
const geomP = (p: number, k: number) => (1 - p) ** (k - 1) * p
const hyperP = (N: number, K: number, n: number, k: number) => comb(K, k) * comb(N - K, n - k) / comb(N, n)
const reducedMotion = () => typeof window !== 'undefined' && window.matchMedia?.('(prefers-reduced-motion: reduce)').matches

/* ---------------- 1. Laboratoire holographique ---------------- */

export function useHolo(): [boolean, (v: boolean) => void] {
  const [on, setOn] = useState<boolean>(() => {
    try { const v = localStorage.getItem('fati-holo'); return v === null ? true : v === '1' } catch { return true }
  })
  const set = (v: boolean) => { setOn(v); try { localStorage.setItem('fati-holo', v ? '1' : '0') } catch { /* stockage indisponible */ } }
  return [on, set]
}

export function HoloToggle({ on, set }: { on: boolean; set: (v: boolean) => void }) {
  return <div className="holo-bar">
    <span>✨ <b>Mode hologramme</b> <span className="src">verre, halo pastel et grille lumineuse sur les laboratoires</span></span>
    <button type="button" role="switch" aria-checked={on} aria-label="Mode hologramme"
      className={on ? 'holo-switch on' : 'holo-switch'} onClick={() => set(!on)}>
      <span className="holo-knob" />{on ? 'Activé' : 'Désactivé'}
    </button>
  </div>
}

/* ---------------- 4. Voyage dans le temps : loi des grands nombres ---------------- */

export function VoyageTemps() {
  const [p, setP] = useState(0.5)
  const [target, setTarget] = useState(1000)
  const [n, setN] = useState(0)
  const [succ, setSucc] = useState(0)
  const [playing, setPlaying] = useState(false)
  const [speed, setSpeed] = useState(2) // 1 lent, 2 normal, 3 rapide
  const freqs = useRef<number[]>([])
  const [, force] = useState(0)
  const stateRef = useRef({ n: 0, succ: 0 })
  const freq = n ? succ / n : 0
  const ecart = Math.abs(freq - p)
  const sigmaF = n ? Math.sqrt(p * (1 - p) / n) : 0

  const reset = (np = p) => {
    stateRef.current = { n: 0, succ: 0 }; freqs.current = []
    setN(0); setSucc(0); setPlaying(false); force(x => x + 1); void np
  }
  const advance = (count: number) => {
    const s = stateRef.current
    const upto = Math.min(target, s.n + count)
    while (s.n < upto) {
      s.n++; if (Math.random() < p) s.succ++
      freqs.current.push(s.succ / s.n)
    }
    setN(s.n); setSucc(s.succ)
    if (s.n >= target) setPlaying(false)
  }
  useEffect(() => {
    if (!playing) return
    const batch = speed === 1 ? 1 : speed === 2 ? 8 : 60
    const ms = reducedMotion() ? 240 : 60
    const t = setInterval(() => advance(batch), ms)
    return () => clearInterval(t)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [playing, speed, target, p])

  const goto = (t: number) => { setTarget(t); if (stateRef.current.n >= t) reset() }
  // Courbe : abscisse logarithmique (1 → 10 000), ordonnée zoomée autour de p.
  const W = 640, H = 260, padL = 44, padR = 14, padT = 16, padB = 34
  const yMin = Math.max(0, p - 0.32), yMax = Math.min(1, p + 0.32)
  const X = (k: number) => padL + (Math.log10(Math.max(1, k)) / 4) * (W - padL - padR)
  const Y = (f: number) => padT + (1 - (Math.min(yMax, Math.max(yMin, f)) - yMin) / (yMax - yMin)) * (H - padT - padB)
  const pts = useMemo(() => {
    const a = freqs.current; if (!a.length) return ''
    const step = Math.max(1, Math.floor(a.length / 500))
    const out: string[] = []
    for (let i = 0; i < a.length; i += step) out.push(`${X(i + 1).toFixed(1)},${Y(a[i]).toFixed(1)}`)
    out.push(`${X(a.length).toFixed(1)},${Y(a[a.length - 1]).toFixed(1)}`)
    return out.join(' ')
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [n, p])

  return <div className="viz voyage">
    <h4>🕰️ Voyage dans le temps — la loi des grands nombres</h4>
    <p>On répète la même expérience un très grand nombre de fois : la fréquence observée
      se rapproche de la probabilité théorique <Tex tex="p" />. Au début elle saute dans tous les sens,
      puis elle se calme et vient se coller à la ligne en pointillés.</p>
    <label className="slider">Probabilité théorique p : <b>{fmt(p, 2)}</b>
      <input type="range" min={0.05} max={0.95} step={0.01} value={p}
        onChange={e => { const v = Number(e.target.value); setP(v); reset(v) }} /></label>
    <div className="row" role="group" aria-label="Nombre de tirages visé">
      {[10, 100, 1000, 10000].map(t =>
        <button key={t} className={target === t ? 'act' : 'ghost'} onClick={() => goto(t)}>
          {t.toLocaleString('fr-FR')} tirages</button>)}
    </div>
    <svg viewBox={`0 0 ${W} ${H}`} className="svg voyage-svg" role="img"
      aria-label={`Fréquence observée après ${n} tirages : ${fmt(freq)}, probabilité théorique ${fmt(p, 2)}`}>
      {[10, 100, 1000, 10000].map(t => <g key={t}>
        <line x1={X(t)} y1={padT} x2={X(t)} y2={H - padB} className="voy-grid" />
        <text x={X(t)} y={H - 12} textAnchor="middle">{t.toLocaleString('fr-FR')}</text></g>)}
      <line x1={padL} y1={Y(p)} x2={W - padR} y2={Y(p)} className="voy-theory" />
      <text x={W - padR} y={Y(p) - 6} textAnchor="end">p = {fmt(p, 2)} (théorie)</text>
      {n > 0 && <polyline points={pts} className="voy-curve" fill="none" />}
      {n > 0 && <circle cx={X(n)} cy={Y(freq)} r="5" className="voy-dot" />}
      <text x={padL} y={padT - 4}>fréquence observée</text>
    </svg>
    <div className="voy-stats">
      <span>Tirages : <b>{n.toLocaleString('fr-FR')} / {target.toLocaleString('fr-FR')}</b></span>
      <span>Succès : <b>{succ.toLocaleString('fr-FR')}</b></span>
      <span>Fréquence : <b>{n ? fmt(freq) : '—'}</b></span>
      <span>Théorie p : <b>{fmt(p, 2)}</b></span>
      <span>Écart |fréquence − p| : <b>{n ? fmt(ecart) : '—'}</b></span>
      {n > 0 && <span>Fluctuation typique <Tex tex="\sqrt{p(1-p)/n}" /> : <b>{fmt(sigmaF)}</b></span>}
    </div>
    <div className="progress" aria-hidden="true"><div style={{ width: (100 * n / target) + '%' }} /></div>
    <div className="row">
      {playing
        ? <button onClick={() => setPlaying(false)}>⏸ Pause</button>
        : <button onClick={() => { if (n >= target) reset(); setPlaying(true) }}>▶ Lecture</button>}
      <button className="ghost" onClick={() => advance(1)}>+1 tirage</button>
      <button className="ghost" onClick={() => advance(Math.max(1, Math.floor(target / 10)))}>Avancer vite</button>
      <span role="group" aria-label="Vitesse">
        {[['Lent', 1], ['Normal', 2], ['Rapide', 3]].map(([t, v]: any) =>
          <button key={v} className={speed === v ? 'act' : 'ghost'} onClick={() => setSpeed(v)}>{t}</button>)}
      </span>
      <button className="ghost" onClick={() => reset()}>↺ Recommencer</button>
    </div>
    <p>{n === 0
      ? 'Choisis un nombre de tirages puis appuie sur Lecture : regarde la fréquence se stabiliser autour de p.'
      : n < target
        ? `Après ${n.toLocaleString('fr-FR')} tirages, la fréquence vaut ${fmt(freq)} pour une théorie à ${fmt(p, 2)} : l'écart typique diminue comme 1/√n.`
        : `Voyage terminé : ${target.toLocaleString('fr-FR')} tirages, fréquence ${fmt(freq)}, théorie ${fmt(p, 2)}, écart ${fmt(ecart)}. Plus n est grand, plus l'écart se resserre — c'est la loi des grands nombres.`}</p>
  </div>
}

/* ---------------- 2. Exercices TD en animation laboratoire ---------------- */

type VarChip = [string, string, string] // symbole, valeur, couleur
type Spec = { kind: string; note: string; vars: VarChip[]; [k: string]: any }

const C = { rose: '#f6c9d8', bleu: '#bcd9f2', lav: '#ddd2f5', vert: '#cde8cb', peche: '#f9e2b8' }
const loiBars = (f: (k: number) => number, ks: number[]) => ks.map(k => ({ x: String(k), p: f(k) }))

/* Paramètres extraits des énoncés/données/corrections réels de chaque exercice. */
export const TD_SPECS: Record<string, Spec> = {
  'td1-ex1': { kind: 'univers', note: "Dé équilibré : les 6 faces sont équiprobables, A = {2, 4, 6} en rose. Pièce : P(pile) = 1/2.", vars: [['|Ω|', '6', C.lav], ['|A|', '3', C.rose]], items: [1, 2, 3, 4, 5, 6].map(v => ({ label: String(v), fav: v % 2 === 0 })) },
  'td1-ex2': { kind: 'venn', note: "Dé : A = {2, 4, 6} pairs, B = {5, 6}, intersection {6}. Urne de l'énoncé : 3 rouges sur 10, P(R) = 3/10, P(Rᶜ) = 7/10.", vars: [['P(A)', '1/2', C.rose], ['P(B)', '1/3', C.bleu], ['P(A∩B)', '1/6', C.lav]], pa: 0.5, pb: 1 / 3, pab: 1 / 6, la: 'A pair', lb: 'B ≥ 5' },
  'td1-ex3': { kind: 'combinatoire', note: "Les 6 rangements de A, B, C (3! = 6 ; 24 pour 4 étudiants). Responsable + adjoint : 6 choix ordonnés ; binôme sans rôles : 3.", vars: [['3!', '6', C.lav], ['4!', '24', C.peche]], items: ['ABC', 'ACB', 'BAC', 'BCA', 'CAB', 'CBA'] },
  'td1-ex4': { kind: 'tableau', note: "Tableau croisé des 20 personnes : on lit les totaux, puis on restreint au groupe étudié (conditionnel).", vars: [['N', '20', C.lav], ['sport', '10', C.rose], ['lit', '8', C.bleu]], rows: ['Sport', 'Non-sport'], cols: ['Lit', 'Ne lit pas'], cells: [[4, 6], [2, 8]] },
  'td1-ex5': { kind: 'arbre', note: "Sans remise : après une rouge, il reste 2 rouges et 1 bleue. Les probabilités changent à chaque tirage.", vars: [['R', '3', C.rose], ['B', '1', C.bleu]], branches: [['Rouge', '3/4', [['Rouge', '2/3'], ['Bleue', '1/3']]], ['Bleue', '1/4', [['Rouge', '1'], ['Bleue', '0']]]] },
  'td1-ex6': { kind: 'arbre', note: "« Au moins une rouge » = contraire de « aucune rouge » : 1 − 1/6 = 5/6.", vars: [['R', '2', C.rose], ['B', '2', C.bleu]], branches: [['Rouge', '1/2', [['Rouge', '1/3'], ['Bleue', '2/3']]], ['Bleue', '1/2', [['Rouge', '2/3'], ['Bleue', '1/3']]]] },
  'td1-ex7': { kind: 'arbre', note: "Deux lancers indépendants : P(A∩B) = 1/4 et P(B|A) = 1/2. Sur un dé, C = {1} et D = {2} sont incompatibles mais dépendants.", vars: [['P(A)', '1/2', C.rose], ['P(B)', '1/2', C.bleu]], branches: [['Pile (A)', '1/2', [['Pile (B)', '1/2'], ['Face', '1/2']]], ['Face', '1/2', [['Pile (B)', '1/2'], ['Face', '1/2']]]] },
  'td1-ex8': { kind: 'tableau', note: "20 objets fictifs : 4 abîmés, 16 intacts, 6 alertes. Bayes inverse le conditionnement : P(D|T) = 1/2.", vars: [['N', '20', C.lav], ['abîmés', '4', C.rose], ['alertes', '6', C.peche]], rows: ['Abîmé', 'Intact'], cols: ['Alerte', 'Sans alerte'], cells: [[3, 1], [3, 13]] },
  'td1-ex9': { kind: 'loi', note: "X = nombre de piles en deux lancers : loi (1/4, 1/2, 1/4), E(X) = 1, Var(X) = 1/2.", vars: [['E(X)', '1', C.vert], ['Var(X)', '1/2', C.lav]], bars: loiBars(k => binomP(2, 0.5, k), [0, 1, 2]) },
  'td1-ex10': { kind: 'barres', note: "Y = 2X + 3 : E(Y) = 23, Var(Y) = 2² × 4 = 16. La translation (+3) ne disperse pas, la dilatation (×2) multiplie la variance par 4.", vars: [['E(X)', '10', C.bleu], ['Var(X)', '4', C.lav], ['E(Y)', '23', C.rose], ['Var(Y)', '16', C.peche]], data: [{ label: 'Var(X)', val: 4 }, { label: 'Var(Y)', val: 16 }, { label: 'Var(U+V), V=U', val: 8 }, { label: 'Var(U+V) indép.', val: 4 }] },
  'td1-ex11': { kind: 'densite', note: "Uniforme sur [0, 10] : densité 1/10, P(2 ≤ X ≤ 5) = longueur 3 / 10 = 0,3. Un point seul a une probabilité nulle.", vars: [['a', '0', C.bleu], ['b', '10', C.rose], ['f', '1/10', C.lav]], a: 0, b: 10, shades: [[2, 5, 'P = 0,3']] },
  'td1-ex12': { kind: 'droite', note: "μ = 100, σ = 15 : la mesure 130 est à +2 écarts types, z = (130 − 100)/15 = 2. Centrer-réduire ne rend pas la loi normale.", vars: [['μ', '100', C.lav], ['σ', '15', C.bleu], ['mesure', '130', C.rose], ['z', '2', C.vert]], min: 60, max: 145, points: [{ x: 70, label: 'μ−2σ' }, { x: 85, label: 'μ−σ' }, { x: 100, label: 'μ = 100' }, { x: 115, label: 'μ+σ' }, { x: 130, label: '130 → z = 2' }] },
  'td1-ex13': { kind: 'loi', note: "P(X=0) = 0,8 et P(X=10) = 0,2 : E(X) = 2, Var(X) = 16. Y = X + 5 décale la loi (5 et 15), E(Y) = 7, même variance.", vars: [['P(X=0)', '0,8', C.bleu], ['P(X=10)', '0,2', C.rose], ['E(X)', '2', C.vert]], bars: [{ x: '0', p: 0.8 }, { x: '10', p: 0.2 }] },
  'td1-ex14': { kind: 'cellules', note: "Bernoulli : X = 1 si la graine germe (probabilité p), 0 sinon ; E(X) = p, Var(X) = p(1−p). Animation sur l'application de l'énoncé : pièce équilibrée, p = 1/2.", vars: [['p', '1/2 (pièce)', C.rose], ['E(X)', 'p', C.vert], ['Var(X)', 'p(1−p)', C.lav]], n: 1, p: 0.5, label: 'graine / pièce' },
  'td1-ex15': { kind: 'loi', note: "Trois lancers : loi binomiale B(3 ; 1/2). En général B(n, p) : E = np, Var = np(1−p) (application n = 10 dans la correction).", vars: [['n', '3', C.bleu], ['p', '1/2', C.rose]], bars: loiBars(k => binomP(3, 0.5, k), [0, 1, 2, 3]) },
  'td2-ex1': { kind: 'loi', note: "Un lancer : X ~ Bernoulli(1/2), E(X) = 1/2, Var(X) = 1/4, alors que X ne prend que les valeurs 0 et 1.", vars: [['p', '1/2', C.rose], ['E(X)', '1/2', C.vert], ['Var(X)', '1/4', C.lav]], bars: [{ x: '0 face', p: 0.5 }, { x: '1 pile', p: 0.5 }] },
  'td2-ex2': { kind: 'cellules', note: "Germination Bernoulli(p) ; application de la correction p = 0,8 : E = 0,8, Var = 0,16, écart-type 0,4.", vars: [['p', '0,8', C.rose], ['E(X)', '0,8', C.vert], ['Var(X)', '0,16', C.lav]], n: 1, p: 0.8, label: 'graine' },
  'td2-ex3': { kind: 'loi', note: "Deux lancers indépendants : Y ~ B(2 ; 1/2), P(Y ≥ 1) = 3/4, E(Y) = 1, Var(Y) = 1/2.", vars: [['n', '2', C.bleu], ['p', '1/2', C.rose]], bars: loiBars(k => binomP(2, 0.5, k), [0, 1, 2]) },
  'td2-ex4': { kind: 'loi', note: "Trois lancers : Y ~ B(3 ; 1/2), loi (1/8, 3/8, 3/8, 1/8), P(Y ≥ 2) = 1/2.", vars: [['n', '3', C.bleu], ['p', '1/2', C.rose]], bars: loiBars(k => binomP(3, 0.5, k), [0, 1, 2, 3]) },
  'td2-ex5': { kind: 'loi', note: "Application n = 10 : Y ~ B(10 ; 1/2), P(Y = 5) ≈ 0,246, E(Y) = 5, Var(Y) = 2,5. La cloche se centre sur n/2.", vars: [['n', '10', C.bleu], ['p', '1/2', C.rose], ['E(Y)', '5', C.vert]], bars: loiBars(k => binomP(10, 0.5, k), [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10]) },
  'td2-ex6': { kind: 'cellules', note: "Application n = 5 graines, p = 0,8 : P(Y = 4) = 0,4096, P(Y ≥ 1) = 0,99968, E = 4, Var = 0,8.", vars: [['n', '5', C.bleu], ['p', '0,8', C.rose], ['E(Y)', '4', C.vert]], n: 5, p: 0.8, label: 'graines' },
  'td2-ex7': { kind: 'loi', note: "Géométrique G(1/2) : P(X = k) = 1/2^k, P(X > 3) = 1/8, E(X) = 2. Attendre en moyenne 2 lancers.", vars: [['p', '1/2', C.rose], ['E(X)', '2', C.vert]], bars: loiBars(k => geomP(0.5, k), [1, 2, 3, 4, 5, 6, 7, 8]) },
  'td2-ex8': { kind: 'loi', note: "Géométrique p = 0,25 : P(X = 3) = 0,140625, P(X ≤ 3) = 0,578125, E(X) = 4, Var(X) = 12.", vars: [['p', '0,25', C.rose], ['q', '0,75', C.bleu], ['E(X)', '4', C.vert]], bars: loiBars(k => geomP(0.25, k), [1, 2, 3, 4, 5, 6, 7, 8]) },
  'td2-ex9': { kind: 'loi', note: "Urne 2 rouges, 3 bleues, tirage de 2 sans remise : loi hypergéométrique (3/10, 6/10, 1/10), E(X) = 4/5.", vars: [['N', '5', C.lav], ['K', '2', C.rose], ['n', '2', C.bleu]], bars: loiBars(k => hyperP(5, 2, 2, k), [0, 1, 2]) },
  'td2-ex10': { kind: 'barres', note: "Même sac (2 rouges, 3 bleues), même espérance 4/5 ; variance avec remise 12/25 = 0,48 contre 9/25 = 0,36 sans remise : le protocole choisit le modèle.", vars: [['E', '4/5', C.vert], ['Var avec', '12/25', C.rose], ['Var sans', '9/25', C.bleu]], data: [{ label: 'Var avec remise', val: 12 / 25 }, { label: 'Var sans remise', val: 9 / 25 }] },
  'td2-ex11': { kind: 'descriptive', note: "Appels observés sur 5 heures : 0, 1, 2, 3, 4. Moyenne x̄ = 10/5 = 2 appels/heure — une moyenne observée, pas encore un λ théorique.", vars: [['n', '5', C.bleu], ['total', '10', C.lav], ['x̄', '2', C.vert]], vals: [0, 1, 2, 3, 4] },
  'td2-ex12': { kind: 'loi', note: "Poisson λ = 2 : P(X = 0) ≈ 0,1353, P(X = 1) = P(X = 2) ≈ 0,2707, P(X ≥ 1) ≈ 0,8647, E = Var = 2.", vars: [['λ', '2', C.rose], ['E(X)', '2', C.vert]], bars: loiBars(k => poisP(2, k), [0, 1, 2, 3, 4, 5, 6, 7]) },
  'td2-ex13': { kind: 'barres', note: "Taux 2 appels/heure : λ = 1 (30 min), 2 (1 h), 6 (3 h). P(aucun appel) = e^(−λ) décroît avec la durée.", vars: [['taux', '2/h', C.rose], ['λ₃₀min', '1', C.bleu], ['λ₃h', '6', C.lav]], data: [{ label: 'P(aucun) 30 min', val: Math.exp(-1) }, { label: 'P(aucun) 1 h', val: Math.exp(-2) }, { label: 'P(aucun) 3 h', val: Math.exp(-6) }] },
  'td2-ex14': { kind: 'densite', note: "Bus toutes les 10 minutes, T ~ U([0, 10]) : P(2 ≤ T ≤ 5) = 0,30, P(T = 3) = 0, E(T) = 5 min.", vars: [['a', '0', C.bleu], ['b', '10', C.rose], ['E(T)', '5', C.vert]], a: 0, b: 10, shades: [[2, 5, 'P = 0,30']] },
  'td2-ex15': { kind: 'densite', note: "Même longueur, même probabilité : P(1 ≤ T ≤ 3) = P(6 ≤ T ≤ 8) = 0,20. P(8 ≤ T ≤ 12) se tronque au support : 0,20 aussi. S ~ U([2, 6]) dans la suite.", vars: [['T', 'U([0,10])', C.lav], ['S', 'U([2,6])', C.peche]], a: 0, b: 10, shades: [[1, 3, '0,20'], [6, 8, '0,20']] },
  'td2-ex16': { kind: 'cellules', note: "5 graines, p = 0,6 : X ~ B(5 ; 0,6), E(X) = 3, Var(X) = 1,2, P(aucune) ≈ 1,024 %, P(au moins une) ≈ 98,98 %.", vars: [['n', '5', C.bleu], ['p', '0,6', C.rose], ['E(X)', '3', C.vert]], n: 5, p: 0.6, label: 'graines' },
  'tdscan-ex1': { kind: 'venn', note: "Dé : A pair (P = 1/2), B ≥ 5 (P = 1/3), intersection {6} (1/6), réunion 2/3, contraire de A : 1/2.", vars: [['P(A)', '1/2', C.rose], ['P(B)', '1/3', C.bleu], ['P(A∩B)', '1/6', C.lav]], pa: 0.5, pb: 1 / 3, pab: 1 / 6, la: 'A pair', lb: 'B ≥ 5' },
  'tdscan-ex2': { kind: 'arbre', note: "3 rouges, 2 bleues, sans remise : P(R₁) = 3/5, P(R₂|R₁) = 1/2, P(deux rouges) = 3/10 = 30 %.", vars: [['R', '3', C.rose], ['B', '2', C.bleu]], branches: [['Rouge', '3/5', [['Rouge', '1/2'], ['Bleue', '1/2']]], ['Bleue', '2/5', [['Rouge', '3/4'], ['Bleue', '1/4']]]] },
  'tdscan-ex3': { kind: 'tableau', note: "20 étudiants : P(S) = 50 %, P(L) = 40 %, P(S∩L) = 30 % ; P(L|S) = 60 %, P(S|L) = 75 % — l'ordre du conditionnement compte.", vars: [['N', '20', C.lav], ['sport', '10', C.rose], ['lit', '8', C.bleu]], rows: ['Sport', 'Non-sport'], cols: ['Lit', 'Ne lit pas'], cells: [[6, 4], [2, 8]] },
  'tdscan-ex4': { kind: 'loi', note: "Issues FF, FP, PF, PP équiprobables : X = nombre de piles, loi (1/4, 1/2, 1/4), E(X) = 1 ; Y = X + 2, E(Y) = 3.", vars: [['E(X)', '1', C.vert], ['Var(X)', '1/2', C.lav], ['E(Y)', '3', C.rose]], bars: loiBars(k => binomP(2, 0.5, k), [0, 1, 2]) },
  'tdscan-ex5': { kind: 'densite', note: "Densité f(t) = 1/10 sur [0, 10] : P(2 ≤ T ≤ 4) = 20 %, P(T ≤ 3) = 30 %, P(T = 3) = 0.", vars: [['f', '1/10', C.lav], ['support', '[0, 10]', C.bleu]], a: 0, b: 10, shades: [[2, 4, 'P = 20 %']] },
}

/* Repli générique (ne devrait pas servir : les 36 exercices ont une spec). */
function specFor(exo: any): Spec {
  if (TD_SPECS[exo.id]) return TD_SPECS[exo.id]
  const t = `${exo.titre} ${exo.methode}`.toLowerCase()
  if (t.includes('venn') || t.includes('réunion')) return { kind: 'venn', note: exo.methode, vars: [], pa: 0.5, pb: 0.4, pab: 0.2, la: 'A', lb: 'B' }
  if (t.includes('uniforme') || t.includes('densité')) return { kind: 'densite', note: exo.methode, vars: [], a: 0, b: 10, shades: [[2, 5, '']] }
  return { kind: 'loi', note: exo.methode, vars: [], bars: loiBars(k => binomP(3, 0.5, k), [0, 1, 2, 3]) }
}

function TdVisual({ spec, step, total }: { spec: Spec; step: number; total: number }) {
  const prog = (step + 1) / total
  const reveal = (i: number, count: number) => prog * count > i ? 'td-el on' : 'td-el'
  switch (spec.kind) {
    case 'univers': return <div className="td-univers">{spec.items.map((it: any, i: number) =>
      <span key={i} className={`${reveal(i, spec.items.length)} ${it.fav ? 'fav' : ''}`}>{it.label}</span>)}</div>
    case 'combinatoire': return <div className="td-univers">{spec.items.map((it: string, i: number) =>
      <span key={i} className={`${reveal(i, spec.items.length)} fav`}>{it.split('').join(' · ')}</span>)}</div>
    case 'venn': {
      const inter = Math.min(spec.pab, spec.pa, spec.pb)
      return <svg viewBox="0 0 340 180" className="svg td-svg">
        <circle cx="130" cy="90" r="66" fill="#f6c9d8" opacity={0.35 + 0.4 * prog} className="td-shape" />
        <circle cx="210" cy="90" r="66" fill="#bcd9f2" opacity={0.35 + 0.4 * prog} className="td-shape" />
        <text x="78" y="86">{spec.la}</text><text x="78" y="106">{fmt(spec.pa - inter, 3)}</text>
        <text x="152" y="86">∩</text><text x="146" y="106">{fmt(inter, 3)}</text>
        <text x="232" y="86">{spec.lb}</text><text x="232" y="106">{fmt(spec.pb - inter, 3)}</text></svg>
    }
    case 'arbre': return <svg viewBox="0 0 380 200" className="svg td-svg">
      {spec.branches.map((br: any, i: number) => {
        const y1 = i === 0 ? 50 : 150
        return <g key={i} className={prog > i / 2 ? 'td-branch on' : 'td-branch'}>
          <line x1="30" y1="100" x2="140" y2={y1} stroke={i === 0 ? '#e58bb1' : '#7fb2dd'} strokeWidth="4" />
          <text x="52" y={y1 - 14}>{br[0]} · {br[1]}</text>
          {br[2].map((sub: any, j: number) => {
            const y2 = y1 + (j === 0 ? -26 : 26)
            return <g key={j}>
              <line x1="150" y1={y1} x2="255" y2={y2} stroke={j === 0 ? '#e58bb1' : '#b9a8d9'} strokeWidth="3" />
              <text x="262" y={y2 + 4}>{sub[0]} · {sub[1]}</text></g>
          })}</g>
      })}</svg>
    case 'tableau': {
      const rowTot = spec.cells.map((r: number[]) => r[0] + r[1])
      const colTot = [spec.cells[0][0] + spec.cells[1][0], spec.cells[0][1] + spec.cells[1][1]]
      const hl = step % 3
      return <table className="td-table"><thead><tr><th></th>{spec.cols.map((c: string, j: number) =>
        <th key={j} className={hl === 2 ? 'hl' : ''}>{c}</th>)}<th>Total</th></tr></thead>
        <tbody>{spec.rows.map((r: string, i: number) => <tr key={i}>
          <th className={hl === 1 ? 'hl' : ''}>{r}</th>
          {spec.cells[i].map((v: number, j: number) =>
            <td key={j} className={hl === 0 && i === 0 && j === 0 ? 'hl cell' : 'cell'}>{v}</td>)}
          <td className="tot">{rowTot[i]}</td></tr>)}
          <tr><th>Total</th>{colTot.map((v: number, j: number) => <td key={j} className="tot">{v}</td>)}
            <td className="tot">{rowTot[0] + rowTot[1]}</td></tr></tbody></table>
    }
    case 'densite': {
      const Wd = 360, x0 = 30, x1 = 330
      const X = (v: number) => x0 + (v - spec.a) / (spec.b - spec.a) * (x1 - x0)
      return <svg viewBox="0 0 360 160" className="svg td-svg">
        <rect x={x0} y="34" width={x1 - x0} height="84" fill="#e8e2f5" rx="8" />
        {spec.shades.map((s: any, i: number) => <g key={i} className={prog > i / Math.max(1, spec.shades.length) ? 'td-branch on' : 'td-branch'}>
          <rect x={X(s[0])} y="34" width={Math.max(2, (X(s[1]) - X(s[0])) * prog)} height="84" fill="#e58bb1" opacity=".8" rx="8" />
          <text x={(X(s[0]) + X(s[1])) / 2} y="24" textAnchor="middle">{s[2]}</text>
          <text x={X(s[0])} y="140" textAnchor="middle">{s[0]}</text>
          <text x={X(s[1])} y="140" textAnchor="middle">{s[1]}</text></g>)}
        <text x={x0} y="140">{spec.a}</text><text x={x1} y="140" textAnchor="end">{spec.b} min</text>
        <text x="180" y="80" textAnchor="middle">densité constante : probabilité = aire</text></svg>
    }
    case 'droite': {
      const X = (v: number) => 30 + (v - spec.min) / (spec.max - spec.min) * 320
      return <svg viewBox="0 0 380 130" className="svg td-svg">
        <line x1="20" y1="70" x2="365" y2="70" stroke="#b9a8d9" strokeWidth="3" />
        {spec.points.map((pt: any, i: number) => <g key={i} className={reveal(i, spec.points.length)}>
          <circle cx={X(pt.x)} cy="70" r={i === spec.points.length - 1 ? 9 : 7}
            fill={i === spec.points.length - 1 ? '#e58bb1' : '#9b8ce8'} />
          <text x={X(pt.x)} y={i % 2 ? 108 : 40} textAnchor="middle">{pt.label}</text></g>)}</svg>
    }
    case 'descriptive': {
      const vals: number[] = spec.vals
      const mean = vals.reduce((s, v) => s + v, 0) / vals.length
      const max = Math.max(...vals, mean)
      return <div><div className="bars td-bars">{vals.map((v, i) =>
        <div className="barwrap" key={i}><div className="barval">{v}</div>
          <div className="bar td-bar" style={{ height: `${prog * Math.max(4, v / max * 120)}px`, background: '#9dbf9b' }} />
          <div className="barlab">h{i + 1}</div></div>)}</div>
        <p>Moyenne <Tex tex={`\\bar{x}=${fmt(mean, 2).replace(',', '{,}')}`} /> : le total {vals.reduce((s, v) => s + v, 0)} partagé en {vals.length} heures égales.</p></div>
    }
    case 'cellules': {
      const bars = loiBars(k => binomP(spec.n, spec.p, k), Array.from({ length: spec.n + 1 }, (_, k) => k))
      const germ = Math.round(spec.n * spec.p * prog)
      return <div>
        <div className="td-seeds" aria-hidden="true">{Array.from({ length: Math.max(spec.n, 1) }).map((_, i) =>
          <span key={i} className={i < germ ? 'seed on' : 'seed'}>{i < germ ? '🌱' : '🫘'}</span>)}
          <span className="src"> {spec.label} · p = {fmt(spec.p, 2)} · espérance np = {fmt(spec.n * spec.p, 2)}</span></div>
        <TdBars bars={bars} prog={prog} /></div>
    }
    case 'barres': {
      const max = Math.max(...spec.data.map((d: any) => d.val))
      return <div className="bars td-bars">{spec.data.map((d: any, i: number) =>
        <div className="barwrap" key={i}><div className="barval">{fmt(d.val)}</div>
          <div className="bar td-bar" style={{ height: `${prog * Math.max(4, d.val / max * 120)}px`, background: i % 2 ? '#7fb2dd' : '#e58bb1' }} />
          <div className="barlab">{d.label}</div></div>)}</div>
    }
    default: return <TdBars bars={spec.bars} prog={prog} />
  }
}

function TdBars({ bars, prog }: { bars: { x: string; p: number }[]; prog: number }) {
  const max = Math.max(...bars.map(b => b.p), 0.0001)
  return <div className="bars td-bars">{bars.map((b, i) =>
    <div className="barwrap" key={i}><div className="barval">{fmt(b.p, 3)}</div>
      <div className="bar td-bar" style={{ height: `${prog * Math.max(3, b.p / max * 120)}px`, background: 'linear-gradient(180deg,#f2b8d0,#9b8ce8)' }} />
      <div className="barlab">{b.x}</div></div>)}</div>
}

export function TdAnimation({ exo }: { exo: any }) {
  const spec = useMemo(() => specFor(exo), [exo])
  const total = exo.correction.length
  const [step, setStep] = useState(0)
  const [playing, setPlaying] = useState(false)
  useEffect(() => { setStep(0); setPlaying(false) }, [exo.id])
  useEffect(() => {
    if (!playing) return
    const t = setInterval(() => setStep(s => {
      if (s >= total - 1) { setPlaying(false); return s }
      return s + 1
    }), reducedMotion() ? 4200 : 3200)
    return () => clearInterval(t)
  }, [playing, total])

  return <div className="step td-anim">
    <h3>🎬 Animation laboratoire — {exo.titre}</h3>
    <p className="src">Visualisation construite avec les données de l'énoncé, synchronisée avec la correction étape par étape.</p>
    {spec.vars.length > 0 && <div className="row">{spec.vars.map(([s, v, col], i) =>
      <span key={i} className="chip" style={{ background: col }}>{s} = {v}</span>)}</div>}
    <div className="td-stage"><TdVisual spec={spec} step={step} total={total} /></div>
    <p className="td-note">🔬 {spec.note}</p>
    <div className="td-steps">
      {exo.correction.slice(0, step + 1).map((c: string, i: number) =>
        <p key={i} className={i === step ? 'calcstep current' : 'calcstep'}>
          <b>Étape {i + 1}/{total}.</b> <Rich text={c} /></p>)}
      {step === total - 1 && <p className="ok">🎉 Réponse finale : <Rich text={exo.reponse} /></p>}
    </div>
    <div className="row td-controls">
      {playing
        ? <button onClick={() => setPlaying(false)}>⏸ Pause</button>
        : <button onClick={() => { if (step >= total - 1) setStep(0); setPlaying(true) }}>▶ Lecture</button>}
      <button className="ghost" disabled={step === 0} onClick={() => { setPlaying(false); setStep(Math.max(0, step - 1)) }}>← Étape précédente</button>
      <button className="ghost" disabled={step >= total - 1} onClick={() => { setPlaying(false); setStep(Math.min(total - 1, step + 1)) }}>Étape suivante →</button>
      <button className="ghost" onClick={() => { setPlaying(false); setStep(0) }}>↺ Recommencer</button>
      <span className="td-dots" aria-label={`Étape ${step + 1} sur ${total}`}>
        {exo.correction.map((_: string, i: number) =>
          <button key={i} aria-label={`Aller à l'étape ${i + 1}`} className={i <= step ? 'dot on' : 'dot'}
            onClick={() => { setPlaying(false); setStep(i) }} />)}
      </span>
    </div>
  </div>
}

/* ---------------- 3. Badges + certificat ---------------- */

const BADGE_ICONS = ['🌱', '🌿', '🌸', '🦋', '🌈', '🏆']

export function BadgesCertificat({ chapitres, doneLessons, totalLessons }: {
  chapitres: any[]; doneLessons: string[]; totalLessons: number
}) {
  const badges = chapitres.map((c, i) => {
    const done = c.lecons.filter((l: any) => doneLessons.includes(l.id)).length
    return { id: c.id, titre: c.titre, icon: BADGE_ICONS[i % BADGE_ICONS.length], done, total: c.lecons.length, unlocked: done === c.lecons.length }
  })
  const unlockedCount = badges.filter(b => b.unlocked).length
  const allDone = doneLessons.length >= totalLessons && totalLessons > 0
  const [dates, setDates] = useState<Record<string, string>>(() => {
    try { return JSON.parse(localStorage.getItem('fati-badges') || '{}') } catch { return {} }
  })
  useEffect(() => {
    const next = { ...dates }; let changed = false
    const today = new Date().toLocaleDateString('fr-FR')
    badges.forEach(b => { if (b.unlocked && !next[b.id]) { next[b.id] = today; changed = true } })
    if (allDone && !next['certificat']) { next['certificat'] = today; changed = true }
    if (changed) { setDates(next); try { localStorage.setItem('fati-badges', JSON.stringify(next)) } catch { /* ignore */ } }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [unlockedCount, allDone])

  const certDate = dates['certificat'] || new Date().toLocaleDateString('fr-FR')

  const downloadPng = () => {
    const cv = document.createElement('canvas'); cv.width = 1600; cv.height = 1130
    const g = cv.getContext('2d'); if (!g) return
    const grad = g.createLinearGradient(0, 0, 1600, 1130)
    grad.addColorStop(0, '#fdf0f5'); grad.addColorStop(0.55, '#efeaff'); grad.addColorStop(1, '#e8f4fd')
    g.fillStyle = grad; g.fillRect(0, 0, 1600, 1130)
    g.strokeStyle = '#c9a7e8'; g.lineWidth = 6; g.strokeRect(48, 48, 1504, 1034)
    g.strokeStyle = '#f2b8d0'; g.lineWidth = 2; g.strokeRect(72, 72, 1456, 986)
    g.textAlign = 'center'; g.fillStyle = '#6d4fa1'
    g.font = '700 44px Quicksand, Nunito, sans-serif'
    g.fillText("🌸 Fati's Biostat Lab 🌿", 800, 180)
    g.font = '700 84px Quicksand, Nunito, sans-serif'; g.fillStyle = '#5b4390'
    g.fillText('Certificat de réussite', 800, 320)
    g.font = '400 40px Nunito, sans-serif'; g.fillStyle = '#7a5ea8'
    g.fillText('Décerné avec fierté à', 800, 430)
    g.font = '700 110px Quicksand, Nunito, sans-serif'; g.fillStyle = '#d96a9b'
    g.fillText('Fati ❤️', 800, 570)
    g.font = '400 38px Nunito, sans-serif'; g.fillStyle = '#4a3f63'
    g.fillText(`pour avoir terminé les ${totalLessons} leçons de biostatistique`, 800, 670)
    g.fillText('probabilités, lois, Bayes, variables aléatoires et statistique descriptive', 800, 730)
    g.font = '700 40px Nunito, sans-serif'; g.fillStyle = '#6d4fa1'
    g.fillText(badges.map(b => b.icon).join('  '), 800, 840)
    g.font = '400 36px Nunito, sans-serif'; g.fillStyle = '#7a5ea8'
    g.fillText(`Mission accomplie le ${certDate} — je crois en toi, tu vas réussir.`, 800, 950)
    const a = document.createElement('a')
    a.download = 'Certificat_Fati_Biostat_Lab.png'
    a.href = cv.toDataURL('image/png'); a.click()
  }

  return <section className="badges-section">
    <h2>🏅 Tes badges — Mission accomplie</h2>
    <p>Un badge par chapitre, débloqué quand toutes ses leçons sont terminées.
      <b> {unlockedCount}/{badges.length} badges</b> · {doneLessons.length}/{totalLessons} leçons.</p>
    <div className="grid badges-grid">{badges.map(b =>
      <div key={b.id} className={b.unlocked ? 'card badge unlocked' : 'card badge locked'}>
        <div className="badge-icon" aria-hidden="true">{b.unlocked ? b.icon : '🔒'}</div>
        <b>{b.unlocked ? 'Mission accomplie' : 'Mission en cours'}</b>
        <span>{b.titre}</span>
        <span>{b.done}/{b.total} leçons{b.unlocked && dates[b.id] ? ` · débloqué le ${dates[b.id]}` : ''}</span>
        <div className="progress"><div style={{ width: (100 * b.done / b.total) + '%' }} /></div>
      </div>)}</div>

    <h2>🎓 Ton certificat</h2>
    {allDone ? <>
      <div className="cert-print">
        <div className="certificate">
          <p className="cert-lab">🌸 Fati's Biostat Lab 🌿</p>
          <h3>Certificat de réussite</h3>
          <p>Décerné avec fierté à</p>
          <p className="cert-name">Fati ❤️</p>
          <p>pour avoir terminé les {totalLessons} leçons de biostatistique : probabilités, lois,
            Bayes, variables aléatoires et statistique descriptive.</p>
          <p className="cert-icons">{badges.map(b => b.icon).join(' ')}</p>
          <p>Mission accomplie le {certDate} — je crois en toi, tu vas réussir.</p>
        </div>
      </div>
      <div className="row">
        <button onClick={downloadPng}>⬇ Télécharger le certificat (PNG)</button>
        <button className="ghost" onClick={() => window.print()}>🖨 Imprimer / PDF</button>
      </div>
    </> : <div className="card cert-locked">
      <div className="badge-icon" aria-hidden="true">🎓</div>
      <b>Certificat final de Fati — bientôt à toi</b>
      <span>Il se débloque quand toutes les leçons sont terminées : encore {totalLessons - doneLessons.length} leçon{totalLessons - doneLessons.length > 1 ? 's' : ''} ({doneLessons.length}/{totalLessons}).</span>
      <div className="progress"><div style={{ width: (100 * doneLessons.length / totalLessons) + '%' }} /></div>
      <span>Un pas à la fois, Fati. Tu vas y arriver 🌸</span>
    </div>}
  </section>
}
