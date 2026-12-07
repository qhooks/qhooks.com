import{r as t,j as n}from"./index-C2Xgc_Jq-locks-a01c01b5a5.safe9-1ee3e60397.js";import{g as a}from"./Privy-DDGwAD7P-locks-4c9c8741ed.safe9-d677fd10db.js";const s=r=>{let[e,o]=t.useState(!1);return n.jsx(i,{color:r.color,href:r.url,target:"_blank",rel:"noreferrer noopener",onClick:()=>{o(!0),setTimeout(()=>o(!1),1500)},justOpened:e,children:r.text})};let i=a.a`
  display: flex;
  align-items: center;
  gap: 6px;

  && {
    margin: 8px 2px;
    font-size: 14px;
    color: ${r=>r.justOpened?"var(--privy-color-foreground)":r.color||"var(--privy-color-foreground-3)"};
    font-weight: ${r=>r.justOpened?500:"normal"};
    transition: color 350ms ease;

    :focus,
    :active {
      background-color: transparent;
      border: none;
      outline: none;
      box-shadow: none;
    }

    :hover {
      color: ${r=>r.justOpened?"var(--privy-color-foreground)":"var(--privy-color-foreground-2)"};
    }

    :active {
      color: var(--privy-color-foreground);
      font-weight: 500;
    }

    @media (max-width: 440px) {
      margin: 12px 2px;
    }
  }

  svg {
    width: 14px;
    height: 14px;
  }
`;export{s as n};
