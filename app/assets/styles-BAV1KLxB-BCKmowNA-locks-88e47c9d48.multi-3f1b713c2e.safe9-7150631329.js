import{g as t,E as o}from"./solana-D0iuq09T-locks-f9fd43a3dd.multi-b9496d93c2.safe9-dd53484163.js";import{x as i}from"./ModalFooter-W9Sd_7dV-BXPX0seh-locks-c4221e0c31.multi-b4eb27ea56.safe9-3a2450f10b.js";import{LinkButton as r}from"./LinkPasskeyScreen-B3BK_aGi-D_h-s9FG-locks-9d8fb7907d.multi-4d9b74f1a4.safe9-4cf2520170.js";const s=t.div`
  display: flex;
  flex-direction: column;
  gap: 12px;
  padding-top: 24px;
  padding-bottom: 24px;
`,c=t.div`
  width: 24px;
  height: 24px;
  display: flex;
  justify-content: center;
  align-items: center;

  svg {
    border-radius: var(--privy-border-radius-sm);
  }
`,x=t.div`
  display: flex;
  flex-direction: column;
  justify-content: center;
  align-items: flex-start;
  gap: 8px;
`,l=t.div`
  display: flex;
  align-items: center;
  gap: 4px;
  width: 100%;
  padding: 0 16px;
  border-width: 1px !important;
  border-radius: 12px;
  cursor: text;

  &:focus-within {
    border-color: var(--privy-color-accent);
  }
`;t.div`
  font-size: 42px !important;
`;const n=t.input`
  background-color: var(--privy-color-background);
  width: 100%;

  &:focus {
    outline: none !important;
    border: none !important;
    box-shadow: none !important;
  }

  && {
    font-size: 26px;
  }
`,f=t(n)`
  && {
    font-size: 42px;
  }
`;t.button`
  cursor: pointer;
  padding-left: 4px;
`;const m=t.div`
  font-size: 18px;
`,g=t.div`
  font-size: 12px;
  color: var(--privy-color-foreground-3);
  /* we need this container to maintain a static height if there's no content */
  height: 20px;
`;t.div`
  display: flex;
  flex-direction: row;
  line-height: 22px;
  font-size: 16px;
  text-align: center;
  svg {
    margin: auto;
  }
`,t(r)`
  margin-top: 16px;
`;let e=o`
  from {
    opacity: 0;
  }
  to {
    opacity: 1;
  }
`;t(i)`
  border-radius: var(--privy-border-radius-md) !important;
  animation: ${e} 0.3s ease-in-out;
`;const u=t.a`
  && {
    color: var(--privy-color-accent);
  }

  cursor: pointer;
`;export{x as a,m as c,f as d,s as e,g as l,u as m,c as n,l as p,n as s};
