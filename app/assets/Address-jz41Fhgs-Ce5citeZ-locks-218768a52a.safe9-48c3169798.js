import{r as p,j as e}from"./index-CWzFlUBt-locks-14bb312e5d.safe9-4d95242556.js";import{R as m,g as t}from"./Privy-D1vsTBh7-locks-06921cf28a.safe9-935fe275f1.js";import{f as d}from"./ModalFooter-W9Sd_7dV-EGwlxk6--locks-263b8b4651.safe9-112a980d43.js";import{C as x}from"./check-Cwlp2VaF-locks-684686d9b4.safe9-59a309368e.js";import{C as f}from"./copy-B2GPTPoQ-locks-8bad3949f3.safe9-dff0fbb974.js";const k=({address:r,showCopyIcon:i,url:n,className:a})=>{let[s,c]=p.useState(!1);function l(o){o.stopPropagation(),navigator.clipboard.writeText(r).then(()=>c(!0)).catch(console.error)}return p.useEffect(()=>{if(s){let o=setTimeout(()=>c(!1),3e3);return()=>clearTimeout(o)}},[s]),e.jsxs(h,n?{children:[e.jsx(j,{title:r,className:a,href:`${n}/address/${r}`,target:"_blank",children:m(r)}),i&&e.jsx(d,{onClick:l,size:"sm",style:{gap:"0.375rem"},children:e.jsxs(e.Fragment,s?{children:["Copied",e.jsx(x,{size:16})]}:{children:["Copy",e.jsx(f,{size:16})]})})]}:{children:[e.jsx(g,{title:r,className:a,children:m(r)}),i&&e.jsx(d,{onClick:l,size:"sm",style:{gap:"0.375rem",fontSize:"14px"},children:e.jsxs(e.Fragment,s?{children:["Copied",e.jsx(x,{size:14})]}:{children:["Copy",e.jsx(f,{size:14})]})})]})};let h=t.span`
  display: inline-flex;
  align-items: center;
  gap: 0.5rem;
`,g=t.span`
  font-size: 14px;
  font-weight: 500;
  color: var(--privy-color-foreground);
`,j=t.a`
  font-size: 14px;
  color: var(--privy-color-foreground);
  text-decoration: none;

  &:hover {
    text-decoration: underline;
  }
`;export{k as d};
