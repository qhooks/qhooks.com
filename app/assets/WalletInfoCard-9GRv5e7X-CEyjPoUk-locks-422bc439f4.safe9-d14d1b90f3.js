import{r as m,j as e}from"./index-CWzFlUBt-locks-14bb312e5d.safe9-4d95242556.js";import{g as r}from"./Privy-D1vsTBh7-locks-06921cf28a.safe9-935fe275f1.js";import{f as p}from"./ModalFooter-W9Sd_7dV-EGwlxk6--locks-263b8b4651.safe9-112a980d43.js";import{e as f}from"./ErrorMessage-D8VaAP5m-CJIizCOP-locks-1ae08b127c.safe9-52ff547bbb.js";import{r as x}from"./LabelXs-oqZNqbm_-Bd08pAzu-locks-8136a4a561.safe9-985f22b5c8.js";import{d as h}from"./Address-jz41Fhgs-Ce5citeZ-locks-218768a52a.safe9-48c3169798.js";import{d as g}from"./shared-FM0rljBt-oSDZ04wM-locks-e971b0b6db.safe9-7aec90e345.js";import{C as j}from"./check-Cwlp2VaF-locks-684686d9b4.safe9-59a309368e.js";import{C as u}from"./copy-B2GPTPoQ-locks-8bad3949f3.safe9-dff0fbb974.js";let v=r(g)`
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
