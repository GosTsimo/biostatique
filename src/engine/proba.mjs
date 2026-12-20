export const fact=n=>{let r=1;for(let i=2;i<=n;i++)r*=i;return r}
export const comb=(n,k)=>k<0||k>n?0:fact(n)/(fact(k)*fact(n-k))
export const binomPmf=(n,p,k)=>comb(n,k)*p**k*(1-p)**(n-k)
export const geomPmf=(p,k)=>k>=1?(1-p)**(k-1)*p:0
export const hyperPmf=(N,K,n,k)=>comb(K,k)*comb(N-K,n-k)/comb(N,n)
export const poissonPmf=(l,k)=>Math.exp(-l)*l**k/fact(k)
export const uniformP=(a,b,x,y)=>Math.max(0,Math.min(y,b)-Math.max(x,a))/(b-a)
export const mean=a=>a.reduce((s,v)=>s+v,0)/a.length
export const median=a=>{const s=[...a].sort((x,y)=>x-y),m=s.length>>1;return s.length%2?s[m]:(s[m-1]+s[m])/2}
export const variance=a=>{const m=mean(a);return mean(a.map(v=>(v-m)**2))}
export const bayes=(pa,pb_a,pb_na)=>pa*pb_a/(pa*pb_a+(1-pa)*pb_na)
