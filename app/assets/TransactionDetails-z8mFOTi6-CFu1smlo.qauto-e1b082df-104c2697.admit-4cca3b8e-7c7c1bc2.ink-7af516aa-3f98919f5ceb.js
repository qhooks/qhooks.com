import{j as e,r as d}from"./index-Cw7AnAFb.qauto-e1b082df-74186a75.admit-4cca3b8e-11e0c977.ink-7af516aa-29e36ca9a40f.js";import{u as p,D as P,g as r}from"./Privy-rhuwSdot.qauto-e1b082df-57f694a6.admit-4cca3b8e-2d7d249d.ink-7af516aa-4056c8c5eeba.js";import{p as S,S as u,h as g}from"./WalletLink-Cco9AD5V-DFmcEvI3.qauto-e1b082df-f57afc49.admit-4cca3b8e-7c421ef0.ink-7af516aa-f91c8301bdee.js";import{i as v}from"./ethers-CxEgrq2M-C9-8AWdW.qauto-e1b082df-38619e5d.admit-4cca3b8e-b7ec7cf8.ink-7af516aa-64877bdbb6b2.js";import{a as f}from"./Layouts-CaU-iybi-D-APDFPg.qauto-e1b082df-25a244ed.admit-4cca3b8e-287c5dca.ink-7af516aa-0a26f9a91dcb.js";import{F as I}from"./ChevronDownIcon-BSlOSHxz.qauto-e1b082df-fb6fcf31.admit-4cca3b8e-8fccd7bd.ink-7af516aa-023406562ff2.js";const h=({label:i,children:n,valueStyles:t})=>e.jsxs(C,{children:[e.jsx("div",{children:i}),e.jsx(B,{style:{...t},children:n})]});let C=r.div`
  display: flex;
  align-items: center;
  justify-content: space-between;
  width: 100%;

  > :first-child {
    color: var(--privy-color-foreground-3);
    text-align: left;
  }

  > :last-child {
    color: var(--privy-color-foreground-2);
    text-align: right;
  }
`,B=r.div`
  font-size: 14px;
  line-height: 100%;
  display: flex;
  align-items: center;
  justify-content: center;
  border-radius: var(--privy-border-radius-full);
  background-color: var(--privy-color-background-2);
  padding: 4px 8px;
`;const A=({gas:i,tokenPrice:n,tokenSymbol:t})=>e.jsxs(f,{style:{paddingBottom:"12px"},children:[e.jsxs(j,{children:[e.jsx(y,{children:"Est. Fees"}),e.jsx("div",{children:e.jsx(g,{weiQuantities:[BigInt(i)],tokenPrice:n,tokenSymbol:t})})]}),n&&e.jsx(m,{children:`${v(BigInt(i),t)}`})]}),F=({value:i,gas:n,tokenPrice:t,tokenSymbol:o})=>{let l=BigInt(i??0)+BigInt(n);return e.jsxs(f,{children:[e.jsxs(j,{children:[e.jsx(y,{children:"Total (including fees)"}),e.jsx("div",{children:e.jsx(g,{weiQuantities:[BigInt(i||0),BigInt(n)],tokenPrice:t,tokenSymbol:o})})]}),t&&e.jsx(m,{children:v(l,o)})]})};let j=r.div`
  display: flex;
  flex-direction: row;
  justify-content: space-between;
  align-items: center;
  padding-top: 4px;
`,m=r.div`
  display: flex;
  flex-direction: row;
  height: 12px;

  font-size: 12px;
  line-height: 12px;
  color: var(--privy-color-foreground-3);
  font-weight: 400;
`,y=r.div`
  font-size: 14px;
  line-height: 22.4px;
  font-weight: 400;
`;const s=d.createContext(void 0),a=d.createContext(void 0),T=({defaultValue:i,children:n})=>{let[t,o]=d.useState(i||null);return e.jsx(s.Provider,{value:{activePanel:t,togglePanel:l=>{o(t===l?null:l)}},children:e.jsx($,{children:n})})},z=({value:i,children:n})=>{let{activePanel:t,togglePanel:o}=d.useContext(s),l=t===i;return e.jsx(a.Provider,{value:{onToggle:()=>o(i),value:i},children:e.jsx(H,{isActive:l?"true":"false","data-open":String(l),children:n})})},D=({children:i})=>{let{activePanel:n}=d.useContext(s),{onToggle:t,value:o}=d.useContext(a),l=n===o;return e.jsxs(e.Fragment,{children:[e.jsxs(V,{onClick:t,"data-open":String(l),children:[e.jsx(W,{children:i}),e.jsx(q,{isactive:l?"true":"false",children:e.jsx(I,{height:"16px",width:"16px",strokeWidth:"2"})})]}),e.jsx(R,{})]})},E=({children:i})=>{let{activePanel:n}=d.useContext(s),{value:t}=d.useContext(a);return e.jsx(L,{"data-open":String(n===t),children:e.jsx(b,{children:i})})},Q=({children:i})=>{let{activePanel:n}=d.useContext(s),{value:t}=d.useContext(a);return e.jsx(b,{children:typeof i=="function"?i({isActive:n===t}):i})};let $=r.div`
  display: flex;
  flex-direction: column;
  width: 100%;
  gap: 8px;
`,V=r.div`
  display: flex;
  justify-content: space-between;
  align-items: center;
  width: 100%;
  cursor: pointer;
  padding-bottom: 8px;
`,R=r.div`
  width: 100%;

  && {
    border-top: 1px solid;
    border-color: var(--privy-color-foreground-4);
  }
  padding-bottom: 12px;
`,W=r.div`
  font-size: 14px;
  font-weight: 500;
  line-height: 19.6px;
  width: 100%;
  padding-right: 8px;
`,H=r.div`
  display: flex;
  flex-direction: column;
  width: 100%;
  overflow: hidden;
  padding: 12px;

  && {
    border: 1px solid;
    border-color: var(--privy-color-foreground-4);
    border-radius: var(--privy-border-radius-md);
  }
`,L=r.div`
  position: relative;
  overflow: hidden;
  transition: max-height 25ms ease-out;

  &[data-open='true'] {
    max-height: 700px;
  }

  &[data-open='false'] {
    max-height: 0;
  }
`,b=r.div`
  display: flex;
  flex-direction: column;
  gap: 12px;
  flex: 1 1 auto;
  min-height: 1px;
`,q=r.div`
  transform: ${i=>i.isactive==="true"?"rotate(180deg)":"rotate(0deg)"};
`;const Y=({from:i,to:n,txn:t,transactionInfo:o,tokenPrice:l,gas:c,tokenSymbol:x})=>{let w=BigInt(t?.value||0);return e.jsx(T,{...P().render.standalone?{defaultValue:"details"}:{},children:e.jsxs(z,{value:"details",children:[e.jsx(D,{children:e.jsxs(G,{children:[e.jsx("div",{children:o?.title||"Details"}),e.jsx(J,{children:e.jsx(S,{weiQuantities:[w],tokenPrice:l,tokenSymbol:x})})]})}),e.jsxs(E,{children:[e.jsx(h,{label:"From",children:e.jsx(u,{walletAddress:i,chainId:t.chainId||p,chainType:"ethereum"})}),e.jsx(h,{label:"To",children:e.jsx(u,{walletAddress:n,chainId:t.chainId||p,chainType:"ethereum"})}),o&&o.action&&e.jsx(h,{label:"Action",children:o.action}),c&&e.jsx(A,{value:t.value,gas:c,tokenPrice:l,tokenSymbol:x})]}),e.jsx(Q,{children:({isActive:k})=>e.jsx(F,{value:t.value,displayFee:k,gas:c||"0x0",tokenPrice:l,tokenSymbol:x})})]})})};let G=r.div`
  display: flex;
  flex-direction: row;
  justify-content: space-between;
`,J=r.div`
  flex-shrink: 0;
  padding-left: 8px;
`;export{Y as V};
