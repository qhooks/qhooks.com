import{r as m,j as e}from"./index-glCxOzuh-locks-9668424cf6.safe9-20b2bec7c5.js";import{g as r}from"./Privy-CguE7LLf-locks-c118b5d82c.safe9-e78176990e.js";import{f as p}from"./ModalFooter-W9Sd_7dV-DWHXyE6K-locks-4a3f4619f1.safe9-98ecd6c99a.js";import{e as f}from"./ErrorMessage-D8VaAP5m-BQOmBGsC-locks-df24e79f20.safe9-f34330b2ad.js";import{r as x}from"./LabelXs-oqZNqbm_-UrgcI5PU-locks-0ded2f8445.safe9-452979e0eb.js";import{d as h}from"./Address-jz41Fhgs-DK18dIh3-locks-694b7f4942.safe9-36fff74862.js";import{d as g}from"./shared-FM0rljBt-BFtxdL0V-locks-a42cc45496.safe9-2d65f32852.js";import{C as j}from"./check-Cpc7TyYI-locks-9d511f6db0.safe9-e14ea1752c.js";import{C as u}from"./copy-C-V1ufM5-locks-530cd175f0.safe9-8875192151.js";let v=r(g)`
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
