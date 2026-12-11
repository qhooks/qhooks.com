import{r as m,j as e}from"./index-Y0QviEmr.round2-39c3e5864f20.walletloop-b0fe0b9bced1.js";import{g as r}from"./Privy-NPyu4Oz7.round2-57aa4239d882.walletloop-f83af7fe1573.js";import{f as p}from"./ModalFooter-W9Sd_7dV-DIYyUhau.round2-731ed5ba5464.walletloop-76281046ef54.js";import{e as f}from"./ErrorMessage-D8VaAP5m-C_gY71jd.round2-537aa1581210.walletloop-2ccbb017e692.js";import{r as x}from"./LabelXs-oqZNqbm_-D07_wx5A.round2-d84697418d6d.walletloop-12829f1df458.js";import{d as h}from"./Address-jz41Fhgs-BiTwr4oC.round2-2962e8f49081.walletloop-d1dfe9c84f8a.js";import{d as g}from"./shared-FM0rljBt-BJ1UVKhx.round2-83b81744534c.walletloop-cc9164e3b503.js";import{C as j}from"./check-DmE3HPM6.round2-cfa29f039d9e.walletloop-f00ad9d196fd.js";import{C as u}from"./copy-C0xp7Oe_.round2-c3901f4bde1e.walletloop-ca5cbda191ab.js";let v=r(g)`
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
