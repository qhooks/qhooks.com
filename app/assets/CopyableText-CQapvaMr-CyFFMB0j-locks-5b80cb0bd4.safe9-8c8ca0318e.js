import{r as p,j as e}from"./index-VehffC12-locks-6c468b3a90.safe9-978ee85487.js";import{g as s}from"./Privy-C0SaEcf6-locks-dce0b0a25c.safe9-92218815c1.js";import{C as f}from"./check-DTaOL_ht-locks-0cd7f9789e.safe9-e8e216b3f1.js";import{C as g}from"./copy-Dhh6YRmT-locks-5e976541c5.safe9-e1c5fb6806.js";let a=s.button`
  display: flex;
  align-items: center;
  justify-content: end;
  gap: 0.5rem;

  && {
    color: var(--privy-color-foreground);
    font-weight: 500;
  }

  svg {
    width: 0.875rem;
    height: 0.875rem;
  }
`,h=s.span`
  display: flex;
  align-items: center;
  gap: 0.25rem;
  font-size: 0.875rem;
  color: var(--privy-color-foreground-2);
`,m=s(f)`
  color: var(--privy-color-icon-success);
  flex-shrink: 0;
`,u=s(g)`
  color: var(--privy-color-icon-muted);
  flex-shrink: 0;
`;function k({children:r,iconOnly:l,value:i,hideCopyIcon:t,onCopy:c,iconSize:o=14,...n}){let[x,d]=p.useState(!1);return e.jsxs(a,{...n,onClick:()=>{navigator.clipboard.writeText(i||(typeof r=="string"?r:"")).then(()=>c?.()).catch(console.error),d(!0),setTimeout(()=>d(!1),1500)},children:[r," ",x?e.jsxs(h,{children:[e.jsx(m,{size:o})," ",!l&&"Copied"]}):!t&&e.jsx(u,{size:o})]})}const w=({value:r,includeChildren:l,children:i,...t})=>{let[c,o]=p.useState(!1),n=()=>{navigator.clipboard.writeText(r).catch(console.error),o(!0),setTimeout(()=>o(!1),1500)};return e.jsxs(e.Fragment,{children:[l?e.jsx(a,{...t,onClick:n,children:i}):e.jsx(e.Fragment,{children:i}),e.jsx(a,{...t,onClick:n,children:c?e.jsx(h,{children:e.jsx(m,{})}):e.jsx(u,{})})]})};export{w as h,k as p};
