// Reused from the owned app/js/pnl-card-qr.mjs; keep the offline QR encoder shared in behavior.
// Offline QR Model 2, byte mode, error correction L (versions 1–8).
// Returns square modules only; caller supplies a four-module-or-larger quiet zone.
const SPECS = [[19,7,1],[34,10,1],[55,15,1],[80,20,1],[108,26,1],[136,18,2],[156,20,2],[194,24,2]];
const ALIGN = [[],[6,18],[6,22],[6,26],[6,30],[6,34],[6,22,38],[6,24,42]];
const mul=(a,b)=>{let n=0;for(;b;b>>>=1){if(b&1)n^=a;a=(a<<1)^((a>>>7)*0x11d);}return n;};
function divisor(degree){const d=Array(degree).fill(0);d[degree-1]=1;let root=1;for(let i=0;i<degree;i++){for(let j=0;j<degree;j++)d[j]=mul(d[j],root)^(j+1<degree?d[j+1]:0);root=mul(root,2);}return d;}
function remainder(bytes,d){const r=Array(d.length).fill(0);for(const b of bytes){const factor=b^r.shift();r.push(0);for(let j=0;j<r.length;j++)r[j]^=mul(d[j],factor);}return r;}
const maskAt=(mask,x,y)=>[
  (x+y)%2===0,y%2===0,x%3===0,(x+y)%3===0,(Math.floor(y/2)+Math.floor(x/3))%2===0,
  x*y%2+x*y%3===0,(x*y%2+x*y%3)%2===0,((x+y)%2+x*y%3)%2===0
][mask];
function penalty(m){const n=m.length;let score=0,dark=0;for(let y=0;y<n;y++){for(let x=0;x<n;x++){dark+=m[y][x]?1:0;if(x&&y&&m[y][x]===m[y-1][x]&&m[y][x]===m[y][x-1]&&m[y][x]===m[y-1][x-1])score+=3;}
  for(const line of [m[y],m.map(r=>r[y])]){let run=1;for(let i=1;i<n;i++){if(line[i]===line[i-1]){run++;if(run===5)score+=3;else if(run>5)score++;}else run=1;}
    const bits=line.map(Number).join('');for(let i=0;i<=n-11;i++)if(['00001011101','10111010000'].includes(bits.slice(i,i+11)))score+=40;
  }}return score+Math.floor(Math.abs(dark*20-n*n*10)/(n*n))*10;}
export function qrMatrix(value, fixedMask){
  if(fixedMask !== undefined && (!Number.isInteger(fixedMask) || fixedMask<0 || fixedMask>7))throw new Error('Invalid QR mask');
  const bytes=new TextEncoder().encode(value);
  const index=SPECS.findIndex(([data])=>4+8+bytes.length*8<=data*8);
  if(index<0)throw new Error('The token link is too long for this PnL card.');
  const version=index+1,[capacity,ecc,blocks]=SPECS[index],bits=[];
  const append=(v,len)=>{for(let i=len-1;i>=0;i--)bits.push((v>>>i)&1);};
  append(4,4);append(bytes.length,8);for(const b of bytes)append(b,8);
  append(0,Math.min(4,capacity*8-bits.length));while(bits.length%8)bits.push(0);
  const data=[];for(let i=0;i<bits.length;i+=8)data.push(bits.slice(i,i+8).reduce((v,b)=>v*2+b,0));
  for(let i=0;data.length<capacity;i++)data.push(i%2?0x11:0xec);
  const per=capacity/blocks,d=divisor(ecc),parts=Array.from({length:blocks},(_,i)=>data.slice(i*per,(i+1)*per));
  const checks=parts.map(p=>remainder(p,d)),words=[];
  for(let i=0;i<per;i++)for(const p of parts)words.push(p[i]);
  for(let i=0;i<ecc;i++)for(const p of checks)words.push(p[i]);
  const n=17+4*version,base=Array.from({length:n},()=>Array(n).fill(false)),fixed=base.map(r=>r.slice());
  const set=(x,y,v)=>{base[y][x]=!!v;fixed[y][x]=true;};
  for(let i=0;i<n;i++){set(6,i,i%2===0);set(i,6,i%2===0);}
  for(const [cx,cy] of [[3,3],[n-4,3],[3,n-4]])for(let dy=-4;dy<=4;dy++)for(let dx=-4;dx<=4;dx++){
    const x=cx+dx,y=cy+dy,dist=Math.max(Math.abs(dx),Math.abs(dy));if(x>=0&&y>=0&&x<n&&y<n)set(x,y,dist!==2&&dist!==4);
  }
  const align=ALIGN[index];for(let j=0;j<align.length;j++)for(let i=0;i<align.length;i++){
    if((i===0&&j===0)||(i===0&&j===align.length-1)||(i===align.length-1&&j===0))continue;
    for(let dy=-2;dy<=2;dy++)for(let dx=-2;dx<=2;dx++)set(align[i]+dx,align[j]+dy,Math.max(Math.abs(dx),Math.abs(dy))!==1);
  }
  function format(mask){const val=8|mask;let rem=val;for(let i=0;i<10;i++)rem=(rem<<1)^((rem>>>9)*0x537);const code=((val<<10)|rem)^0x5412;
    const bit=i=>(code>>>i)&1;
    for(let i=0;i<=5;i++)set(8,i,bit(i));set(8,7,bit(6));set(8,8,bit(7));set(7,8,bit(8));
    for(let i=9;i<15;i++)set(14-i,8,bit(i));for(let i=0;i<8;i++)set(n-1-i,8,bit(i));for(let i=8;i<15;i++)set(8,n-15+i,bit(i));set(8,n-8,true);
  }
  format(0);
  if(version>=7){let rem=version;for(let i=0;i<12;i++)rem=(rem<<1)^((rem>>>11)*0x1f25);const code=(version<<12)|rem;
    for(let i=0;i<18;i++){const a=n-11+i%3,b=Math.floor(i/3);set(a,b,(code>>>i)&1);set(b,a,(code>>>i)&1);}
  }
  const clean=base.map(r=>r.slice());let best=null,bestMask=0,min=Infinity;
  for(let mask=0;mask<8;mask++){
    if(fixedMask !== undefined && mask!==fixedMask)continue;
    for(let y=0;y<n;y++)base[y]=clean[y].slice();format(mask);
    let cursor=0;for(let right=n-1;right>=1;right-=2){if(right===6)right=5;for(let vert=0;vert<n;vert++){
      const y=((right+1)&2)===0?n-1-vert:vert;for(let j=0;j<2;j++){const x=right-j;if(fixed[y][x])continue;
        const bit=cursor<words.length*8?((words[cursor>>>3]>>>(7-(cursor&7)))&1):0;cursor++;base[y][x]=!!(bit^Number(maskAt(mask,x,y)));
      }
    }}const score=penalty(base);if(score<min){min=score;bestMask=mask;best=base.map(r=>r.slice());}
  }
  return {version,mask:bestMask,modules:best};
}
