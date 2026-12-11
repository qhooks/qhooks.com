// leanSPHINCS (scheme 2): an independent model of ethereum/EthLib `EthLib/Cryptography/Sphincs/`
// at commit f0e41b61 (vectors unchanged since dce7a2de, 2026-11-08; vendored spec 1517ebb2 is equivalent,
// see contracts/src/NOTICE: hMsg split into hMsgInput/hMsgCalls with the same bytes). Written from the Lean
// modules in vectors/ethlib-raw/spec, not from any other implementation. Each function names
// the Lean definition it restates. Keccak-256 is the vendored @noble/hashes keccak_256.
//
// verify(pk, msg, sig)       Verify.lean `verify`: pk 32 B (PK.seed ‖ PK.root), msg 32 B, sig 7740 B.
// keyGen(seed)               KeyGen.lean `keyGen`: seed = SK.seed, 32 uniform secret bytes.
// sign(seed, msg)            Sign.lean `sign`: deterministic, stateless.
//
// Never sign more than 2^30 messages with one key. Nothing here or on chain counts them.
import{keccak_256}from'./vendor/hashes/sha3.js';

export const N=16,PK_LEN=32,MSG_LEN=32,SEED_LEN=32,SIG_LEN=7740;
const V=64,TARGET_SUM=128,FORS_TREES=24,FORS_HEIGHT=10,LOWER=8,TOP=10;
const HEIGHT=[LOWER,LOWER,TOP],BELOW=[0,LOWER,2*LOWER];
const TAG=new TextEncoder().encode('leanSPHINCS');
const T={chain:0,pk:1,tree:2,fors:3,roots:4,prf:5,fprf:6,enc:7};
const OPEN=16+FORS_HEIGHT*16,FORS_LEN=FORS_TREES*OPEN;
const layerLen=l=>4+V*16+HEIGHT[l]*16;
const LAYER_OFF=[16+FORS_LEN,16+FORS_LEN+layerLen(0),16+FORS_LEN+layerLen(0)+layerLen(1)];

const bytes=(x,n,what)=>{if(!(x instanceof Uint8Array)||(n!==undefined&&x.length!==n))throw TypeError(what+' must be '+n+' bytes');return x;};
const cat=(...a)=>{let n=0;for(const x of a)n+=x.length;const o=new Uint8Array(n);let p=0;for(const x of a){o.set(x,p);p+=x.length;}return o;};
const be32=(o,p,v)=>{o[p]=v>>>24&255;o[p+1]=v>>>16&255;o[p+2]=v>>>8&255;o[p+3]=v&255;};
const eq=(a,b)=>{if(a.length!==b.length)return false;let d=0;for(let i=0;i<a.length;i++)d|=a[i]^b[i];return d===0;};

// Address.lean `encodeAdrs`: layer 4 ‖ tree 12 ‖ type 4 ‖ keyPair 4 ‖ word2 4 ‖ word3 4, big-endian.
// Trees here are below 2^18, so the 12-byte tree field is 8 zero bytes then BE32(tree).
function adrs(layer,tree,type,keyPair,w2,w3){const a=new Uint8Array(32);be32(a,0,layer);be32(a,12,tree);be32(a,16,type);be32(a,20,keyPair);be32(a,24,w2);be32(a,28,w3);return a;}
// TweakableHash.lean `th`: Trunc_16(Keccak(PK.seed ‖ ADRS ‖ M)).
const th=(seed,a,payload)=>keccak_256(cat(seed,a,payload)).subarray(0,N);
// Types.lean `OtsKey.ofIndex`.
const keyOf=(layer,idx)=>({layer,tree:Math.floor(idx/2**(BELOW[layer]+HEIGHT[layer])),leaf:Math.floor(idx/2**BELOW[layer])%2**HEIGHT[layer]});

// Digest.lean `hMsg`: Trunc_34(Keccak(Z ‖ BE32(0)) ‖ Keccak(Z ‖ BE32(1))), Z = R ‖ PK.seed ‖ PK.root ‖ M.
function hMsg(R,seed,root,msg){const z=cat(R,seed,root,msg,new Uint8Array(4));const d0=keccak_256(z);z[83]=1;const d1=keccak_256(z);return cat(d0,d1).subarray(0,34);}
// Digest.lean `digestLeaves` (msbField, 10 bits each, MSB first), `digestTree`, `digestLeaf`, `digestIndex`.
function digestFields(d){const leaves=[];for(let k=0;k<FORS_TREES;k++){let v=0;for(let b=0;b<FORS_HEIGHT;b++){const p=FORS_HEIGHT*k+b;v=v*2+(d[p>>3]>>(7-(p&7))&1);}leaves.push(v);}
  const tree=((d[30]<<16)|(d[31]<<8)|d[32])%2**18;return{leaves,idx:tree*2**LOWER+d[33]};}

