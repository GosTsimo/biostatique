import { useEffect, useMemo, useRef, useState } from 'react'
import leconsData from './content/lecons.json'
import exercicesData from './content/exercices.json'
import rappelsData from './content/rappels.json'
import flashcardsMeta from './content/flashcards-meta.json'
import calculsData from './content/calculs.json'
import { Tex, Rich } from './components/Tex'
import { useHolo, HoloToggle, VoyageTemps, TdAnimation, BadgesCertificat } from './features'

const L: any = leconsData
const EX: any[] = exercicesData as any[]
const RAPPELS: any[] = rappelsData as any[]
const FMETA: any = flashcardsMeta
const CALCULS: any[] = calculsData as any[]
const fmt = (x: number, d = 4) => Number(x.toFixed(d)).toString().replace('.', ',')
const fact = (n: number) => { let r = 1; for (let i = 2; i <= n; i++) r *= i; return r }
const comb = (n: number, k: number) => k < 0 || k > n ? 0 : fact(n) / (fact(k) * fact(n - k))
const binom = (n: number, p: number, k: number) => comb(n, k) * p ** k * (1 - p) ** (n - k)
const geom = (p: number, k: number) => k >= 1 ? (1 - p) ** (k - 1) * p : 0
const hyper = (N: number, K: number, n: number, k: number) => comb(K, k) * comb(N - K, n - k) / comb(N, n)
const pois = (l: number, k: number) => Math.exp(-l) * l ** k / fact(k)

type State = { doneLessons: string[]; doneEx: string[]; favs: string[]; last: string; dark: boolean; quizScore: Record<string, boolean>; cards: Record<string, { level: number; due: number }>; streak: number }
const load = (): State => { try { const p = JSON.parse(localStorage.getItem('ma-biostat') || ''); return { cards: {}, streak: 0, ...p } } catch { return { doneLessons: [], doneEx: [], favs: [], last: '', dark: false, quizScore: {}, cards: {}, streak: 0 } } }

function Bars({ data, color = '#8b7cc8', labels }: { data: number[]; color?: string; labels?: string[] }) {
  const max = Math.max(...data, 0.0001)
  return <div className="bars">{data.map((v, i) => <div className="barwrap" key={i} title={fmt(v)}>
    <div className="barval">{fmt(v, 3)}</div>
    <div className="bar" style={{ height: `${Math.max(2, v / max * 130)}px`, background: color }} />
    <div className="barlab">{labels ? labels[i] : i}</div></div>)}</div>
}
function Slider({ label, value, set, min, max, step = 1 }: any) {
  return <label className="slider">{label} : <b>{String(value).replace('.', ',')}</b>
    <input type="range" min={min} max={max} step={step} value={value} onChange={e => set(Number(e.target.value))} /></label>
}

