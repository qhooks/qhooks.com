import{j as r}from"./index-C2eZg4Eh-locks-6e0734146f.safe9-f6c4dbc679.js";import{g as e}from"./Privy-B2qH7w-4-locks-0a3c266cf2.safe9-ce9a2da62d.js";const c=({title:i,description:t,children:n,...o})=>r.jsx(l,{...o,children:r.jsxs(r.Fragment,{children:[r.jsx("h3",{children:i}),typeof t=="string"?r.jsx("p",{children:t}):t,n]})});e(c)`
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
