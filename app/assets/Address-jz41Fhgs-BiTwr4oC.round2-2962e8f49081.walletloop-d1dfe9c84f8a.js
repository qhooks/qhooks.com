import{r as p,j as e}from"./index-Y0QviEmr.round2-39c3e5864f20.walletloop-b0fe0b9bced1.js";import{R as m,g as t}from"./Privy-NPyu4Oz7.round2-57aa4239d882.walletloop-f83af7fe1573.js";import{f as d}from"./ModalFooter-W9Sd_7dV-DIYyUhau.round2-731ed5ba5464.walletloop-76281046ef54.js";import{C as x}from"./check-DmE3HPM6.round2-cfa29f039d9e.walletloop-f00ad9d196fd.js";import{C as f}from"./copy-C0xp7Oe_.round2-c3901f4bde1e.walletloop-ca5cbda191ab.js";const k=({address:r,showCopyIcon:i,url:n,className:a})=>{let[s,c]=p.useState(!1);function l(o){o.stopPropagation(),navigator.clipboard.writeText(r).then(()=>c(!0)).catch(console.error)}return p.useEffect(()=>{if(s){let o=setTimeout(()=>c(!1),3e3);return()=>clearTimeout(o)}},[s]),e.jsxs(h,n?{children:[e.jsx(j,{title:r,className:a,href:`${n}/address/${r}`,target:"_blank",children:m(r)}),i&&e.jsx(d,{onClick:l,size:"sm",style:{gap:"0.375rem"},children:e.jsxs(e.Fragment,s?{children:["Copied",e.jsx(x,{size:16})]}:{children:["Copy",e.jsx(f,{size:16})]})})]}:{children:[e.jsx(g,{title:r,className:a,children:m(r)}),i&&e.jsx(d,{onClick:l,size:"sm",style:{gap:"0.375rem",fontSize:"14px"},children:e.jsxs(e.Fragment,s?{children:["Copied",e.jsx(x,{size:14})]}:{children:["Copy",e.jsx(f,{size:14})]})})]})};let h=t.span`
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
