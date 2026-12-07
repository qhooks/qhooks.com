import{j as t}from"./index-CpzgizGD-locks-a1089df39e.safe9-259f3f9f33.js";import{r as j,R as g,g as s}from"./Privy-CuBvFS6d-locks-80bc72dea4.safe9-58c78858cc.js";import{l as $,m as a,o as d,i as m}from"./ethers-CxEgrq2M-s4Ib5Bhb-locks-515f59a970.safe9-6aa48f96ef.js";import{r as k}from"./getFormattedUsdFromLamports-BmYfYx64-CRfFfAIv-locks-a20f2b4240.js";import{t as y}from"./transaction-oglazAWT-CWh7X8Ll-locks-31781db66e.js";const P=({weiQuantities:e,tokenPrice:n,tokenSymbol:o})=>{let i=a(e),r=n?d(i,n):void 0,l=m(i,o);return t.jsx(c,{children:r||l})},D=({weiQuantities:e,tokenPrice:n,tokenSymbol:o})=>{let i=a(e),r=n?d(i,n):void 0,l=m(i,o);return t.jsx(c,{children:r?t.jsxs(t.Fragment,{children:[t.jsx(S,{children:"USD"}),r==="<$0.01"?t.jsxs(h,{children:[t.jsx(p,{children:"<"}),"$0.01"]}):r]}):l})},F=({quantities:e,tokenPrice:n,tokenSymbol:o="SOL",tokenDecimals:i=9})=>{let r=e.reduce((f,u)=>f+u,0n),l=n&&o==="SOL"&&i===9?k(r,n):void 0,x=o==="SOL"&&i===9?y(r):`${j(r,i)} ${o}`;return t.jsx(c,{children:l?t.jsx(t.Fragment,{children:l==="<$0.01"?t.jsxs(h,{children:[t.jsx(p,{children:"<"}),"$0.01"]}):l}):x})};let c=s.span`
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