// Encoding.lean `digits` / `codeword?` and Ots.lean `encode`: Th(ADRS_enc(K), M ‖ BE32(c)); a codeword iff Σ digits = 128.
function encode(seed,key,msg,counter){const c=new Uint8Array(4);be32(c,0,counter>>>0);const d=th(seed,adrs(key.layer,key.tree,T.enc,key.leaf,0,0),cat(msg,c));
  const x=new Array(V);let s=0;for(let i=0;i<V;i++){x[i]=d[i>>2]>>(6-2*(i&3))&3;s+=x[i];}return s===TARGET_SUM?x:null;}
// Ots.lean `chainStep`/`chain`: C_{i,mu+1} = Th(ADRS_chain(K,i,mu), C_{i,mu}).
function chain(seed,key,i,start,steps,v){for(let mu=start;mu<start+steps;mu++)v=th(seed,adrs(key.layer,key.tree,T.chain,key.leaf,i,mu),v);return v;}
// Ots.lean `otsLeafHash`: T_v(ADRS_pk(K), ends).
const otsLeafHash=(seed,key,ends)=>th(seed,adrs(key.layer,key.tree,T.pk,key.leaf,0,0),cat(...ends));
// Ots.lean `otsLeaf`.
function otsLeaf(seed,key,msg,counter,y){const x=encode(seed,key,msg,counter);if(!x)return null;return otsLeafHash(seed,key,y.map((v,i)=>chain(seed,key,i,x[i],3-x[i],v)));}
// Merkle climb: the parent at level z, index j hashes (left ‖ right) under nodeAdrs(z, j).
function climb(seed,nodeAdrs,index,leaf,path){let node=leaf,pos=index;for(let z=1;z<=path.length;z++){const sib=path[z-1],j=Math.floor(pos/2);node=th(seed,nodeAdrs(z,j),pos%2===0?cat(node,sib):cat(sib,node));pos=j;}return node;}
// Fors.lean `forsTreeIndex`, `forsLeafHash`, `forsNodeHash`, `treeRecover`, `forsRecover`.
const forsIndex=(k,z,j)=>k*2**(FORS_HEIGHT-z)+j;
function forsRecover(seed,idx,leaves,open){const K=keyOf(0,idx),roots=[];for(let k=0;k<FORS_TREES;k++){const s=leaves[k];
    const leaf=th(seed,adrs(0,K.tree,T.fors,K.leaf,0,forsIndex(k,0,s)),open[k].secret);
    roots.push(climb(seed,(z,j)=>adrs(0,K.tree,T.fors,K.leaf,z,forsIndex(k,z,j)),s,leaf,open[k].path));}
  return th(seed,adrs(0,K.tree,T.roots,K.leaf,0,0),cat(...roots));}

// Serialization.lean `decodeSignature`: fixed offsets, length is the only check.
function decode(sig){const at=(p)=>sig.subarray(p,p+16);const fors=[];for(let k=0;k<FORS_TREES;k++){const b=16+k*OPEN;fors.push({secret:at(b),path:Array.from({length:FORS_HEIGHT},(_,z)=>at(b+16+16*z))});}
  const layers=[0,1,2].map(l=>{const o=LAYER_OFF[l];return{counter:((sig[o]<<24)|(sig[o+1]<<16)|(sig[o+2]<<8)|sig[o+3])>>>0,y:Array.from({length:V},(_,i)=>at(o+4+16*i)),path:Array.from({length:HEIGHT[l]},(_,z)=>at(o+4+V*16+16*z))};});
  return{R:sig.subarray(0,16),fors,layers};}

/** Verify.lean `verify`. Wrong lengths are false, never a throw. */
export function verify(pk,msg,sig){
  if(!(pk instanceof Uint8Array)||!(msg instanceof Uint8Array)||!(sig instanceof Uint8Array)||pk.length!==PK_LEN||msg.length!==MSG_LEN||sig.length!==SIG_LEN)return false;
  const seed=pk.subarray(0,16),root=pk.subarray(16,32),s=decode(sig);
  const{leaves,idx}=digestFields(hMsg(s.R,seed,root,msg));
  let cur=forsRecover(seed,idx,leaves,s.fors);
  for(let l=0;l<3;l++){const K=keyOf(l,idx),L=s.layers[l];const leaf=otsLeaf(seed,K,cur,L.counter,L.y);if(!leaf)return false;
    cur=climb(seed,(z,j)=>adrs(l,K.tree,T.tree,0,z,j),K.leaf,leaf,L.path);}
  return eq(cur,root);}

