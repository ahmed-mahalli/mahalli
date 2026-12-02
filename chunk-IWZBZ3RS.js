import{a as E,b as h}from"./chunk-SQE76S5B.js";var W=E(s=>{"use strict";var C=Symbol.for("react.transitional.element"),J=Symbol.for("react.portal"),Q=Symbol.for("react.fragment"),X=Symbol.for("react.strict_m\
ode"),Z=Symbol.for("react.profiler"),K=Symbol.for("react.consumer"),ee=Symbol.for("react.context"),te=Symbol.for("react.forward_ref"),ne=Symbol.for("react.suspe\
nse"),re=Symbol.for("react.memo"),H=Symbol.for("react.lazy"),oe=Symbol.for("react.activity"),se=Symbol.for("react.view_transition"),P=Symbol.iterator;function ue(e){
return e===null||typeof e!="object"?null:(e=P&&e[P]||e["@@iterator"],typeof e=="function"?e:null)}var M={isMounted:function(){return!1},enqueueForceUpdate:function(){},
enqueueReplaceState:function(){},enqueueSetState:function(){}},$=Object.assign,I={};function v(e,t,n){this.props=e,this.context=t,this.refs=I,this.updater=n||M}
v.prototype.isReactComponent={};v.prototype.setState=function(e,t){if(typeof e!="object"&&typeof e!="function"&&e!=null)throw Error("takes an object of state va\
riables to update or a function which returns an object of state variables.");this.updater.enqueueSetState(this,e,t,"setState")};v.prototype.forceUpdate=function(e){
this.updater.enqueueForceUpdate(this,e,"forceUpdate")};function Y(){}Y.prototype=v.prototype;function N(e,t,n){this.props=e,this.context=t,this.refs=I,this.updater=
n||M}var x=N.prototype=new Y;x.constructor=N;$(x,v.prototype);x.isPureReactComponent=!0;var k=Array.isArray;function T(){}var l={H:null,A:null,T:null,S:null},L=Object.
prototype.hasOwnProperty;function w(e,t,n){var r=n.ref;return{$$typeof:C,type:e,key:t,ref:r!==void 0?r:null,props:n}}function ie(e,t){return w(e.type,t,e.props)}
function b(e){return typeof e=="object"&&e!==null&&e.$$typeof===C}function ae(e){var t={"=":"=0",":":"=2"};return"$"+e.replace(/[=:]/g,function(n){return t[n]})}
var j=/\/+/g;function R(e,t){return typeof e=="object"&&e!==null&&e.key!=null?ae(""+e.key):t.toString(36)}function ce(e){switch(e.status){case"fulfilled":return e.
value;case"rejected":throw e.reason;default:switch(typeof e.status=="string"?e.then(T,T):(e.status="pending",e.then(function(t){e.status==="pending"&&(e.status=
"fulfilled",e.value=t)},function(t){e.status==="pending"&&(e.status="rejected",e.reason=t)})),e.status){case"fulfilled":return e.value;case"rejected":throw e.reason}}
throw e}function d(e,t,n,r,o){var u=typeof e;(u==="undefined"||u==="boolean")&&(e=null);var a=!1;if(e===null)a=!0;else switch(u){case"bigint":case"string":case"\
number":a=!0;break;case"object":switch(e.$$typeof){case C:case J:a=!0;break;case H:return a=e._init,d(a(e._payload),t,n,r,o)}}if(a)return o=o(e),a=r===""?"."+R(
e,0):r,k(o)?(n="",a!=null&&(n=a.replace(j,"$&/")+"/"),d(o,t,n,"",function(A){return A})):o!=null&&(b(o)&&(o=ie(o,n+(o.key==null||e&&e.key===o.key?"":(""+o.key).
replace(j,"$&/")+"/")+a)),t.push(o)),1;a=0;var c=r===""?".":r+":";if(k(e))for(var p=0;p<e.length;p++)r=e[p],u=c+R(r,p),a+=d(r,t,n,u,o);else if(p=ue(e),typeof p==
"function")for(e=p.call(e),p=0;!(r=e.next()).done;)r=r.value,u=c+R(r,p++),a+=d(r,t,n,u,o);else if(u==="object"){if(typeof e.then=="function")return d(ce(e),t,n,
r,o);throw t=String(e),Error("Objects are not valid as a React child (found: "+(t==="[object Object]"?"object with keys {"+Object.keys(e).join(", ")+"}":t)+"). \
If you meant to render a collection of children, use an array instead.")}return a}function g(e,t,n){if(e==null)return e;var r=[],o=0;return d(e,r,"","",function(u){
return t.call(n,u,o++)}),r}function le(e){if(e._status===-1){var t=e._result,n=t();n.then(function(r){(e._status===0||e._status===-1)&&(e._status=1,e._result=r,
n.status===void 0&&(n.status="fulfilled",n.value=r))},function(r){(e._status===0||e._status===-1)&&(e._status=2,e._result=r,n.status===void 0&&(n.status="reject\
ed",n.reason=r))}),e._status===-1&&(e._status=0,e._result=n)}if(e._status===1)return e._result.default;throw e._result}var O=typeof reportError=="function"?reportError:
function(e){if(typeof window=="object"&&typeof window.ErrorEvent=="function"){var t=new window.ErrorEvent("error",{bubbles:!0,cancelable:!0,message:typeof e=="o\
bject"&&e!==null&&typeof e.message=="string"?String(e.message):String(e),error:e});if(!window.dispatchEvent(t))return}else if(typeof process=="object"&&typeof process.
emit=="function"){process.emit("uncaughtException",e);return}console.error(e)};function D(e){var t=l.T,n={};n.types=t!==null?t.types:null,l.T=n;try{var r=e(),o=l.
S;o!==null&&o(n,r),typeof r=="object"&&r!==null&&typeof r.then=="function"&&r.then(T,O)}catch(u){O(u)}finally{t!==null&&n.types!==null&&(t.types=n.types),l.T=t}}
function U(e){var t=l.T;if(t!==null){var n=t.types;n===null?t.types=[e]:n.indexOf(e)===-1&&n.push(e)}else D(U.bind(null,e))}var fe={map:g,forEach:function(e,t,n){
g(e,function(){t.apply(this,arguments)},n)},count:function(e){var t=0;return g(e,function(){t++}),t},toArray:function(e){return g(e,function(t){return t})||[]},
only:function(e){if(!b(e))throw Error("React.Children.only expected to receive a single React element child.");return e}};s.Activity=oe;s.Children=fe;s.Component=
v;s.Fragment=Q;s.Profiler=Z;s.PureComponent=N;s.StrictMode=X;s.Suspense=ne;s.ViewTransition=se;s.__CLIENT_INTERNALS_DO_NOT_USE_OR_WARN_USERS_THEY_CANNOT_UPGRADE=
l;s.__COMPILER_RUNTIME={__proto__:null,c:function(e){return l.H.useMemoCache(e)}};s.addTransitionType=U;s.cache=function(e){return function(){return e.apply(null,
arguments)}};s.cacheSignal=function(){return null};s.cloneElement=function(e,t,n){if(e==null)throw Error("The argument must be a React element, but you passed "+
e+".");var r=$({},e.props),o=e.key;if(t!=null)for(u in t.key!==void 0&&(o=""+t.key),t)!L.call(t,u)||u==="key"||u==="__self"||u==="__source"||u==="ref"&&t.ref===
void 0||(r[u]=t[u]);var u=arguments.length-2;if(u===1)r.children=n;else if(1<u){for(var a=Array(u),c=0;c<u;c++)a[c]=arguments[c+2];r.children=a}return w(e.type,
o,r)};s.createContext=function(e){return e={$$typeof:ee,_currentValue:e,_currentValue2:e,_threadCount:0,Provider:null,Consumer:null},e.Provider=e,e.Consumer={$$typeof:K,
_context:e},e};s.createElement=function(e,t,n){var r,o={},u=null;if(t!=null)for(r in t.key!==void 0&&(u=""+t.key),t)L.call(t,r)&&r!=="key"&&r!=="__self"&&r!=="_\
_source"&&(o[r]=t[r]);var a=arguments.length-2;if(a===1)o.children=n;else if(1<a){for(var c=Array(a),p=0;p<a;p++)c[p]=arguments[p+2];o.children=c}if(e&&e.defaultProps)
for(r in a=e.defaultProps,a)o[r]===void 0&&(o[r]=a[r]);return w(e,u,o)};s.createRef=function(){return{current:null}};s.forwardRef=function(e){return{$$typeof:te,
render:e}};s.isValidElement=b;s.lazy=function(e){return{$$typeof:H,_payload:{_status:-1,_result:e},_init:le}};s.memo=function(e,t){return{$$typeof:re,type:e,compare:t===
void 0?null:t}};s.startTransition=D;s.unstable_useCacheRefresh=function(){return l.H.useCacheRefresh()};s.use=function(e){return l.H.use(e)};s.useActionState=function(e,t,n){
return l.H.useActionState(e,t,n)};s.useCallback=function(e,t){return l.H.useCallback(e,t)};s.useContext=function(e){return l.H.useContext(e)};s.useDebugValue=function(){};
s.useDeferredValue=function(e,t){return l.H.useDeferredValue(e,t)};s.useEffect=function(e,t){return l.H.useEffect(e,t)};s.useEffectEvent=function(e){return l.H.
useEffectEvent(e)};s.useId=function(){return l.H.useId()};s.useImperativeHandle=function(e,t,n){return l.H.useImperativeHandle(e,t,n)};s.useInsertionEffect=function(e,t){
return l.H.useInsertionEffect(e,t)};s.useLayoutEffect=function(e,t){return l.H.useLayoutEffect(e,t)};s.useMemo=function(e,t){return l.H.useMemo(e,t)};s.useOptimistic=
function(e,t){return l.H.useOptimistic(e,t)};s.useReducer=function(e,t,n){return l.H.useReducer(e,t,n)};s.useRef=function(e){return l.H.useRef(e)};s.useState=function(e){
return l.H.useState(e)};s.useSyncExternalStore=function(e,t,n){return l.H.useSyncExternalStore(e,t,n)};s.useTransition=function(){return l.H.useTransition()};s.
version="19.3.1"});var B=E((_e,q)=>{"use strict";q.exports=W()});var z=E(y=>{"use strict";var pe=Symbol.for("react.transitional.element"),de=Symbol.for("react.fragment");function G(e,t,n){var r=null;if(n!==void 0&&(r=""+n),t.
key!==void 0&&(r=""+t.key),"key"in t){n={};for(var o in t)o!=="key"&&(n[o]=t[o])}else n=t;return t=n.ref,{$$typeof:pe,type:e,key:r,ref:t!==void 0?t:null,props:n}}
y.Fragment=de;y.jsx=G;y.jsxs=G});var S=E((Re,V)=>{"use strict";V.exports=z()});var f=h(B()),i=h(S()),_=(0,f.createContext)({path:"/",base:""}),F=()=>{let e=window.location.hash.replace(/^#/,"");return e.startsWith("/")?e:"/"};function ve(){
let[e,t]=(0,f.useState)(F());return(0,f.useEffect)(()=>{let n=()=>t(F());return window.addEventListener("hashchange",n),()=>window.removeEventListener("hashchan\
ge",n)},[]),e}function Te({children:e}){let t=ve();return(0,i.jsx)(_.Provider,{value:{path:t,base:""},children:e})}var me=(e,t)=>{let n=(e+"/"+t).replace(/\/+/g,
"/");return n.length>1&&n.endsWith("/")&&(n=n.slice(0,-1)),n===""?"/":n};function Ee(e,t){if(e.endsWith("/*")){let n=e.slice(0,-2)||"/";return n==="/"?{ok:!0,rest:t}:
t===n?{ok:!0,rest:"/"}:t.startsWith(n+"/")?{ok:!0,rest:t.slice(n.length)||"/"}:{ok:!1,rest:""}}return{ok:t===e,rest:"/"}}function Ce({children:e}){let{path:t,base:n}=(0,f.useContext)(
_),r=null,o=n;return f.default.Children.forEach(e,u=>{if(r!==null||!f.default.isValidElement(u))return;let a=u.props.path||"/",c=a==="/"&&n===""?"/":a.startsWith(
"/")&&n===""?a:me(n,a);Ee(c===""?"/":c,t).ok&&(r=u.props.element,o=c.endsWith("/*")?c.slice(0,-2)||"":n,o==="/"&&(o=""))}),r===null?null:(0,i.jsx)(_.Provider,{value:{
path:t,base:o},children:r})}function Ne(e){return null}function xe({to:e,end:t,children:n}){let{path:r}=(0,f.useContext)(_),o=t?r===e:r===e||e!=="/"&&r.startsWith(
e+"/");return(0,i.jsx)("a",{href:"#"+e,"aria-current":o?"page":void 0,className:o?"active":"",children:n})}var __db=null;function __idb(){return __db||(__db=new Promise((ok,no)=>{try{let q=indexedDB.open("mahalli-store",1);q.onupgradeneeded=()=>q.result.createObjectStore("kv");q.onsuccess=()=>ok(q.result);q.onerror=()=>no(q.error||new Error("IDBError"));q.onblocked=()=>no(new Error("IDBBlocked"))}catch(x){no(x)}}))}
function __idbGet(k){return __idb().then(d=>new Promise((ok,no)=>{let q=d.transaction("kv","readonly").objectStore("kv").get(k);q.onsuccess=()=>ok(q.result);q.onerror=()=>no(q.error)}))}
function __idbSet(k,v){return __idb().then(d=>new Promise((ok,no)=>{let t=d.transaction("kv","readwrite");t.objectStore("kv").put(v,k);t.oncomplete=()=>ok();t.onerror=()=>no(t.error);t.onabort=()=>no(t.error||new Error("AbortError"))}))}
function __nm(x){return x&&x.name?x.name+(x.message?" - "+String(x.message).slice(0,80):""):String(x)}
function __ok(){return{ok:!0}}
function we(e,t){let[n,r]=(0,f.useState)(t),[o,u]=(0,f.useState)(!1),[a,c]=(0,f.useState)(void 0),[sx,setS]=(0,f.useState)("saved"),p=(0,f.useRef)(!1),cur=(0,f.useRef)(t),
persist=async v=>{let s2;try{s2=JSON.stringify(v)}catch(x){return{ok:!1,err:__nm(x)}}if(typeof s2!=="string")return{ok:!1,err:"EmptyData"};let le=null,ie=null;try{window.localStorage.setItem(e,s2)}catch(x){le="localStorage: "+__nm(x)}try{await __idbSet(e,s2)}catch(x){ie="IndexedDB: "+__nm(x)}if(le&&ie){let q="";try{let z=await navigator.storage.estimate();q=" | "+Math.round((z.usage||0)/1048576)+"MB / "+Math.round((z.quota||0)/1048576)+"MB"}catch{}return{ok:!1,err:le+" ; "+ie+q+" | "+Math.round(s2.length/1024)+"KB"}}return{ok:!0,kb:Math.round(s2.length/1024),via:ie?"localStorage":le?"IndexedDB":"both"}},
apply=v=>{cur.current=v;r(v);setS("saving");persist(v).then(z=>{if(z.ok){setS("saved");c(void 0)}else{setS("error");c("\u0645\u0634 \u0642\u0627\u062F\u0631 \u0623\u062D\u0641\u0638 \u0639\u0644\u0649 \u0627\u0644\u062C\u0647\u0627\u0632: "+z.err)}})},
save=()=>persist(cur.current).then(z=>{let d=new Date,h2=String(d.getHours()).padStart(2,"0")+":"+String(d.getMinutes()).padStart(2,"0");if(z.ok){setS("saved");c(void 0);return{ok:!0,time:h2,kb:z.kb,via:z.via}}setS("error");c("\u0645\u0634 \u0642\u0627\u062F\u0631 \u0623\u062D\u0641\u0638 \u0639\u0644\u0649 \u0627\u0644\u062C\u0647\u0627\u0632: "+z.err);return{ok:!1,err:z.err}});
(0,f.useEffect)(()=>{let l=null;try{l=window.localStorage.getItem(e)}catch(x){}__idbGet(e).then(v=>v,()=>void 0).then(v=>{let w=v!=null?v:l;if(w!==null&&w!==void 0&&w!=="undefined"){try{let q=JSON.parse(w);cur.current=q;r(q)}catch{}}p.current=!0,u(!0)})},[e]);return[n,m=>{apply(typeof m==="function"?m(cur.current):m)},{ready:o,message:a,status:sx,save}]}
function be({children:e,lang:t,dir:n}){return(0,i.jsx)("div",{className:"file-card",lang:t,dir:n,children:e})}function Se({title:e,intro:t}){
return(0,i.jsxs)("header",{className:"file-header",children:[(0,i.jsx)("h1",{children:e}),t?(0,i.jsx)("p",{className:"file-intro",children:t}):null]})}function Ae({
children:e}){return(0,i.jsx)("footer",{className:"file-closing",children:e})}function Pe({label:e,heading:t,children:n}){return(0,i.jsxs)("section",{className:"\
file-group",children:[e?t?(0,i.jsx)("h2",{className:"file-group-label",children:e}):(0,i.jsx)("div",{className:"file-group-label",children:e}):null,n]})}function ke({
items:e}){return(0,i.jsx)("dl",{className:"file-facts",children:e.map((t,n)=>(0,i.jsxs)("div",{className:"file-fact",children:[(0,i.jsx)("dt",{children:t.label}),
(0,i.jsx)("dd",{children:t.value})]},n))})}function je({title:e,tone:t,children:n}){return(0,i.jsxs)("div",{className:"file-callout file-callout-"+(t||"note"),children:[
e?(0,i.jsx)("strong",{children:e}):null,(0,i.jsx)("div",{children:n})]})}function Oe({children:e}){return(0,i.jsx)("p",{className:"file-caption",children:e})}function He({
children:e}){return(0,i.jsx)("p",{className:"file-paragraph",children:e})}function Me({label:e,items:t}){return(0,i.jsx)("figure",{className:"file-photos","aria\
-label":e,children:t.map((n,r)=>(0,i.jsx)("img",{src:n.src,alt:n.alt},r))})}function $e({label:e,data:t}){let n=Math.max(1,...t.map(r=>r.value));return(0,i.jsxs)(
"figure",{className:"file-chart",children:[e?(0,i.jsx)("figcaption",{children:e}):null,(0,i.jsx)("div",{className:"file-chart-bars",children:t.map((r,o)=>(0,i.jsxs)(
"div",{className:"file-chart-col",title:r.label+": "+(r.valueLabel??r.value),children:[(0,i.jsx)("div",{className:"file-chart-barwrap",children:(0,i.jsx)("div",
{className:"file-chart-bar",style:{height:Math.max(2,Math.round(r.value/n*100))+"%"}})}),(0,i.jsx)("div",{className:"file-chart-x",children:r.label})]},o))})]})}
function ge({variant:e,compact:t,disabled:n,onClick:r,children:o,...u}){let a="file-btn file-btn-"+(e||"secondary")+(t?" file-btn-compact":"");return(0,i.jsx)("\
button",{type:"button",className:a,disabled:!!n,onClick:r,"aria-label":u["aria-label"],children:o})}function Ie({text:e,label:t,variant:n,compact:r}){let[o,u]=(0,f.useState)(
!1);return(0,i.jsx)(ge,{variant:n||"secondary",compact:r,onClick:async()=>{try{await navigator.clipboard.writeText(e)}catch{let c=document.createElement("textar\
ea");c.value=e,document.body.appendChild(c),c.select(),document.execCommand("copy"),c.remove()}u(!0),setTimeout(()=>u(!1),1500)},children:o?"\u0627\u062A\u0646\u0633\u062E\u062A \u2713":
t||"\u0627\u0646\u0633\u062E"})}function Ye({label:e,value:t,onChange:n,placeholder:r,inputMode:o,dir:u,multiline:a}){return(0,i.jsxs)("label",{className:"file-\
field",children:[(0,i.jsx)("span",{className:"file-control-label",children:e}),a?(0,i.jsx)("textarea",{rows:3,value:t,placeholder:r,dir:u,onChange:c=>n(c.target.
value)}):(0,i.jsx)("input",{value:t,placeholder:r,inputMode:o,dir:u,onChange:c=>n(c.target.value)})]})}function Le({label:e,options:t,value:n,onChange:r}){return(0,i.jsxs)(
"div",{className:"file-choice",children:[e?(0,i.jsx)("span",{className:"file-control-label",children:e}):null,(0,i.jsx)("div",{className:"file-choice-row",role:"\
radiogroup","aria-label":e,children:t.map(o=>(0,i.jsx)("button",{type:"button",role:"radio","aria-checked":o.value===n,className:"file-choice-opt"+(o.value===n?
" selected":""),onClick:()=>r(o.value),children:o.label},o.value))})]})}export{B as a,S as b,Te as c,Ce as d,Ne as e,xe as f,we as g,be as h,Se as i,Ae as j,Pe as k,ke as l,je as m,Oe as n,He as o,Me as p,$e as q,ge as r,Ie as s,Ye as t,
Le as u};
/*! Bundled license information:

react/cjs/react.production.js:
  (**
   * @license React
   * react.production.js
   *
   * Copyright (c) Meta Platforms, Inc. and affiliates.
   *
   * This source code is licensed under the MIT license found in the
   * LICENSE file in the root directory of this source tree.
   *)

react/cjs/react-jsx-runtime.production.js:
  (**
   * @license React
   * react-jsx-runtime.production.js
   *
   * Copyright (c) Meta Platforms, Inc. and affiliates.
   *
   * This source code is licensed under the MIT license found in the
   * LICENSE file in the root directory of this source tree.
   *)
*/
