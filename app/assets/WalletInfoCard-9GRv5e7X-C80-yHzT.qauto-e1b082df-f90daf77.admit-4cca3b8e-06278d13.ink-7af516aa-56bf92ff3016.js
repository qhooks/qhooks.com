import{r as m,j as e}from"./index-Cw7AnAFb.qauto-e1b082df-74186a75.admit-4cca3b8e-11e0c977.ink-7af516aa-29e36ca9a40f.js";import{g as r}from"./Privy-rhuwSdot.qauto-e1b082df-57f694a6.admit-4cca3b8e-2d7d249d.ink-7af516aa-4056c8c5eeba.js";import{f as p}from"./ModalFooter-W9Sd_7dV-DWXtm2Ap.qauto-e1b082df-3b2c98bb.admit-4cca3b8e-67be6307.ink-7af516aa-39e5c0ef781b.js";import{e as f}from"./ErrorMessage-D8VaAP5m-DAFnTqEE.qauto-e1b082df-63744c3a.admit-4cca3b8e-d9647384.ink-7af516aa-7fd4f1fb48fb.js";import{r as x}from"./LabelXs-oqZNqbm_-BdudlDy3.qauto-e1b082df-cf142a91.admit-4cca3b8e-bff04458.ink-7af516aa-f12bbf141710.js";import{d as h}from"./Address-jz41Fhgs-CSfvMpuS.qauto-e1b082df-0af31dd5.admit-4cca3b8e-620d58b8.ink-7af516aa-82fecd2552aa.js";import{d as g}from"./shared-FM0rljBt-DiutiOAh.qauto-e1b082df-c96949d1.admit-4cca3b8e-6024f4ac.ink-7af516aa-82cd4a07be49.js";import{C as j}from"./check-DzjbEg0_.qauto-e1b082df-7d26d2b2.admit-4cca3b8e-ca0fe4f5.ink-7af516aa-c6a851d711b5.js";import{C as u}from"./copy-B8GbTpnw.qauto-e1b082df-d65aa5b0.admit-4cca3b8e-492454f8.ink-7af516aa-44cc8f2da436.js";let v=r(g)`
  && {
    padding: 0.75rem;
    height: 56px;
  }
`,y=r.div`
  display: flex;
  align-items: center;
  justify-content: space-between;
  width: 100%;
`,C=r.div`
  display: flex;
  flex-direction: column;
  gap: 0;
`,w=r.div`
  font-size: 12px;
  line-height: 1rem;
  color: var(--privy-color-foreground-3);
`,b=r(x)`
  text-align: left;
  margin-bottom: 0.5rem;
`,z=r(f)`
  margin-top: 0.25rem;
`,E=r(p)`
  && {
    gap: 0.375rem;
    font-size: 14px;
  }
`;const R=({errMsg:t,balance:i,address:a,className:c,title:n,showCopyButton:d=!1})=>{let[o,l]=m.useState(!1);return m.useEffect(()=>{if(o){let s=setTimeout(()=>l(!1),3e3);return()=>clearTimeout(s)}},[o]),e.jsxs("div",{children:[n&&e.jsx(b,{children:n}),e.jsx(v,{className:c,$state:t?"error":void 0,children:e.jsxs(y,{children:[e.jsxs(C,{children:[e.jsx(h,{address:a,showCopyIcon:!1}),i!==void 0&&e.jsx(w,{children:i})]}),d&&e.jsx(E,{onClick:function(s){s.stopPropagation(),navigator.clipboard.writeText(a).then(()=>l(!0)).catch(console.error)},size:"sm",children:e.jsxs(e.Fragment,o?{children:["Copied",e.jsx(j,{size:14})]}:{children:["Copy",e.jsx(u,{size:14})]})})]})}),t&&e.jsx(z,{children:t})]})};export{R as j};
