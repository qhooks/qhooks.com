import{r as p,j as e}from"./index-CWzFlUBt-locks-14bb312e5d.safe9-4d95242556.js";import{g as s}from"./Privy-D1vsTBh7-locks-06921cf28a.safe9-935fe275f1.js";import{C as f}from"./check-Cwlp2VaF-locks-684686d9b4.safe9-59a309368e.js";import{C as g}from"./copy-B2GPTPoQ-locks-8bad3949f3.safe9-dff0fbb974.js";let a=s.button`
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