function Urne() {
  const [r, setR] = useState(3); const [b, setB] = useState(2); const [draws, setDraws] = useState<string[]>([])
  const p = r / (r + b); const freq = draws.length ? draws.filter(d => d === 'R').length / draws.length : 0
  const tirer = (n: number) => { const d = [...draws]; for (let i = 0; i < n; i++) d.push(Math.random() < p ? 'R' : 'B'); setDraws(d) }
  return <div className="viz"><h4>🧫 L'urne de cellules</h4>
    <Slider label="Cellules marquées (roses)" value={r} set={setR} min={0} max={12} />
    <Slider label="Cellules non marquées (bleues)" value={b} set={setB} min={0} max={12} />
    <div className="urne">{Array.from({ length: r }).map((_, i) => <span key={'r' + i} className="boule rose" />)}
      {Array.from({ length: b }).map((_, i) => <span key={'b' + i} className="boule bleue" />)}</div>
    <p><Tex tex={`P(\\text{marquée})=\\dfrac{${r}}{${r + b}}=${fmt(p).replace(',', '{,}')}`} /> soit {fmt(p * 100, 1)} %. Cas favorables sur cas possibles.</p>
    <div className="row"><button onClick={() => tirer(1)}>Tirer 1</button><button onClick={() => tirer(10)}>Tirer 10</button>
      <button onClick={() => tirer(100)}>Tirer 100</button><button onClick={() => tirer(1000)}>Tirer 1000</button>
      <button className="ghost" onClick={() => setDraws([])}>Recommencer</button></div>
    {draws.length > 0 && <p>Après {draws.length} tirages : fréquence observée = <b>{fmt(freq)}</b>, probabilité théorique = <b>{fmt(p)}</b>.
      Plus on tire, plus la fréquence se rapproche de la théorie : c'est la loi des grands nombres.
      <br />Derniers tirages : {draws.slice(-30).map(d => d === 'R' ? '🌸' : '💧').join(' ')}</p>}
  </div>
}
function Venn() {
  const [pa, setPa] = useState(0.5); const [pb, setPb] = useState(0.4); const [pab, setPab] = useState(0.3)
  const inter = Math.min(pab, pa, pb)
  return <div className="viz"><h4>⭕ Diagramme de Venn vivant</h4>
    <Slider label="P(A) sportifs" value={pa} set={setPa} min={0.1} max={0.9} step={0.05} />
    <Slider label="P(B) lecteurs" value={pb} set={setPb} min={0.1} max={0.9} step={0.05} />
    <Slider label="P(A ∩ B) les deux" value={pab} set={setPab} min={0} max={0.6} step={0.05} />
    <svg viewBox="0 0 320 170" className="svg"><circle cx="125" cy="85" r="62" fill="#f6c9d8" opacity=".65" />
      <circle cx="195" cy="85" r="62" fill="#bcd9f2" opacity=".65" />
      <text x="80" y="90">A {fmt(pa - inter, 2)}</text><text x="145" y="90">{fmt(inter, 2)}</text><text x="215" y="90">B {fmt(pb - inter, 2)}</text></svg>
    <p><Tex display tex={`P(A\\cup B)=P(A)+P(B)-P(A\\cap B)=${fmt(pa,2).replace(',','{,}')}+${fmt(pb,2).replace(',','{,}')}-${fmt(inter,2).replace(',','{,}')}=${fmt(pa + pb - inter).replace(',','{,}')}`} />
      On soustrait l'intersection pour ne pas compter deux fois la zone du milieu.</p>
    <p><Tex tex={`P(B\\mid A)=\\dfrac{P(A\\cap B)}{P(A)}=\\dfrac{${fmt(inter,2).replace(',','{,}')}}{${fmt(pa,2).replace(',','{,}')}}=${fmt(inter / pa).replace(',','{,}')}`} /> : parmi les sportifs, proportion de lecteurs.</p></div>
}
function Arbre() {
  const [prev, setPrev] = useState(0.1); const [sens, setSens] = useState(0.9); const [fp, setFp] = useState(0.05)
  const pPos = prev * sens + (1 - prev) * fp; const bayes = prev * sens / pPos
  return <div className="viz"><h4>🌳 Arbre de probabilités et Bayes (test de dépistage)</h4>
    <Slider label="Prévalence P(M)" value={prev} set={setPrev} min={0.01} max={0.5} step={0.01} />
    <Slider label="Sensibilité P(+ | M)" value={sens} set={setSens} min={0.5} max={1} step={0.01} />
    <Slider label="Faux positifs P(+ | non M)" value={fp} set={setFp} min={0} max={0.3} step={0.01} />
    <svg viewBox="0 0 360 190" className="svg">
      <line x1="40" y1="95" x2="150" y2="45" stroke="#8b7cc8" strokeWidth="3" /><line x1="40" y1="95" x2="150" y2="145" stroke="#8b7cc8" strokeWidth="3" />
      <line x1="170" y1="45" x2="280" y2="20" stroke="#e58bb1" strokeWidth="3" /><line x1="170" y1="45" x2="280" y2="70" stroke="#ccc" strokeWidth="2" />
      <line x1="170" y1="145" x2="280" y2="120" stroke="#e58bb1" strokeWidth="3" /><line x1="170" y1="145" x2="280" y2="170" stroke="#ccc" strokeWidth="2" />
      <text x="60" y="55">M {fmt(prev, 2)}</text><text x="55" y="140">non M {fmt(1 - prev, 2)}</text>
      <text x="185" y="25">+ {fmt(sens, 2)} → {fmt(prev * sens)}</text><text x="185" y="125">+ {fmt(fp, 2)} → {fmt((1 - prev) * fp)}</text>
      <text x="185" y="75">− {fmt(1 - sens, 2)}</text><text x="185" y="175">− {fmt(1 - fp, 2)}</text></svg>
    <p>Probabilités totales : <Tex tex={`P(+)=${fmt(prev,2).replace(',','{,}')}\\times${fmt(sens,2).replace(',','{,}')}+${fmt(1-prev,2).replace(',','{,}')}\\times${fmt(fp,2).replace(',','{,}')}=${fmt(pPos).replace(',','{,}')}`} /></p>
    <p>Bayes : <Tex tex={`P(M\\mid +)=\\dfrac{${fmt(prev * sens).replace(',','{,}')}}{${fmt(pPos).replace(',','{,}')}}=${fmt(bayes).replace(',','{,}')}`} />. Même avec un bon test, si la maladie est rare,
      un positif n'est pas une certitude. C'est le piège classique de l'examen !</p></div>
}
function Descriptive() {
  const [vals, setVals] = useState('2, 3, 3, 4, 5, 5, 6, 8')
  const a = vals.split(/[,\s]+/).map(Number).filter(v => !isNaN(v))
  const m = a.length ? a.reduce((s, v) => s + v, 0) / a.length : 0
  const s = [...a].sort((x, y) => x - y); const med = a.length ? (a.length % 2 ? s[a.length >> 1] : (s[a.length / 2 - 1] + s[a.length / 2]) / 2) : 0
  const va = a.length ? a.reduce((t, v) => t + (v - m) ** 2, 0) / a.length : 0
  const q = (p: number) => a.length ? s[Math.min(a.length - 1, Math.floor(p * a.length))] : 0
  return <div className="viz"><h4>📊 Statistique descriptive manipulable</h4>
    <p>Modifie les mesures (ex. tailles de colonies en mm), tout se recalcule :</p>
    <input className="textin" value={vals} onChange={e => setVals(e.target.value)} />
    <div className="row"><button onClick={() => setVals(vals + ', 30')}>Ajouter une valeur extrême (30)</button>
      <button className="ghost" onClick={() => setVals('2, 3, 3, 4, 5, 5, 6, 8')}>Réinitialiser</button></div>
    <Bars data={a} color="#9dbf9b" labels={a.map(String)} />
    <p>Effectif n = {a.length} · Moyenne = <b>{fmt(m)}</b> · Médiane = <b>{fmt(med)}</b> · Variance = <b>{fmt(va)}</b> · Écart-type = <b>{fmt(Math.sqrt(va))}</b></p>
    <p>Boîte à moustaches : min {s[0] ?? '—'} · Q1 {q(.25)} · médiane {fmt(med)} · Q3 {q(.75)} · max {s[s.length - 1] ?? '—'}.
      La moyenne bouge beaucoup avec une valeur extrême, la médiane presque pas.</p></div>
}
function Loi() {
  const [kind, setKind] = useState('binomiale'); const [n, setN] = useState(10); const [p, setP] = useState(0.5); const [lam, setLam] = useState(2)
  let data: number[] = [], labels: string[] = [], info = ''
  if (kind === 'binomiale') { data = Array.from({ length: n + 1 }, (_, k) => binom(n, p, k)); info = `$E(X)=np=${fmt(n * p, 2)}$ · $\\operatorname{Var}(X)=np(1-p)=${fmt(n * p * (1 - p), 2)}$` }
  if (kind === 'bernoulli') { data = [1 - p, p]; labels = ['0 échec', '1 succès']; info = `$E(X)=p=${fmt(p, 2)}$ · $\\operatorname{Var}(X)=p(1-p)=${fmt(p * (1 - p))}$` }
  if (kind === 'geometrique') { data = Array.from({ length: 12 }, (_, i) => geom(p, i + 1)); labels = data.map((_, i) => String(i + 1)); info = `Attente du premier succès : $E(X)=\\dfrac{1}{p}=${fmt(1 / p, 2)}$ · $\\operatorname{Var}(X)=\\dfrac{1-p}{p^2}=${fmt((1 - p) / p ** 2, 2)}$` }
  if (kind === 'hypergeometrique') { data = Array.from({ length: 6 }, (_, k) => hyper(20, 8, 5, k)); info = 'Urne $N=20$, $K=8$ marquées, tirage $n=5$ sans remise. $E(X)=\\dfrac{nK}{N}=2$.' }
  if (kind === 'poisson') { data = Array.from({ length: 11 }, (_, k) => pois(lam, k)); info = `$E(X)=\\operatorname{Var}(X)=\\lambda=${fmt(lam, 2)}$. $P(X=0)=e^{-\\lambda}=${fmt(Math.exp(-lam))}$` }
  if (kind === 'uniforme-discrète') { data = Array.from({ length: n }, () => 1 / n); labels = data.map((_, i) => String(i + 1)); info = `Uniforme discrète sur $\\{1,\\dots,${n}\\}$ : $E(X)=\\dfrac{n+1}{2}=${fmt((n + 1) / 2, 2)}$ · $\\operatorname{Var}(X)=\\dfrac{n^2-1}{12}=${fmt((n * n - 1) / 12, 2)}$` }
  return <div className="viz"><h4>🔔 Laboratoire des lois de probabilité</h4>
    <div className="row">{['bernoulli', 'binomiale', 'geometrique', 'hypergeometrique', 'poisson', 'uniforme-discrète'].map(k =>
      <button key={k} className={kind === k ? 'act' : 'ghost'} onClick={() => setKind(k)}>{k}</button>)}</div>
    {(kind === 'binomiale' || kind === 'uniforme-discrète') && <Slider label="n (nombre d'essais / de valeurs)" value={n} set={setN} min={1} max={30} />}
    {kind !== 'poisson' && kind !== 'hypergeometrique' && kind !== 'uniforme-discrète' && <Slider label="p (probabilité de succès)" value={p} set={setP} min={0.05} max={0.95} step={0.05} />}
    {kind === 'poisson' && <Slider label="λ (nombre moyen d'événements)" value={lam} set={setLam} min={0.2} max={8} step={0.2} />}
    <Bars data={data} labels={labels.length ? labels : undefined} />
    <p><Rich text={info} />. La somme de toutes les barres vaut toujours 1.</p></div>
}
function Densite() {
  const [a, setA] = useState(2); const [b, setB] = useState(5)
  const lo = Math.min(a, b), hi = Math.max(a, b)
  return <div className="viz"><h4>🚌 Loi uniforme : l'aire sous la densité</h4>
    <Slider label="Borne basse a (minutes)" value={a} set={setA} min={0} max={10} step={0.5} />
    <Slider label="Borne haute b (minutes)" value={b} set={setB} min={0} max={10} step={0.5} />
    <svg viewBox="0 0 340 150" className="svg"><rect x="30" y="30" width="280" height="90" fill="#e8e2f5" />
      <rect x={30 + lo * 28} y="30" width={(hi - lo) * 28} height="90" fill="#e58bb1" opacity=".75" />
      <text x="30" y="140">0</text><text x="300" y="140">10 min</text><text x="130" y="20">densité f(t) = 1/10</text></svg>
    <p><Tex tex={`P(${fmt(lo,1).replace(',','{,}')}\\le T\\le ${fmt(hi,1).replace(',','{,}')})=\\dfrac{\\text{longueur}}{10}=\\dfrac{${fmt(hi-lo,1).replace(',','{,}')}}{10}=${fmt((hi-lo)/10).replace(',','{,}')}`} />
      Pour une variable continue, <Tex tex="P(T=\text{valeur exacte})=0" /> : un point n'a pas de longueur, donc pas d'aire.</p></div>
}

