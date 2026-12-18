(globalThis.TURBOPACK||(globalThis.TURBOPACK=[])).push(["object"==typeof document?document.currentScript:void 0,42199,e=>{"use strict";var t=e.i(18879),a=e.i(33490),i=e.i(9416),s=e.i(26209);let r=`
[data-ifams-sheet="page4"] #mainForm .control-label{font-weight:400}
.ifams-sheet{break-after:page}
.ifams-sheet:last-child{break-after:auto}
.ifams-sheet .app-actions,
.ifams-sheet .app-footer-divider,
.ifams-sheet .ifams-footer,
.ifams-sheet .ifams-declaration__submit{display:none!important}
`;e.s(["IfamsPrintDocument",0,function({sheets:e}){let n=(0,a.useRef)({}),[o,f]=(0,a.useState)(!1);return(0,a.useEffect)(()=>{let t=(0,s.x)(),a=[];for(let s of e){let e=n.current[s.id];e&&a.push((0,i.f)(s.id,e,t,{navigate:()=>{},exit:()=>{},readOnly:!0}))}return f(!0),"1"===new URLSearchParams(window.location.search).get("print")&&window.setTimeout(()=>window.print(),300),()=>{for(let e of a)e()}},[e]),(0,t.jsxs)("div",{"data-ifams-print-ready":o?"true":"false",children:[(0,t.jsx)("style",{children:r}),e.map(e=>(0,t.jsx)("div",{className:"ifams-sheet","data-ifams-sheet":e.id,ref:t=>{n.current[e.id]=t},children:e.node},e.id))]})}])}]);