// Public reproducible derivation. Dependencies alongside this file: ./vendor/ (MIT noble hashes).
// Hash bytes are curve x candidates, NEVER private scalars. Counter is uint256 big-endian, starting at zero.
import {keccak_256} from './vendor/sha3.js';
const P=0xfffffffffffffffffffffffffffffffffffffffffffffffffffffffefffffc2fn,hex=b=>'0x'+Array.from(b,x=>x.toString(16).padStart(2,'0')).join(''),word=n=>n.toString(16).padStart(64,'0');
function pow(a,n){let r=1n;for(;n;n>>=1n,a=a*a%P)if(n&1n)r=r*a%P;return r;}
export function deriveCanary(){const domain='QHooks Quantum Canary v1',seed=new TextEncoder().encode(domain);for(let counter=0n;;counter++){const input=new Uint8Array(seed.length+32);input.set(seed);input.set(Uint8Array.from(word(counter).match(/../g),x=>parseInt(x,16)),seed.length);const x=BigInt(hex(keccak_256(input)));if(x>=P)continue;const rhs=(x*x%P*x+7n)%P;let y=pow(rhs,(P+1n)/4n);if(y*y%P!==rhs)continue;if(y&1n)y=P-y;const raw=Uint8Array.from((word(x)+word(y)).match(/../g),x=>parseInt(x,16)),publicKey='0x04'+hex(raw).slice(2);return {counter:String(counter),publicKey,address:'0x'+hex(keccak_256(raw)).slice(-40)};}}