function Germination() {
  const [n, setN] = useState(10); const [p, setP] = useState(0.7); const [res, setRes] = useState<number[]>([])
  const semer = () => setRes(Array.from({ length: n }, () => Math.random() < p ? 1 : 0))
  const k = res.reduce((a, b) => a + b, 0)
  return <div className="viz"><h4>🌱 Simulation de germination (binomiale)</h4>
    <Slider label="n graines semées" value={n} set={setN} min={1} max={30} />
    <Slider label="p probabilité de germer" value={p} set={setP} min={0.05} max={0.95} step={0.05} />
    <div className="row"><button onClick={semer}>Semer et observer</button></div>
    {res.length > 0 && <><p style={{ fontSize: 26 }}>{res.map(v => v ? '🌱' : '🫘').join(' ')}</p>
      <p>{k} graines germées sur {n}. Théorie : <Tex tex={`P(X=${k})=\\binom{${n}}{${k}}${fmt(p,2).replace(',','{,}')}^{${k}}(1-${fmt(p,2).replace(',','{,}')})^{${n-k}}=${fmt(binom(n,p,k)).replace(',','{,}')}`} /> et <Tex tex={`E(X)=np=${fmt(n*p,2).replace(',','{,}')}`} />.</p></>}
  </div>
}

const erf = (x: number) => { const t = 1 / (1 + 0.3275911 * Math.abs(x)); const y = 1 - (((((1.061405429 * t - 1.453152027) * t) + 1.421413741) * t - 0.284496736) * t + 0.254829592) * t * Math.exp(-x * x); return x < 0 ? -y : y }
const Phi = (z: number) => 0.5 * (1 + erf(z / Math.SQRT2))
function Nuage() {
  const [rho, setRho] = useState(0.65); const [seed, setSeed] = useState(1)
  const pts = useMemo(() => { let s = seed * 7919; const rnd = () => { s = (s * 9301 + 49297) % 233280; return s / 233280 }
    const gauss = () => Math.sqrt(-2 * Math.log(Math.max(rnd(), 1e-9))) * Math.cos(2 * Math.PI * rnd())
    return Array.from({ length: 40 }, () => { const x = gauss(); return [x, rho * x + Math.sqrt(Math.max(0, 1 - rho * rho)) * gauss()] }) }, [rho, seed])
  const mx = pts.reduce((a, p) => a + p[0], 0) / pts.length, my = pts.reduce((a, p) => a + p[1], 0) / pts.length
  const vx = pts.reduce((a, p) => a + (p[0] - mx) ** 2, 0) / pts.length, vy = pts.reduce((a, p) => a + (p[1] - my) ** 2, 0) / pts.length
  const cov = pts.reduce((a, p) => a + (p[0] - mx) * (p[1] - my), 0) / pts.length
  const r = cov / Math.sqrt(vx * vy), a = cov / vx, b = my - a * mx
  const X = (x: number) => 170 + x * 55, Y = (y: number) => 110 - y * 38
  return <div className="viz"><h4>🌿 Nuage de points, corrélation et régression</h4>
    <Slider label="Corrélation visée ρ" value={rho} set={setRho} min={-0.95} max={0.95} step={0.05} />
    <div className="row"><button onClick={() => setSeed(seed + 1)}>Nouveau nuage</button></div>
    <svg viewBox="0 0 340 220" className="svg" role="img" aria-label="Nuage de points et droite de régression">
      <line x1="20" y1="110" x2="325" y2="110" stroke="#cbb8ea" /><line x1="170" y1="10" x2="170" y2="210" stroke="#cbb8ea" />
      <line x1={X(-2.7)} y1={Y(a * -2.7 + b)} x2={X(2.7)} y2={Y(a * 2.7 + b)} stroke="#e58bb1" strokeWidth="3" />
      {pts.map((p, i) => <circle key={i} cx={X(p[0])} cy={Y(p[1])} r="4" fill="#8b7cc8" opacity=".75" />)}
      <circle cx={X(mx)} cy={Y(my)} r="7" fill="#e5484d" /><text x={X(mx) + 10} y={Y(my)}>G</text></svg>
    <p>Sur ce nuage : <Tex tex={`\\rho_{XY}\\approx${fmt(r, 3).replace(',', '{,}')}`} /> · droite <Tex tex={`D(Y/X):Y\\approx${fmt(a, 3).replace(',', '{,}')}X${b >= 0 ? '+' : ''}${fmt(b, 3).replace(',', '{,}')}`} /> · point moyen <Tex tex={`G(${fmt(mx, 2).replace(',', '{,}')}\\,;\\,${fmt(my, 2).replace(',', '{,}')})`} />.
      Fais glisser ρ vers 0 : le nuage devient rond. Vers ±1 : les points s'alignent sur la droite rose.</p></div>
}
function Normale() {
  const [mu, setMu] = useState(0); const [sigma, setSigma] = useState(1); const [borne, setBorne] = useState(1)
  const f = (x: number) => Math.exp(-((x - mu) ** 2) / (2 * sigma * sigma)) / (sigma * Math.sqrt(2 * Math.PI))
  const X = (x: number) => 170 + x * 42, Y = (y: number) => 170 - y * 300
  const path = Array.from({ length: 81 }, (_, i) => -4 + i * 0.1).map(x => `${X(x)},${Y(f(x))}`).join(' ')
  const aire = Array.from({ length: 81 }, (_, i) => -4 + i * 0.1).filter(x => x <= borne).map(x => `${X(x)},${Y(f(x))}`).join(' ')
  const z = (borne - mu) / sigma
  return <div className="viz"><h4>🔔 Courbe normale et fonction Φ</h4>
    <Slider label="μ (centre)" value={mu} set={setMu} min={-2} max={2} step={0.1} />
    <Slider label="σ (largeur)" value={sigma} set={setSigma} min={0.4} max={2.5} step={0.1} />
    <Slider label="Borne x" value={borne} set={setBorne} min={-3.5} max={3.5} step={0.1} />
    <svg viewBox="0 0 340 190" className="svg" role="img" aria-label="Densité normale et aire cumulée">
      <polygon points={`${X(-4)},170 ${aire} ${X(borne)},170`} fill="#f2b8d0" opacity=".8" />
      <polyline points={path} fill="none" stroke="#8b7cc8" strokeWidth="3" />
      <line x1={X(borne)} y1="20" x2={X(borne)} y2="170" stroke="#e58bb1" strokeWidth="2" />
      <line x1="10" y1="170" x2="330" y2="170" stroke="#cbb8ea" /></svg>
    <p><Tex tex={`P(X\\le ${fmt(borne, 1).replace(',', '{,}')})=\\Phi\\left(\\dfrac{${fmt(borne, 1).replace(',', '{,}')}-${fmt(mu, 1).replace(',', '{,}')}}{${fmt(sigma, 1).replace(',', '{,}')}}\\right)=\\Phi(${fmt(z, 2).replace(',', '{,}')})\\approx${fmt(Phi(z)).replace(',', '{,}')}`} /> : c'est l'aire rose sous la cloche.</p></div>
}
function Exponentielle() {
  const [lam, setLam] = useState(1); const [borne, setBorne] = useState(1)
  const f = (x: number) => lam * Math.exp(-lam * x)
  const X = (x: number) => 30 + x * 72, Y = (y: number) => 170 - y * 95
  const path = Array.from({ length: 61 }, (_, i) => i * 0.07).map(x => `${X(x)},${Y(f(x))}`).join(' ')
  const aire = Array.from({ length: 61 }, (_, i) => i * 0.07).filter(x => x <= borne).map(x => `${X(x)},${Y(f(x))}`).join(' ')
  return <div className="viz"><h4>⏳ Loi exponentielle : temps d'attente</h4>
    <Slider label="λ (taux)" value={lam} set={setLam} min={0.3} max={3} step={0.1} />
    <Slider label="Borne x (durée)" value={borne} set={setBorne} min={0.1} max={4} step={0.1} />
    <svg viewBox="0 0 340 190" className="svg" role="img" aria-label="Densité exponentielle et aire cumulée">
      <polygon points={`30,170 ${aire} ${X(borne)},170`} fill="#bcd9f2" opacity=".85" />
      <polyline points={path} fill="none" stroke="#8b7cc8" strokeWidth="3" />
      <line x1="10" y1="170" x2="330" y2="170" stroke="#cbb8ea" /></svg>
    <p>Moyenne <Tex tex={`E(X)=\\dfrac1\\lambda=${fmt(1 / lam, 2).replace(',', '{,}')}`} /> · <Tex tex={`P(X\\le ${fmt(borne, 1).replace(',', '{,}')})=1-e^{-${fmt(lam, 1).replace(',', '{,}')}\\times${fmt(borne, 1).replace(',', '{,}')}}=${fmt(1 - Math.exp(-lam * borne)).replace(',', '{,}')}`} /> (aire bleue) · <Tex tex={`P(X>${fmt(borne, 1).replace(',', '{,}')})=${fmt(Math.exp(-lam * borne)).replace(',', '{,}')}`} />.</p></div>
}
const LABS: [string, string, string, any][] = [
  ['urne', '🧫 Urne de cellules', 'Tirages animés 1/10/100/1000 et loi des grands nombres.', Urne],
  ['venn', '⭕ Diagramme de Venn', 'Union, intersection et probabilité conditionnelle en direct.', Venn],
  ['arbre', '🌳 Arbre et Bayes', 'Test de dépistage : prévalence, sensibilité, faux positifs.', Arbre],
  ['descriptive', '📊 Statistique descriptive', 'Histogramme, moyenne, médiane, variance, boîte à moustaches.', Descriptive],
  ['lois', '🔔 Laboratoire des lois', 'Bernoulli, binomiale, géométrique, hypergéométrique, Poisson.', Loi],
  ['densite', '🚌 Densité uniforme', "L'aire sous la densité comme probabilité.", Densite],
  ['germination', '🌱 Germination', 'Simulation binomiale de graines qui germent.', Germination],
  ['fractions', '🍰 Fractions', 'Cercles et rectangles modifiables en direct.', FractionLab],
  ['puissances', '🚀 Puissances', 'Multiplications répétées visualisées.', PuissanceLab],
  ['voyage', '🕰️ Voyage dans le temps', 'Loi des grands nombres : 10 à 10 000 tirages, la fréquence converge vers p.', VoyageTemps],
  ['nuage', '🌿 Nuage et régression', 'Corrélation ρ réglable, point moyen G et droite D(Y/X) en direct.', Nuage],
  ['normale', '🔔 Normale et Φ', 'Cloche μ/σ réglable, aire cumulée Φ avec curseurs.', Normale],
  ['exponentielle', '⏳ Exponentielle', 'Temps d\'attente : λ réglable, F(x)=1−e^(−λx) en direct.', Exponentielle],
]

