import{j as r}from"./index-Cw7AnAFb.qauto-e1b082df-74186a75.admit-4cca3b8e-11e0c977.ink-7af516aa-29e36ca9a40f.js";import{g as e}from"./Privy-rhuwSdot.qauto-e1b082df-57f694a6.admit-4cca3b8e-2d7d249d.ink-7af516aa-4056c8c5eeba.js";const c=({title:i,description:t,children:n,...o})=>r.jsx(l,{...o,children:r.jsxs(r.Fragment,{children:[r.jsx("h3",{children:i}),typeof t=="string"?r.jsx("p",{children:t}):t,n]})});e(c)`
  margin-bottom: 24px;
`;const g=({title:i,description:t,icon:n,children:o,...s})=>r.jsxs(p,{...s,children:[n||null,r.jsx("h3",{children:i}),t&&typeof t=="string"?r.jsx("p",{children:t}):t,o]});let l=e.div`
  display: flex;
  flex-direction: column;
  justify-content: flex-start;
  align-items: flex-start;
  text-align: left;
  gap: 8px;
  width: 100%;
  margin-bottom: 24px;

  && h3 {
    font-size: 17px;
    color: var(--privy-color-foreground);
  }

  /* Sugar assuming children are paragraphs. Otherwise, handling styling on your own */
  && p {
    color: var(--privy-color-foreground-2);
    font-size: 14px;
  }
`,p=e(l)`
  align-items: center;
  text-align: center;
  gap: 16px;

  h3 {
    margin-bottom: 24px;
  }
`;export{c as n,g as o};
