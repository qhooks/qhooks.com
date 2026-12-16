import{j as t}from"./index-Cw7AnAFb.qauto-e1b082df-74186a75.admit-4cca3b8e-11e0c977.ink-7af516aa-29e36ca9a40f.js";import{r as j,R as g,g as s}from"./Privy-rhuwSdot.qauto-e1b082df-57f694a6.admit-4cca3b8e-2d7d249d.ink-7af516aa-4056c8c5eeba.js";import{l as $,m as a,o as d,i as m}from"./ethers-CxEgrq2M-C9-8AWdW.qauto-e1b082df-38619e5d.admit-4cca3b8e-b7ec7cf8.ink-7af516aa-64877bdbb6b2.js";import{r as k}from"./getFormattedUsdFromLamports-BmYfYx64-CRfFfAIv.js";import{t as y}from"./transaction-oglazAWT-CWh7X8Ll.js";const P=({weiQuantities:e,tokenPrice:n,tokenSymbol:o})=>{let i=a(e),r=n?d(i,n):void 0,l=m(i,o);return t.jsx(c,{children:r||l})},D=({weiQuantities:e,tokenPrice:n,tokenSymbol:o})=>{let i=a(e),r=n?d(i,n):void 0,l=m(i,o);return t.jsx(c,{children:r?t.jsxs(t.Fragment,{children:[t.jsx(S,{children:"USD"}),r==="<$0.01"?t.jsxs(h,{children:[t.jsx(p,{children:"<"}),"$0.01"]}):r]}):l})},F=({quantities:e,tokenPrice:n,tokenSymbol:o="SOL",tokenDecimals:i=9})=>{let r=e.reduce((f,u)=>f+u,0n),l=n&&o==="SOL"&&i===9?k(r,n):void 0,x=o==="SOL"&&i===9?y(r):`${j(r,i)} ${o}`;return t.jsx(c,{children:l?t.jsx(t.Fragment,{children:l==="<$0.01"?t.jsxs(h,{children:[t.jsx(p,{children:"<"}),"$0.01"]}):l}):x})};let c=s.span`
  font-size: 14px;
  line-height: 140%;
  display: flex;
  gap: 4px;
  align-items: center;
`,S=s.span`
  font-size: 12px;
  line-height: 12px;
  color: var(--privy-color-foreground-3);
`,p=s.span`
  font-size: 10px;
`,h=s.span`
  display: flex;
  align-items: center;
`;function v(e,n){return`https://explorer.solana.com/account/${e}?chain=${n}`}const I=e=>t.jsx(w,{href:e.chainType==="ethereum"?$(e.chainId,e.walletAddress):v(e.walletAddress,e.chainId),target:"_blank",children:g(e.walletAddress)});let w=s.a`
  &:hover {
    text-decoration: underline;
  }
`;export{I as S,F as f,D as h,P as p};