function Viz({ kind }: { kind: string }) {
  if (kind === 'urne' || kind === 'simulation') return <Urne />
  if (kind === 'venn') return <Venn />
  if (kind === 'arbre') return <Arbre />
  if (kind === 'histogramme' || kind === 'descriptive') return <Descriptive />
  if (kind === 'loi') return <Loi />
  if (kind === 'densite') return <Densite />
  if (kind === 'germination') return <Germination />
  if (kind === 'nuage') return <Nuage />
  if (kind === 'normale') return <Normale />
  if (kind === 'exponentielle') return <Exponentielle />
  return <Urne />
}

export default function App() {
  const [st, setSt] = useState<State>(load)
  const [view, setView] = useState('accueil')
  const [chapId, setChapId] = useState('c1')
  const [lessonId, setLessonId] = useState('')
  const [exId, setExId] = useState('')
  const [query, setQuery] = useState('')
  const [heart, setHeart] = useState(false)
  const [rappelId, setRappelId] = useState('')
  const [labId, setLabId] = useState('urne')
  const [holo, setHolo] = useHolo()
  const openRappel = (id: string) => { setRappelId(id); go('rappel') }
  useEffect(() => { localStorage.setItem('ma-biostat', JSON.stringify(st)) }, [st])
  const allLessons = L.chapitres.flatMap((c: any) => c.lecons.map((l: any) => ({ ...l, chapitre: c.id, chapTitre: c.titre })))
  const lesson = allLessons.find((l: any) => l.id === lessonId)
  const exo = EX.find(e => e.id === exId)
  const progress = Math.round(100 * (st.doneLessons.length + st.doneEx.length) / (allLessons.length + EX.length))
  const go = (v: string) => { setView(v); window.scrollTo(0, 0) }
  const toggle = (key: 'doneLessons' | 'doneEx' | 'favs', id: string) =>
    setSt(s => ({ ...s, [key]: s[key].includes(id) ? s[key].filter(x => x !== id) : [...s[key], id] }))
  const openLesson = (id: string) => { setLessonId(id); setSt(s => ({ ...s, last: id })); go('lecon') }

  return <div className={st.dark ? 'app dark' : 'app'}>
    <header><div className="logo" onClick={() => go('accueil')}>🌸 Fati's Biostat Lab <span className="heartmini">❤️</span></div>
      <nav>{[['accueil', '🏠 Accueil'], ['cours', '📖 Cours'], ['td', '✏️ Exercices TD'], ['quiz', '🎯 Quiz'], ['labos', '🧪 Labos'], ['examen', '🎓 Examen'], ['rappels', '🧮 Rappels maths'], ['favoris', '❤️ Favoris']].map(([v, t]) =>
        <button key={v} className={(view === v || (v === 'cours' && (view === 'chapitre' || view === 'lecon')) || (v === 'td' && view === 'exercice') || (v === 'rappels' && view === 'rappel')) ? 'act' : 'ghost'} onClick={() => go(v)}>{t}</button>)}
        <button className="ghost" onClick={() => setSt(s => ({ ...s, dark: !s.dark }))}>{st.dark ? '☀️ Clair' : '🌙 Sombre'}</button></nav></header>
    <main>
      {view === 'accueil' && <section>
        <div className="hero"><div className="cells" aria-hidden="true">🧫 🌸 🌿 🦠 🌼</div><h1>Fati's Biostat Lab 🌿</h1>
          <p className="sub">Les probabilités, une notion à la fois.</p>
          <p className="welcome">Bienvenue Fati ❤️<br />Un petit espace créé pour toi, pour apprendre, comprendre et réussir à ton rythme.</p>
          <button className="heartbtn" aria-label="Un petit mot pour toi" onClick={() => setHeart(true)}>❤️</button>
          <p>Plateforme construite à partir de tes TD et des cours magistraux fournis (BCG S3, Université Sultan Moulay Slimane, Béni Mellal).
            Chaque notion cite sa source (TD ou page du CM) ; les compléments et corrections sont étiquetés, y compris les erreurs relevées dans les supports.</p>
          <button className="big" onClick={() => st.last ? openLesson(st.last) : go('cours')}>Continuer mon apprentissage →</button>
          <div className="progress"><div style={{ width: progress + '%' }} /></div>
          <p>Progression globale : <b>{progress} %</b> · {st.doneLessons.length}/{allLessons.length} leçons · {st.doneEx.length}/{EX.length} exercices TD</p></div>
        <input className="search" placeholder="🔎 Rechercher une notion, une formule, un exercice…" value={query} onChange={e => setQuery(e.target.value)} />
        {query && <div className="grid">{allLessons.filter((l: any) => (l.titre + l.quoi).toLowerCase().includes(query.toLowerCase())).map((l: any) =>
          <button className="card" key={l.id} onClick={() => openLesson(l.id)}><b><Rich text={l.titre} /></b><span>{l.chapTitre}</span></button>)}
          {EX.filter(e => (e.titre + e.enonce).toLowerCase().includes(query.toLowerCase())).slice(0, 8).map(e =>
            <button className="card" key={e.id} onClick={() => { setExId(e.id); go('exercice') }}><b>{e.td} · Ex. {e.numero}</b><span>{e.titre}</span></button>)}</div>}
        <h2>Tes chapitres</h2><div className="grid">{L.chapitres.map((c: any) => {
          const done = c.lecons.filter((l: any) => st.doneLessons.includes(l.id)).length
          return <button className="card chap" key={c.id} onClick={() => { setChapId(c.id); go('chapitre') }}>
            <b>{c.titre}</b><span>{c.description}</span><span>⏱ {c.duree} · {done}/{c.lecons.length} leçons</span>
            <div className="progress"><div style={{ width: (100 * done / c.lecons.length) + '%' }} /></div></button> })}</div>
        <BadgesCertificat chapitres={L.chapitres} doneLessons={st.doneLessons} totalLessons={allLessons.length} />
        {st.favs.length > 0 && <><h2>⭐ Tes favoris</h2><div className="grid">{allLessons.filter((l: any) => st.favs.includes(l.id)).map((l: any) =>
          <button className="card" key={l.id} onClick={() => openLesson(l.id)}><b><Rich text={l.titre} /></b></button>)}</div></>}
        <h2>Accès rapide</h2><div className="row">
          <button onClick={() => go('examen')}>📝 Fiches et examen blanc</button>
          <button onClick={() => go('quiz')}>🎯 Quiz d'entraînement</button>
          <button onClick={() => go('td')}>✏️ Les {EX.length} exercices des TD</button>
          <button onClick={() => go('labos')}>🧪 Les laboratoires interactifs</button>
          <button onClick={() => go('favoris')}>❤️ Mes favoris</button></div>
      </section>}

      {view === 'cours' && <section><h1>Espace cours</h1><div className="grid">{L.chapitres.map((c: any) =>
        <button className="card chap" key={c.id} onClick={() => { setChapId(c.id); go('chapitre') }}><b>{c.titre}</b><span>{c.description}</span><span>⏱ {c.duree}</span></button>)}</div></section>}

      {view === 'chapitre' && (() => { const c = L.chapitres.find((x: any) => x.id === chapId); return <section>
        <button className="ghost" onClick={() => go('cours')}>← Tous les chapitres</button>
        <h1>{c.titre}</h1><p>{c.description} · ⏱ {c.duree}</p>
        <div className="list">{c.lecons.map((l: any, i: number) =>
          <button className="card" key={l.id} onClick={() => openLesson(l.id)}>
            <b>{st.doneLessons.includes(l.id) ? '✅' : '🌱'} Leçon {i + 1} — <Rich text={l.titre} /></b><span>Source : <Rich text={l.source} /></span></button>)}</div>
        <h2>Exercices TD de ce chapitre</h2><div className="list">{EX.filter(e => e.chapitre === c.id).map(e =>
          <button className="card" key={e.id} onClick={() => { setExId(e.id); go('exercice') }}>
            <b>{st.doneEx.includes(e.id) ? '✅' : '✏️'} {e.td} · Exercice {e.numero} — {e.titre}</b></button>)}</div>
        <div className="row"><button onClick={() => go('quiz')}>🎯 Quiz du chapitre</button>
          <button onClick={() => go('examen')}>📝 Fiche de révision</button></div></section> })()}

      {view === 'lecon' && lesson && <Lesson lesson={lesson} st={st} toggle={toggle} openLesson={openLesson} allLessons={allLessons} go={go} setExId={setExId} openRappel={openRappel} />}

      {view === 'td' && <section><h1>Exercices des TD ({EX.length})</h1>
        <p>Tous les exercices fournis : TD 1 (15), TD 2 (16) et TD scan introductif (5, pages 6 à 10 du scan = doublons).
          Trois modes pour chacun : guidé, autonome, correction.</p>
        {['TD 1', 'TD 2', 'TD scan'].map(td => <div key={td}><h2>{td}</h2><div className="list">
          {EX.filter(e => e.td === td).map(e => <button className="card" key={e.id} onClick={() => { setExId(e.id); go('exercice') }}>
            <b>{st.doneEx.includes(e.id) ? '✅' : '✏️'} Exercice {e.numero} — {e.titre}</b></button>)}</div></div>)}</section>}

      {view === 'exercice' && exo && <Exercice exo={exo} st={st} toggle={toggle} go={go} />}
      {view === 'quiz' && <Quiz st={st} setSt={setSt} />}
      {view === 'examen' && <Examen st={st} setSt={setSt} />}
      {view === 'rappels' && <Rappels openRappel={openRappel} />}
      {view === 'rappel' && <RappelDetail id={rappelId} openRappel={openRappel} go={go} />}

      {view === 'labos' && <section><h1>🧪 Les laboratoires interactifs</h1>
        <p>Manipule, observe, comprends : chaque laboratoire recalcule en direct, avec les formules en vrai LaTeX.</p>
        <HoloToggle on={holo} set={setHolo} />
        <div className="grid">{LABS.map(([id, titre, desc]) =>
          <button className={labId === id ? 'card good' : 'card'} key={id} onClick={() => setLabId(id)}><b>{titre}</b><span>{desc}</span></button>)}</div>
        {(() => { const L2 = LABS.find(l => l[0] === labId); const C = L2 ? L2[3] : Urne; return <div className={holo ? 'holo-stage holo-on' : 'holo-stage'}><C /></div> })()}
      </section>}
      {view === 'favoris' && <section><h1>❤️ Tes favoris</h1>
        {st.favs.length === 0 ? <><p>Aucun favori pour le moment, Fati. Ouvre une leçon et touche « ☆ Ajouter aux favoris » pour la retrouver ici.</p>
          <button onClick={() => go('cours')}>📖 Découvrir les cours</button></>
        : <div className="list">{allLessons.filter((l: any) => st.favs.includes(l.id)).map((l: any) =>
          <button className="card" key={l.id} onClick={() => openLesson(l.id)}><b>⭐ <Rich text={l.titre} /></b><span>{l.chapTitre}</span></button>)}</div>}
      </section>}
    </main>
    {heart && <div className="modalback" onClick={() => setHeart(false)}><div className="modalcard" onClick={e => e.stopPropagation()}>
        <div className="bigheart">❤️</div><h2>Pour toi, Fati ❤️</h2>
        <p>J'ai créé cet espace pour que les maths et les probabilités deviennent un peu plus faciles.</p>
        <p><b>Je crois en toi. Tu vas réussir.</b></p>
        <button onClick={() => setHeart(false)}>Fermer</button></div></div>}

    <nav className="bottomnav">{[['accueil','🏠','Accueil'],['cours','📖','Cours'],['labos','🧪','Labos'],['quiz','🎯','Quiz'],['favoris','❤️','Favoris']].map(([v,i,t]) =>
      <button key={v} className={view === v ? 'act' : ''} onClick={() => go(v)}><span>{i}</span>{t}</button>)}</nav>
    <footer>Fati's Biostat Lab — TD et cours magistraux fournis, compléments et corrections étiquetés. Bon courage Fati, tu vas y arriver 🌸</footer>
  </div>
}

