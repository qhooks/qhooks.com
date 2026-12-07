import{r as l,j as a}from"./index-BxXJPL1F-locks-e225442fe5.multi-bb0def6721.safe9-a8adfc5424.js";import{a as z,a8 as E,ab as c,ac as T,ad as U,ae as L,af as R,ag as s,g as w,ah as q}from"./solana-D0iuq09T-locks-f9fd43a3dd.multi-b9496d93c2.safe9-dd53484163.js";import{w as D,b as B}from"./ModalFooter-W9Sd_7dV-BXPX0seh-locks-c4221e0c31.multi-b4eb27ea56.safe9-3a2450f10b.js";import{n as I}from"./Chip-C49w58Hr-DQXWq4IW-locks-0a2d97e715.multi-62905f7377.safe9-dcc1e2c6b0.js";const F=({value:e,onChange:u})=>a.jsx("select",{value:e,onChange:u,children:q.map(i=>a.jsxs("option",{value:i.code,children:[i.code," +",i.callCode]},i.code))}),O=l.forwardRef((e,u)=>{let i=z(),[y,C]=l.useState(!1),{accountType:k}=E(),[r,h]=l.useState(""),[t,j]=l.useState(e.defaultCountry??i?.intl.defaultCountry??"US"),S=c(r,t),g=T(t),N=U(t),P=L(t),x=!S,[b,f]=l.useState(!1),V=P.length,m=o=>{let n=o.target.value;j(n),h(""),e.onChange&&e.onChange({rawPhoneNumber:r,qualifiedPhoneNumber:s(r,n),countryCode:n,isValid:c(r,t)})},v=(o,n)=>{try{let d=o.replace(/\D/g,"")===r.replace(/\D/g,"")?o:g.input(o);h(d),e.onChange&&e.onChange({rawPhoneNumber:d,qualifiedPhoneNumber:s(o,n),countryCode:n,isValid:c(o,n)})}catch(d){console.error("Error processing phone number:",d)}},p=()=>{f(!0);let o=s(r,t);e.onSubmit({rawPhoneNumber:r,qualifiedPhoneNumber:o,countryCode:t,isValid:c(r,t)}).finally(()=>f(!1))};return l.useEffect(()=>{if(e.defaultValue){let o=R(e.defaultValue);g.reset(),m({target:{value:o.countryCode}}),v(o.phone,o.countryCode)}},[e.defaultValue]),a.jsxs(a.Fragment,{children:[a.jsx(K,{children:a.jsxs(A,{$callingCodeLength:V,$stacked:e.stacked,children:[a.jsx(F,{value:t,onChange:m}),a.jsx("input",{ref:u,id:"phone-number-input",className:"login-method-button",type:"tel",placeholder:N,onFocus:()=>C(!0),onChange:o=>{v(o.target.value,t)},onKeyUp:o=>{o.key==="Enter"&&p()},value:r,autoComplete:"tel"}),k!=="phone"||y||e.hideRecent?e.stacked||e.noIncludeSubmitButton?a.jsx("span",{}):a.jsx(D,{isSubmitting:b,onClick:p,disabled:x,children:"Submit"}):a.jsx(I,{color:"gray",children:"Recent"})]})}),e.stacked&&!e.noIncludeSubmitButton?a.jsx(B,{loading:b,loadingText:null,onClick:p,disabled:x,children:"Submit"}):null]})});let K=w.div`
  width: 100%;
`,A=w.label`
  --country-code-dropdown-width: calc(54px + calc(12 * ${e=>e.$callingCodeLength}px));
  --phone-input-extra-padding-left: calc(12px + calc(3 * ${e=>e.$callingCodeLength}px));
  display: block;
  position: relative;
  width: 100%;

  /* Tablet and Up */
  @media (min-width: 441px) {
    --country-code-dropdown-width: calc(52px + calc(10 * ${e=>e.$callingCodeLength}px));
  }

  && > select {
    font-size: 16px;
    height: 24px;
    position: absolute;
    margin: 13px calc(var(--country-code-dropdown-width) / 4);
    line-height: 24px;
    width: var(--country-code-dropdown-width);
    background-color: var(--privy-color-background);
    background-size: auto;
    background-position-x: right;
    cursor: pointer;

    /* Tablet and Up */
    @media (min-width: 441px) {
      font-size: 14px;
      width: var(--country-code-dropdown-width);
    }

    :focus {
      outline: none;
      box-shadow: none;
    }
  }

  && > input {
    font-size: 16px;
    line-height: 24px;
    color: var(--privy-color-foreground);

    overflow: hidden;
    white-space: nowrap;
    text-overflow: ellipsis;

    padding: 12px 88px 12px
      calc(var(--country-code-dropdown-width) + var(--phone-input-extra-padding-left));
    padding-right: ${e=>e.$stacked?"16px":"88px"};
    flex-grow: 1;
    background: var(--privy-color-background);
    border: 1px solid var(--privy-color-foreground-4);
    border-radius: var(--privy-border-radius-md);
    width: 100%;

    :focus {
      outline: none;
      border-color: var(--privy-color-accent);
    }

    :autofill,
    :-webkit-autofill {
      background: var(--privy-color-background);
    }

    /* Tablet and Up */
    @media (min-width: 441px) {
      font-size: 14px;
      padding-right: 78px;
    }
  }

  && > :last-child {
    right: 16px;
    position: absolute;
    top: 50%;
    transform: translate(0, -50%);
  }

  && > button:last-child {
    right: 0;
    line-height: 24px;
    padding: 13px 17px;

    :focus {
      outline: none;
      border-color: var(--privy-color-accent);
    }
  }

  && > input::placeholder {
    color: var(--privy-color-foreground-3);
  }
`;export{O as y};
