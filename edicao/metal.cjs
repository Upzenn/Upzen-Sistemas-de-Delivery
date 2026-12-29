// Arte original para o fundo. O relevo é calculado em coordenadas da folha de
// metal para que os veios, as arestas e os reflexos sigam a mesma curva.
const sharp=require('sharp'),path=require('node:path')
const W=2400,H=1410,out=Buffer.alloc(W*H*3)
let seed=2718
const rand=()=>((seed=seed*16807%2147483647)/2147483647)
const sq=x=>x*x,G=x=>Math.exp(-x*x),clip=x=>Math.min(1,Math.max(0,x))
function S(x){x=clip(x);return x*x*(3-2*x)}
const samples=Float32Array.from({length:16001},()=>rand()-.5)
function sheet(x,y){
  const bend=.965-.678*y+.070*Math.sin(5.68*(y-.32))
  const spread=.030+.035*sq(y-.5)*4+.007*Math.cos(y*6)
  const a=(x-bend)/spread
  const n=Math.floor(a),u=a-n
  const f=G((a-2)/9)
  const mask=S((x-.19)/.39)*S((1.24-y)/.38)
  const left=G((a+3.15)/4.9)
  const back=G((a-10)/5)
  const face=.11+.47*G((u-.16)/.20)+.65*(1-u)*(1-u)
  const bevel=G((u-.054)/.021)*.72+G((u-.09)/.064)*.3
  const flank=.6*G((u-.93)/.05)+.14*G((u-.81)/.13)
  const soft=G((y-.26+n*.028)/.23)
  const refl=G((y-.846+n*.021)/.116)
  const fade=G((n+.5)/11)
  const spec=soft*(.26+.78*left)+refl*(1.0-.55*left)
  const grain=samples[(Math.floor(7530+a*136)+16000)%16000]
  const indirect=16*f+15*back
  const rim=G((u-.04)/.012)*(9+60*spec)
  const shine=(bevel+face*.75+flank*.28)*(.23+spec*1.15)+rim*.019
  const diffuse=G((y-.49)/.41)*G((x-.725)/.2)*51
  const ambient=7+12*G((x-.42)/.57)*G(y/.36)+diffuse
  const value=ambient+mask*(indirect+fade*(32*shine+42*spec+grain*7) + (rand()-.5)*4.6)
  return value
}
for(let j=0;j<H;j++)for(let i=0;i<W;i++){
  const y=j/H,x=i/W,k=(j*W+i)*3
  const t=(sheet(x,y)+sheet(x+.4/W,y+.45/H))*.5+(rand()-.5)*3
  out[k]=Math.max(1,Math.min(255,t*.965));out[k+1]=Math.min(255,t+.35);out[k+2]=Math.min(255,t*1.05+1)
}
sharp(out,{raw:{width:W,height:H,channels:3}}).webp({quality:94,effort:5}).toFile(path.resolve(__dirname,'../assets/metal.webp'))