function Lesson({ lesson, st, toggle, openLesson, allLessons, go, setExId, openRappel }: any) {
  const [simple, setSimple] = useState(false); const [answer, setAnswer] = useState(''); const [checked, setChecked] = useState<boolean | null>(null)
  const idx = allLessons.findIndex((l: any) => l.id === lesson.id)
  const steps: [string, any][] = [
    ['1 · C’est quoi ?', lesson.quoi], ['2 · Pourquoi on l’utilise en biologie ?', lesson.pourquoiBio],
    ['4 · La formule', <div className="formula-box"><Rich text={lesson.formule} /></div>],
    ['5 · Décomposer la formule', <ul className="symboles">{lesson.symboles.map((s: any, i: number) => <li key={i}><button className="symlink" title="Ouvrir le rappel correspondant" onClick={() => openRappel(rappelForSymbol(s[0]))}><Rich text={s[0]} /></button> : <Rich text={s[1]} /></li>)}</ul>],
    ['6 · Exemple très simple', lesson.exempleSimple], ['7 · Exemple biologique', lesson.exempleBio]]
  return <section><button className="ghost" onClick={() => go('cours')}>← Cours</button>
    <h1><Rich text={lesson.titre} /></h1><p className="src">Source : <Rich text={lesson.source} /> · {lesson.chapTitre}</p>
    <div className="row"><button className="ghost" onClick={() => toggle('favs', lesson.id)}>{st.favs.includes(lesson.id) ? '⭐ Favori' : '☆ Ajouter aux favoris'}</button>
      <button className="ghost" onClick={() => setSimple(!simple)}>💡 Explique-moi autrement</button></div>
    {simple && <div className="callout">🌈 <b>Explique-moi autrement :</b> <Rich text={lesson.plusSimple} /></div>}
    {steps.slice(0, 2).map(([t, c]) => <div className="step" key={t}><h3>{t}</h3><p><Rich text={c} /></p></div>)}
    <div className="step"><h3>3 · Comprendre visuellement</h3><Viz kind={lesson.visuel} /></div>
    {steps.slice(2).map(([t, c]: any) => <div className="step" key={t}><h3>{t}</h3><div>{typeof c === 'string' ? <p><Rich text={c} /></p> : c}</div></div>)}
    <CalculVisuel chapitre={lesson.chapitre} />
    <div className="step"><h3>8 · À toi de jouer</h3><p><Rich text={lesson.miniExercice.question} /></p>
      <div className="row"><input className="textin small" placeholder="Ta réponse…" value={answer} onChange={e => setAnswer(e.target.value)} />
        <button onClick={() => setChecked(answer.trim().toLowerCase().replace(',', '.') === String(lesson.miniExercice.reponse).toLowerCase().replace(',', '.'))}>Vérifier</button></div>
      {checked !== null && <p className={checked ? 'ok' : 'ko'}>{checked ? '🎉 Bravo Fati, tu as assuré ! ❤️' : "Ce n'est pas grave, prends ton temps. Tu vas y arriver."}
        <br />Réponse : <b><Rich text={lesson.miniExercice.reponse} /></b> — <Rich text={lesson.miniExercice.explication} /></p>}</div>
    <div className="callout retenir">📌 <b>10 · À retenir :</b> <Rich text={lesson.aRetenir} /></div>
    <div className="callout attention">⚠️ <b>Attention à cette erreur :</b> relis le piège de la fiche du chapitre dans le mode Examen, et vérifie toujours l'univers ou le groupe étudié avant de calculer.</div>
    <div className="row">
      <button onClick={() => toggle('doneLessons', lesson.id)}>{st.doneLessons.includes(lesson.id) ? '✅ Leçon terminée' : 'Marquer comme terminée'}</button>
      {st.doneLessons.includes(lesson.id) && <span className="ok">Une nouvelle étape de réussie. Je suis fier de toi !</span>}
      {idx > 0 && <button className="ghost" onClick={() => openLesson(allLessons[idx - 1].id)}>← Leçon précédente</button>}
      {idx < allLessons.length - 1 && <button onClick={() => openLesson(allLessons[idx + 1].id)}>Leçon suivante →</button>}
      <button className="ghost" onClick={() => go('td')}>✏️ Exercices TD liés</button></div></section>
}

