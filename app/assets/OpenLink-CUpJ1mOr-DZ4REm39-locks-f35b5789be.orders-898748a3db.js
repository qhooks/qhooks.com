import{r as t,j as n}from"./index-DHZfOt00-locks-7a9a64be92.orders-697b024945.js";import{g as a}from"./solana-FKzCwqmX-locks-c5a7a05ab7.orders-9ad181e2e1.js";const s=r=>{let[e,o]=t.useState(!1);return n.jsx(i,{color:r.color,href:r.url,target:"_blank",rel:"noreferrer noopener",onClick:()=>{o(!0),setTimeout(()=>o(!1),1500)},justOpened:e,children:r.text})};let i=a.a`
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