// ---- Signer (KeyGen.lean, Sign.lean). Secret material stays in this module's caller. ----
const expand=(seed,dom)=>keccak_256(cat(TAG,seed,new Uint8Array([dom])));
function expandKey(skSeed){return{pkSeed:expand(skSeed,0).slice(0,N),skPrf:expand(skSeed,1)};}
// TweakableHash.lean `prf`: Th(PK.seed, ADRS, SK.seed).
const prf=(pkSeed,skSeed,a)=>th(pkSeed,a,skSeed);
function otsPublicLeaf(pkSeed,skSeed,key){const ends=[];for(let i=0;i<V;i++)ends.push(chain(pkSeed,key,i,0,3,prf(pkSeed,skSeed,adrs(key.layer,key.tree,T.prf,key.leaf,i,0))));return otsLeafHash(pkSeed,key,ends);}
// Merkle build: levels[z][j], level 0 = leaves.
function build(seed,height,leafFn,nodeAdrs){const levels=[Array.from({length:2**height},(_,e)=>leafFn(e))];
  for(let z=1;z<=height;z++){const prev=levels[z-1],cur=[];for(let j=0;j<prev.length/2;j++)cur.push(th(seed,nodeAdrs(z,j),cat(prev[2*j],prev[2*j+1])));levels.push(cur);}return levels;}
const pathOf=(levels,e)=>Array.from({length:levels.length-1},(_,z)=>levels[z][Math.floor(e/2**z)^1]);
function buildLayer(pkSeed,skSeed,l,tree){return build(pkSeed,HEIGHT[l],e=>otsPublicLeaf(pkSeed,skSeed,{layer:l,tree,leaf:e}),(z,j)=>adrs(l,tree,T.tree,0,z,j));}
const tops=new Map();// SK.seed hex -> built top tree. Per-process cache; holds public data only.
const hex=b=>Array.from(b,x=>x.toString(16).padStart(2,'0')).join('');
function topOf(pkSeed,skSeed){const k=hex(pkSeed);let t=tops.get(k);if(!t){t=buildLayer(pkSeed,skSeed,2,0);tops.set(k,t);}return t;}

/** KeyGen.lean `keyGen`: returns the 32-byte public key PK.seed ‖ PK.root. */
export function keyGen(skSeed){bytes(skSeed,SEED_LEN,'seed');const{pkSeed}=expandKey(skSeed);return cat(pkSeed,topOf(pkSeed,skSeed)[TOP][0]);}

// Ots.lean `otsSign`: least counter c whose encoding is a codeword; reveal chain i at x_i.
function otsSign(pkSeed,skSeed,key,msg){for(let c=0;c<2**32;c++){const x=encode(pkSeed,key,msg,c);if(!x)continue;
    const y=x.map((xi,i)=>chain(pkSeed,key,i,0,xi,prf(pkSeed,skSeed,adrs(key.layer,key.tree,T.prf,key.leaf,i,0))));return{counter:c,y};}
  throw Error('No admissible encoding');}
const ctr=c=>{const o=new Uint8Array(4);be32(o,0,c);return o;};

/** Sign.lean `sign`: the 7740-byte signature of a 32-byte message. */
export function sign(skSeed,msg){bytes(skSeed,SEED_LEN,'seed');bytes(msg,MSG_LEN,'message');
  const{pkSeed,skPrf}=expandKey(skSeed),top=topOf(pkSeed,skSeed),root=top[TOP][0];
  // Digest.lean `prfMsg`: R = Trunc_16(Keccak(SK.prf ‖ PK.seed ‖ 0x00 ‖ 0x0b ‖ "leanSPHINCS" ‖ M)).
  const R=keccak_256(cat(skPrf,pkSeed,new Uint8Array([0,TAG.length]),TAG,msg)).slice(0,N);
  const{leaves,idx}=digestFields(hMsg(R,pkSeed,root,msg)),K0=keyOf(0,idx);
  const out=[R],roots=[];
  for(let k=0;k<FORS_TREES;k++){// Fors.lean `forsSecret`, `forsLeaves`, `treeOpen`.
    const secret=j=>prf(pkSeed,skSeed,adrs(0,K0.tree,T.fprf,K0.leaf,0,forsIndex(k,0,j)));
    const lv=build(pkSeed,FORS_HEIGHT,j=>th(pkSeed,adrs(0,K0.tree,T.fors,K0.leaf,0,forsIndex(k,0,j)),secret(j)),(z,j)=>adrs(0,K0.tree,T.fors,K0.leaf,z,forsIndex(k,z,j)));
    out.push(secret(leaves[k]),...pathOf(lv,leaves[k]));roots.push(lv[FORS_HEIGHT][0]);}
  let cur=th(pkSeed,adrs(0,K0.tree,T.roots,K0.leaf,0,0),cat(...roots));
  for(let l=0;l<3;l++){const K=keyOf(l,idx),lv=l===2?top:buildLayer(pkSeed,skSeed,l,K.tree);const o=otsSign(pkSeed,skSeed,K,cur);
    out.push(ctr(o.counter),...o.y,...pathOf(lv,K.leaf));cur=lv[HEIGHT[l]][0];}
  const sig=cat(...out);if(sig.length!==SIG_LEN||!verify(cat(pkSeed,root),msg,sig))throw Error('leanSPHINCS self-check failed');return sig;}