function Exercice({ exo, st, toggle, go }: any) {
  const [mode, setMode] = useState('guide'); const [hint, setHint] = useState(0); const [step, setStep] = useState(0); const [mine, setMine] = useState('')
  return <section><button className="ghost" onClick={() => go('td')}>← Tous les exercices</button>
    <h1>{exo.td} · Exercice {exo.numero}</h1><h2>{exo.titre}</h2>
    <div className="card"><b>Énoncé original</b><div className="enonce"><Rich text={exo.enonce} /></div></div>
    <p><b>Données connues :</b> <Rich text={exo.donnees} /><br /><b>Inconnue :</b> <Rich text={exo.inconnue} /><br /><b>Méthode :</b> <Rich text={exo.methode} /></p>
    <div className="row">{[['guide', '🧭 Mode guidé'], ['animation', '🎬 Animation laboratoire'], ['autonome', '✏️ Mode autonome'], ['correction', '✅ Correction']].map(([m, t]) =>
      <button key={m} className={mode === m ? 'act' : 'ghost'} onClick={() => setMode(m)}>{t}</button>)}</div>
    {mode === 'guide' && <div className="step"><h3>Avance étape par étape</h3>
      {exo.indices.slice(0, hint).map((h: string, i: number) => <p key={i}>💡 Indice {i + 1} : <Rich text={h} /></p>)}
      {hint < exo.indices.length && <button onClick={() => setHint(hint + 1)}>Donne-moi un indice</button>}
      {exo.correction.slice(0, step).map((c: string, i: number) => <p key={i}><b>Étape {i + 1}.</b> <Rich text={c} /></p>)}
      {step < exo.correction.length ? <button onClick={() => setStep(step + 1)}>Révéler l’étape suivante</button>
        : <p className="ok">🎉 Réponse finale : <Rich text={exo.reponse} /></p>}</div>}
    {mode === 'animation' && <TdAnimation exo={exo} />}
    {mode === 'autonome' && <div className="step"><h3>À toi, sans correction affichée</h3>
      <textarea className="textin" rows={6} placeholder="Écris ton raisonnement et tes calculs ici…" value={mine} onChange={e => setMine(e.target.value)} />
      {exo.indices.slice(0, hint).map((h: string, i: number) => <p key={i}>💡 <Rich text={h} /></p>)}
      <div className="row">{hint < exo.indices.length && <button className="ghost" onClick={() => setHint(hint + 1)}>Un indice, s’il te plaît</button>}
        <button onClick={() => setMode('correction')}>J’ai fini, voir la correction</button></div></div>}
    {mode === 'correction' && <div className="step"><h3>Correction détaillée</h3>
      {exo.correction.map((c: string, i: number) => <p key={i}><b>Étape {i + 1}.</b> <Rich text={c} /></p>)}
      <p className="ok">✅ Réponse finale : <Rich text={exo.reponse} /></p>
      <h4>⚠️ Erreurs fréquentes</h4><ul>{exo.erreurs.map((e: string, i: number) => <li key={i}><Rich text={e} /></li>)}</ul></div>}
    <button onClick={() => toggle('doneEx', exo.id)}>{st.doneEx.includes(exo.id) ? '✅ Exercice terminé' : 'Marquer comme terminé'}</button></section>
}

function Quiz({ st, setSt }: any) {
  const [chap, setChap] = useState('tous'); const [i, setI] = useState(0); const [picked, setPicked] = useState<number | null>(null)
  const qs = L.quiz.filter((q: any) => chap === 'tous' || q.chapitre === chap)
  const q = qs[i % qs.length]
  const score = Object.values(st.quizScore).filter(Boolean).length
  return <section><h1>Quiz d’entraînement 🎯</h1>
    <div className="row"><button className={chap === 'tous' ? 'act' : 'ghost'} onClick={() => { setChap('tous'); setI(0) }}>Tous</button>
      {L.chapitres.map((c: any) => <button key={c.id} className={chap === c.id ? 'act' : 'ghost'} onClick={() => { setChap(c.id); setI(0) }}>{c.titre.replace('Cours magistral — ','CM · ').split('—')[0]}</button>)}</div>
    <p>Score : <b>{score}</b> bonnes réponses · Question {(i % qs.length) + 1}/{qs.length} · type : {q.type}</p>
    <div className="card"><b><Rich text={q.question} /></b><div className="list">{q.choix.map((c: string, j: number) =>
      <button key={j} className={picked === null ? 'card' : j === q.bonne ? 'card good' : j === picked ? 'card bad' : 'card'}
        onClick={() => { setPicked(j); setSt((s: State) => ({ ...s, streak: j === q.bonne ? (s.streak || 0) + 1 : 0, quizScore: { ...s.quizScore, [q.id]: j === q.bonne } })) }}><Rich text={c} /></button>)}</div>
      {picked !== null && <p className={picked === q.bonne ? 'ok' : 'ko'}>
        {picked === q.bonne ? (st.streak >= 4 ? '✨ Mon petit génie de la biologie ✨' : '🎉 Bravo Fati, tu as assuré ! ❤️') : "Ce n'est pas grave, prends ton temps. Tu vas y arriver."} <Rich text={q.explication} /></p>}
      <button onClick={() => { setI(i + 1); setPicked(null) }}>Question suivante →</button></div></section>
}

