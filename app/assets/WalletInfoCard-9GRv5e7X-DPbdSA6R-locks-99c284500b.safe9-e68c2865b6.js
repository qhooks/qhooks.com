import{r as m,j as e}from"./index-DIkhyIOR-locks-613eaf47cf.safe9-6bb17bc926.js";import{g as r}from"./solana-DwSwNQX_-locks-cf17cfb6f0.safe9-b89717249d.js";import{f as p}from"./ModalFooter-W9Sd_7dV-D5OTSNLR-locks-886971b24e.safe9-bb1d20080f.js";import{e as f}from"./ErrorMessage-D8VaAP5m-dKOa16UR-locks-15e054106b.safe9-0f9ba7175f.js";import{r as x}from"./LabelXs-oqZNqbm_-onKE-Vak-locks-17008e0d4a.safe9-50edc1e4d1.js";import{d as h}from"./Address-jz41Fhgs-Dn12jp50-locks-5ae087c045.safe9-38f711195f.js";import{d as g}from"./shared-FM0rljBt-C-kRgn8e-locks-e54a067f01.safe9-f6562fe0f7.js";import{C as j}from"./check-ycswpBqS-locks-f38ba9582c.safe9-4a02c3c770.js";import{C as u}from"./copy-cjjMSDte-locks-3eefa402fe.safe9-bd0324884d.js";let v=r(g)`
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