function Examen({ st, setSt }: any) {
  const [card, setCard] = useState(0); const [flip, setFlip] = useState(false)
  const [started, setStarted] = useState(false); const [answers, setAnswers] = useState<Record<number, number>>({})
  const [seconds, setSeconds] = useState(1800); const [finished, setFinished] = useState(false)
  useEffect(() => { if (!started || finished) return; const t = setInterval(() => setSeconds(s => Math.max(0, s - 1)), 1000); return () => clearInterval(t) }, [started, finished])
  const total = L.examenBlanc.reduce((s: number, q: any, i: number) => s + (answers[i] === q.bonne ? q.points : 0), 0)
  return <section><h1>Préparation à l’examen 📝</h1>
    <h2>Formules importantes</h2><div className="grid">{L.formules.map((f: any, i: number) =>
      <div className="card" key={i}><b><Rich text={f.nom} /></b><div className="formula-box"><Rich text={f.formule} /></div><span>Quand ? <Rich text={f.quand} /></span></div>)}</div>
    <h2>Erreurs fréquentes à éviter</h2><ul>{L.erreursFrequentes.map((e: string, i: number) => <li key={i}>⚠️ <Rich text={e} /></li>)}</ul>
    <h2>Flashcards 🌸</h2><Flashcards st={st} setSt={setSt} />
    <h2>Examen blanc chronométré <span className="src">(entraînement créé pour réviser, pas un sujet officiel)</span></h2>
    {!started ? <button className="big" onClick={() => setStarted(true)}>Commencer (30 minutes, /20)</button> : <>
      <p>⏱ Temps restant : <b>{Math.floor(seconds / 60)}:{String(seconds % 60).padStart(2, '0')}</b></p>
      {L.examenBlanc.map((q: any, i: number) => <div className="card" key={i}><b>Q{i + 1} ({q.points} pts) — <Rich text={q.question} /></b>
        <div className="list">{q.choix.map((c: string, j: number) =>
          <button key={j} className={finished ? (j === q.bonne ? 'card good' : answers[i] === j ? 'card bad' : 'card') : answers[i] === j ? 'card act' : 'card'}
            onClick={() => !finished && setAnswers({ ...answers, [i]: j })}><Rich text={c} /></button>)}</div>
        {finished && <p>{answers[i] === q.bonne ? '✅' : '❌'} <Rich text={q.explication} /></p>}</div>)}
      {!finished ? <button className="big" onClick={() => setFinished(true)}>Terminer et corriger</button>
        : <div className="callout">🏁 Note : <b>{total} / 20</b>. {total >= 14 ? 'Excellent, tu es prête !' : total >= 10 ? 'Bien ! Revois les questions ratées ci-dessus.' : 'C’est un entraînement : reprends les leçons des questions ratées, puis réessaie.'}
          <br />Bilan : {L.examenBlanc.filter((q: any, i: number) => answers[i] !== q.bonne).length} question(s) à retravailler, corrigées une par une ci-dessus.</div>}</>}
  </section>
}

function rappelForSymbol(sym: string) {
  const t = String(sym).toLowerCase()
  if (t.includes('!')) return 'factorielles'
  if (t.includes('sigma') || t.includes('σ') || t.includes('somme')) return 'sommes-sigma'
  if (t.includes('λ') || t.includes('lambda')) return 'notations-biostatistique'
  if (t.includes('%')) return 'pourcentages'
  if (t.includes('√') || t.includes('racine')) return 'racines-carrees'
  return 'notations-biostatistique'
}

function CalculVisuel({ chapitre }: any) {
  const list = CALCULS.filter((c: any) => c.chapitre === chapitre)
  const [sel, setSel] = useState(0); const [step, setStep] = useState(0); const [open, setOpen] = useState(false)
  if (!list.length) return null
  const calc = list[Math.min(sel, list.length - 1)]
  return <div className="step calcul"><h3>🧮 Voir le calcul étape par étape</h3>
    <div className="row">{list.map((c: any, i: number) =>
      <button key={c.id} className={i === sel ? 'act' : 'ghost'} onClick={() => { setSel(i); setStep(0); setOpen(true) }}>{c.titre}</button>)}</div>
    {!open ? <button onClick={() => setOpen(true)}>Commencer le calcul guidé</button> : <>
      {calc.etapes.slice(0, step + 1).map((e: any, i: number) => <div className="calcstep" key={i}>
        <b>{i + 1}. {e.titre}</b>
        {e.latex && <Tex display tex={e.latex} />}
        <p><Rich text={e.explication} /></p>
        {e.donnees?.length > 0 && <div className="row">{e.donnees.map((d: any, j: number) =>
          <span key={j} className="chip" style={{ background: d.couleur }}><Rich text={d.symbole} /> = <Rich text={d.valeur} /></span>)}</div>}
      </div>)}
      {step < calc.etapes.length - 1
        ? <button onClick={() => setStep(step + 1)}>Étape suivante →</button>
        : <div className="callout">🌿 <b>Interprétation biologique :</b> <Rich text={calc.interpretationBio} /></div>}
    </>}
  </div>
}

function FractionLab() {
  const [num, setNum] = useState(3); const [den, setDen] = useState(4)
  const frac = num / den
  return <div className="viz"><h4>🍰 Laboratoire des fractions</h4>
    <Slider label="Numérateur (parts prises)" value={num} set={(v: number) => setNum(Math.min(v, den))} min={0} max={12} />
    <Slider label="Dénominateur (parts totales)" value={den} set={(v: number) => { setDen(Math.max(1, v)); setNum(Math.min(num, Math.max(1, v))) }} min={1} max={12} />
    <div className="fracbar">{Array.from({ length: den }).map((_, i) =>
      <span key={i} className={i < num ? 'part on' : 'part'} />)}</div>
    <svg viewBox="0 0 120 120" className="svg small">
      {Array.from({ length: den }).map((_, i) => {
        const a1 = (i / den) * 2 * Math.PI - Math.PI / 2, a2 = ((i + 1) / den) * 2 * Math.PI - Math.PI / 2
        const large = den === 1 ? 1 : 0
        return <path key={i} d={`M60,60 L${60 + 52 * Math.cos(a1)},${60 + 52 * Math.sin(a1)} A52,52 0 ${large} 1 ${60 + 52 * Math.cos(a2)},${60 + 52 * Math.sin(a2)} Z`}
          fill={i < num ? '#f2b8d0' : '#e9e4fb'} stroke="#fff" strokeWidth="2" />
      })}</svg>
    <p><Tex tex={`\\dfrac{${num}}{${den}}=${fmt(frac).replace(',', '{,}')}=${fmt(frac * 100, 1).replace(',', '{,}')}\\,\\%`} /> — {num} part{num > 1 ? 's' : ''} sur {den} parts égales.</p>
  </div>
}
function PuissanceLab() {
  const [base, setBase] = useState(2); const [exp, setExp] = useState(4)
  return <div className="viz"><h4>🚀 Laboratoire des puissances</h4>
    <Slider label="Base" value={base} set={setBase} min={2} max={10} />
    <Slider label="Exposant" value={exp} set={setExp} min={0} max={8} />
    <p><Tex display tex={exp === 0 ? `${base}^{0}=1` : `${base}^{${exp}}=\\underbrace{${Array(exp).fill(base).join('\\times ')}}_{${exp}\\ \\text{fois}}=${base ** exp}`} /></p>
    <p>L'exposant compte combien de fois on multiplie la base par elle-même. En probabilités, <Tex tex="p^n" /> apparaît quand un événement de probabilité <Tex tex="p" /> se répète <Tex tex="n" /> fois de suite.</p>
  </div>
}

function Rappels({ openRappel }: any) {
  const [q, setQ] = useState('')
  const list = RAPPELS.filter((r: any) => (r.titre + r.definition).toLowerCase().includes(q.toLowerCase()))
  return <section><h1>Rappels mathématiques 🧮</h1>
    <p>Ta petite bibliothèque de maths, Fati : chaque notion expliquée depuis zéro, avec exemples biologiques et exercices progressifs.</p>
    <input className="search" placeholder="🔎 Rechercher un rappel…" value={q} onChange={e => setQ(e.target.value)} />
    <div className="grid">{list.map((r: any) =>
      <button className="card chap" key={r.id} onClick={() => openRappel(r.id)}>
        <b>{r.titre}</b><span>{r.categorie}</span><span><Rich text={r.definition} /></span></button>)}</div></section>
}

function RappelDetail({ id, openRappel, go }: any) {
  const r = RAPPELS.find((x: any) => x.id === id) || RAPPELS[0]
  const [picked, setPicked] = useState<Record<number, number>>({})
  const [node, setNode] = useState(0); const [choice, setChoice] = useState<number | null>(null)
  if (!r) return null
  return <section><button className="ghost" onClick={() => go('rappels')}>← Tous les rappels</button>
    <h1>{r.titre}</h1><p className="src">{r.categorie} · Lien biostatistique : <Rich text={r.lienChapitres} /></p>
    <div className="step"><h3>C'est quoi ?</h3><p><Rich text={r.definition} /></p><p>💡 <Rich text={r.intuition} /></p></div>
    {r.id === 'fractions' && <FractionLab />}
    {r.id === 'puissances' && <PuissanceLab />}
    {r.formulesCles?.length > 0 && <div className="step"><h3>Formules clés</h3>
      {r.formulesCles.map((f: string, i: number) => <div className="formula-box" key={i}><Rich text={f} /></div>)}</div>}
    <div className="step"><h3>Règles et propriétés</h3><ul>{r.regles.map((x: string, i: number) => <li key={i}><Rich text={x} /></li>)}</ul></div>
    <div className="step"><h3>Exemples pas à pas</h3>{r.exemples.map((e: any, i: number) =>
      <div key={i}><b><Rich text={e.titre} /></b><p><Rich text={e.calcul} /></p><p><Rich text={e.explication} /></p></div>)}</div>
    <div className="callout attention"><b>⚠️ Erreurs fréquentes</b><ul>{r.erreurs.map((x: string, i: number) => <li key={i}><Rich text={x} /></li>)}</ul></div>
    <div className="callout">🌿 <b>Application en biologie :</b> <Rich text={r.applicationBio} /></div>
    {r.arbreDecision && <div className="step"><h3>🧭 Quelle formule dois-je utiliser ?</h3>
      <p><Rich text={r.arbreDecision.modeEmploi} /></p>
      <div className="row">{r.arbreDecision.noeuds.map((n: any, i: number) =>
        <button key={n.id} className={i === node ? 'act' : 'ghost'} onClick={() => { setNode(i); setChoice(null) }}>{n.etape}</button>)}</div>
      {(() => { const n = r.arbreDecision.noeuds[node]; return <div>
        <p><b><Rich text={n.question} /></b></p>
        <div className="list">{n.options.map((o: any, j: number) =>
          <button key={j} className={choice === j ? 'card good' : 'card'} onClick={() => setChoice(j)}><Rich text={o.reponse} /></button>)}</div>
        {choice !== null && <div className="callout"><b><Rich text={n.options[choice].conclusion} /></b>
          <div className="formula-box"><Rich text={n.options[choice].formule} /></div>
          <p>✅ Pourquoi : <Rich text={n.options[choice].pourquoi} /></p>
          <p>🚫 Pourquoi pas les autres : <Rich text={n.options[choice].pasLesAutres} /></p></div>}
      </div> })()}</div>}
    <div className="step"><h3>À toi de jouer</h3>{r.exercices.map((e: any, i: number) => <div key={i} className="card">
      <b><Rich text={e.question} /></b><div className="list">{e.choix.map((c: string, j: number) =>
        <button key={j} className={picked[i] === undefined ? 'card' : j === e.bonne ? 'card good' : picked[i] === j ? 'card bad' : 'card'}
          onClick={() => setPicked({ ...picked, [i]: j })}><Rich text={c} /></button>)}</div>
      {picked[i] !== undefined && <p className={picked[i] === e.bonne ? 'ok' : 'ko'}>
        {picked[i] === e.bonne ? '🎉 Bravo Fati, tu as assuré ! ❤️' : "Ce n'est pas grave, prends ton temps. Tu vas y arriver."} <Rich text={e.explication} /></p>}
    </div>)}</div>
    <div className="row"><button className="ghost" onClick={() => go('rappels')}>← Retour aux rappels</button>
      <button onClick={() => go('cours')}>Retour aux leçons</button></div></section>
}

function Flashcards({ st, setSt }: any) {
  const all = [
    ...L.flashcards.map((c: any, i: number) => ({ ...c, ...(FMETA.meta[i] || {}), key: 'base-' + i })),
    ...(FMETA.supplementaires || []).map((c: any, i: number) => ({ ...c, key: 'supp-' + i }))]
  const [filter, setFilter] = useState('toutes'); const [i, setI] = useState(0); const [flip, setFlip] = useState(false)
  const [rapid, setRapid] = useState(false); const [seconds, setSeconds] = useState(300)
  useEffect(() => { if (!rapid) return; const t = setInterval(() => setSeconds(s => Math.max(0, s - 1)), 1000); return () => clearInterval(t) }, [rapid])
  const now = Date.now()
  const deck = all.filter((c: any) =>
    filter === 'toutes' ? true :
    filter === 'revoir' ? (st.cards?.[c.key]?.level ?? 0) < 2 :
    filter === 'formule' ? c.type === 'formule' :
    filter === 'definition' ? c.type === 'definition' :
    filter.startsWith('c') ? c.chapitre === filter :
    c.difficulte === filter)
  const card = deck.length ? deck[i % deck.length] : null
  const grade = (level: number) => {
    if (!card) return
    const delays = [0, 10 * 60 * 1000, 24 * 3600 * 1000]
    setSt((s: State) => ({ ...s, cards: { ...(s.cards || {}), [card.key]: { level, due: now + delays[level] } } }))
    setFlip(false); setI(i + 1)
  }
  const mastered = all.filter((c: any) => (st.cards?.[c.key]?.level ?? 0) >= 2).length
  return <div>
    <div className="row">
      {[['toutes', 'Toutes'], ['revoir', 'À revoir'], ['formule', 'Formules'], ['definition', 'Définitions'],
        ['facile', 'Facile'], ['moyen', 'Moyen'], ['difficile', 'Difficile'],
        ...L.chapitres.map((c: any) => [c.id, c.titre.replace('Cours magistral — ','CM · ').split('—')[0].trim()])].map(([v, t]: any) =>
        <button key={v} className={filter === v ? 'act' : 'ghost'} onClick={() => { setFilter(v); setI(0); setFlip(false) }}>{t}</button>)}
      <button className={rapid ? 'act' : 'ghost'} onClick={() => { setRapid(!rapid); setSeconds(300) }}>
        ⚡ Révision rapide 5 min{rapid ? ` · ${Math.floor(seconds / 60)}:${String(seconds % 60).padStart(2, '0')}` : ''}</button>
    </div>
    <p>Carte {deck.length ? (i % deck.length) + 1 : 0}/{deck.length} · maîtrisées : <b>{mastered}/{all.length}</b></p>
    <div className="progress"><div style={{ width: (all.length ? 100 * mastered / all.length : 0) + '%' }} /></div>
    {card ? <>
      <div className={flip ? 'flash3d flipped' : 'flash3d'} onClick={() => setFlip(!flip)}>
        <div className="flashinner">
          <div className="flashface front"><span className="tag">{card.chapitre} · {card.difficulte} · {card.type}</span>
            <div className="flashtext"><Rich text={card.recto} /></div><span>Clique pour retourner 🌸</span></div>
          <div className="flashface back"><span className="tag">Réponse</span>
            <div className="flashtext"><Rich text={card.verso} /></div><span>Clique pour revenir</span></div>
        </div></div>
      {flip && <div className="row center">
        <button className="grade revoir" onClick={() => grade(0)}>À revoir</button>
        <button className="grade presque" onClick={() => grade(1)}>Presque compris</button>
        <button className="grade maitrise" onClick={() => grade(2)}>Je maîtrise ❤️</button></div>}
      <div className="row center">
        <button className="ghost" onClick={() => { setI(i - 1 < 0 ? deck.length - 1 : i - 1); setFlip(false) }}>← Précédente</button>
        <button className="ghost" onClick={() => { setI(i + 1); setFlip(false) }}>Suivante →</button></div>
    </> : <p>Aucune carte dans ce filtre pour le moment, Fati 🌸</p>}
  </div>
}
