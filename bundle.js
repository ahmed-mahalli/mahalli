import{a as Iu,b as lu,c as Wo,d as en,e as gt,f as ht,g as Pu,h as $o,i as Io,j as Po,k as El,l as wi,m as le,n as it,p as l0,q as t0,r as kl,s as a0,t as tu,u as ki}from"./chunk-IWZBZ3RS.js";
import{a as Pa,b as st}from"./chunk-SQE76S5B.js";var v0=Pa(F=>{"use strict";function Ii(l,t){var a=l.length;l.push(t);l:for(;0<a;){var u=a-1>>>1,e=l[u];if(0<nn(e,t))l[u]=t,l[a]=e,a=u;else break l}}function yt(l){
return l.length===0?null:l[0]}function fn(l){if(l.length===0)return null;var t=l[0],a=l.pop();if(a!==t){l[0]=a;l:for(var u=0,e=l.length,n=e>>>1;u<n;){var i=2*(u+
1)-1,c=l[i],o=i+1,v=l[o];if(0>nn(c,a))o<e&&0>nn(v,c)?(l[u]=v,l[o]=a,u=o):(l[u]=c,l[i]=a,u=i);else if(o<e&&0>nn(v,a))l[u]=v,l[o]=a,u=o;else break l}}return t}function nn(l,t){
var a=l.sortIndex-t.sortIndex;return a!==0?a:l.id-t.id}F.unstable_now=void 0;typeof performance=="object"&&typeof performance.now=="function"?(u0=performance,F.
unstable_now=function(){return u0.now()}):(Fi=Date,e0=Fi.now(),F.unstable_now=function(){return Fi.now()-e0});var u0,Fi,e0,Ct=[],Ft=[],bs=1,Fl=null,zl=3,Pi=!1,te=!1,
ae=!1,lc=!1,c0=typeof setTimeout=="function"?setTimeout:null,f0=typeof clearTimeout=="function"?clearTimeout:null,n0=typeof setImmediate<"u"?setImmediate:null;function cn(l){
for(var t=yt(Ft);t!==null;){if(t.callback===null)fn(Ft);else if(t.startTime<=l)fn(Ft),t.sortIndex=t.expirationTime,Ii(Ct,t);else break;t=yt(Ft)}}function tc(l){
if(ae=!1,cn(l),!te)if(yt(Ct)!==null)te=!0,uu||(uu=!0,au());else{var t=yt(Ft);t!==null&&ac(tc,t.startTime-l)}}var uu=!1,ue=-1,o0=5,d0=-1;function m0(){return lc?
!0:!(F.unstable_now()-d0<o0)}function Wi(){if(lc=!1,uu){var l=F.unstable_now();d0=l;var t=!0;try{l:{te=!1,ae&&(ae=!1,f0(ue),ue=-1),Pi=!0;var a=zl;try{t:{for(cn(
l),Fl=yt(Ct);Fl!==null&&!(Fl.expirationTime>l&&m0());){var u=Fl.callback;if(typeof u=="function"){Fl.callback=null,zl=Fl.priorityLevel;var e=u(Fl.expirationTime<=
l);if(l=F.unstable_now(),typeof e=="function"){Fl.callback=e,cn(l),t=!0;break t}Fl===yt(Ct)&&fn(Ct),cn(l)}else fn(Ct);Fl=yt(Ct)}if(Fl!==null)t=!0;else{var n=yt(
Ft);n!==null&&ac(tc,n.startTime-l),t=!1}}break l}finally{Fl=null,zl=a,Pi=!1}t=void 0}}finally{t?au():uu=!1}}}var au;typeof n0=="function"?au=function(){n0(Wi)}:
typeof MessageChannel<"u"?($i=new MessageChannel,i0=$i.port2,$i.port1.onmessage=Wi,au=function(){i0.postMessage(null)}):au=function(){c0(Wi,0)};var $i,i0;function ac(l,t){
ue=c0(function(){l(F.unstable_now())},t)}F.unstable_IdlePriority=5;F.unstable_ImmediatePriority=1;F.unstable_LowPriority=4;F.unstable_NormalPriority=3;F.unstable_Profiling=
null;F.unstable_UserBlockingPriority=2;F.unstable_cancelCallback=function(l){l.callback=null};F.unstable_forceFrameRate=function(l){0>l||125<l?console.error("forceFrameRate takes a positive int between 0 and 125, forcing frame rates higher than 125 fps is not supported"):o0=0<l?Math.floor(1e3/l):5};F.unstable_getCurrentPriorityLevel=
function(){return zl};F.unstable_next=function(l){switch(zl){case 1:case 2:case 3:var t=3;break;default:t=zl}var a=zl;zl=t;try{return l()}finally{zl=a}};F.unstable_requestPaint=
function(){lc=!0};F.unstable_runWithPriority=function(l,t){switch(l){case 1:case 2:case 3:case 4:case 5:break;default:l=3}var a=zl;zl=l;try{return t()}finally{zl=
a}};F.unstable_scheduleCallback=function(l,t,a){var u=F.unstable_now();switch(typeof a=="object"&&a!==null?(a=a.delay,a=typeof a=="number"&&0<a?u+a:u):a=u,l){case 1:
var e=-1;break;case 2:e=250;break;case 5:e=1073741823;break;case 4:e=1e4;break;default:e=5e3}return e=a+e,l={id:bs++,callback:t,priorityLevel:l,startTime:a,expirationTime:e,
sortIndex:-1},a>u?(l.sortIndex=a,Ii(Ft,l),yt(Ct)===null&&l===yt(Ft)&&(ae?(f0(ue),ue=-1):ae=!0,ac(tc,a-u))):(l.sortIndex=e,Ii(Ct,l),te||Pi||(te=!0,uu||(uu=!0,au()))),
l};F.unstable_shouldYield=m0;F.unstable_wrapCallback=function(l){var t=zl;return function(){var a=zl;zl=t;try{return l.apply(this,arguments)}finally{zl=a}}}});var g0=Pa((qy,s0)=>{"use strict";s0.exports=v0()});var r0=Pa(Tl=>{"use strict";var Ss=Iu();function y0(l){var t="https://react.dev/errors/"+l;if(1<arguments.length){t+="?args[]="+encodeURIComponent(arguments[1]);
for(var a=2;a<arguments.length;a++)t+="&args[]="+encodeURIComponent(arguments[a])}return"Minified React error #"+l+"; visit "+t+" for the full message or use the non-minified dev environment for full errors and additional helpful warnings."}function Wt(){}var Nl={d:{f:Wt,r:function(){throw Error(y0(522))},D:Wt,C:Wt,L:Wt,
m:Wt,X:Wt,S:Wt,M:Wt},p:0,findDOMNode:null},zs=Symbol.for("react.portal"),Ts=Symbol.for("react.recoverable"),h0=Symbol.for("react.optimistic_key");function ps(l,t,a){
var u=3<arguments.length&&arguments[3]!==void 0?arguments[3]:null;return{$$typeof:zs,key:u==null?null:u===h0?h0:""+u,children:l,containerInfo:t,implementation:a}}
var ee=Ss.__CLIENT_INTERNALS_DO_NOT_USE_OR_WARN_USERS_THEY_CANNOT_UPGRADE;function on(l,t){if(l==="font")return"";if(typeof t=="string")return t==="use-credentials"?t:""}Tl.__DOM_INTERNALS_DO_NOT_USE_OR_WARN_USERS_THEY_CANNOT_UPGRADE=Nl;Tl.browser=function(l){return{$$typeof:Ts,_reason:l}};Tl.createPortal=function(l,t){
var a=2<arguments.length&&arguments[2]!==void 0?arguments[2]:null;if(!t||t.nodeType!==1&&t.nodeType!==9&&t.nodeType!==11)throw Error(y0(299));return ps(l,t,null,
a)};Tl.flushSync=function(l){var t=ee.T,a=Nl.p;try{if(ee.T=null,Nl.p=2,l)return l()}finally{ee.T=t,Nl.p=a,Nl.d.f()}};Tl.preconnect=function(l,t){typeof l=="string"&&(t?(t=t.crossOrigin,t=typeof t=="string"?t==="use-credentials"?t:"":void 0):t=null,Nl.d.C(l,t))};Tl.prefetchDNS=function(l){typeof l=="string"&&Nl.d.D(l)};
Tl.preinit=function(l,t){if(typeof l=="string"&&t&&typeof t.as=="string"){var a=t.as,u=on(a,t.crossOrigin),e=typeof t.integrity=="string"?t.integrity:void 0,n=typeof t.
fetchPriority=="string"?t.fetchPriority:void 0;a==="style"?Nl.d.S(l,typeof t.precedence=="string"?t.precedence:void 0,{crossOrigin:u,integrity:e,fetchPriority:n}):
a==="script"&&Nl.d.X(l,{crossOrigin:u,integrity:e,fetchPriority:n,nonce:typeof t.nonce=="string"?t.nonce:void 0})}};Tl.preinitModule=function(l,t){if(typeof l==
"string")if(typeof t=="object"&&t!==null){if(t.as==null||t.as==="script"){var a=on(t.as,t.crossOrigin);Nl.d.M(l,{crossOrigin:a,integrity:typeof t.integrity=="string"?t.integrity:void 0,nonce:typeof t.nonce=="string"?t.nonce:void 0,fetchPriority:typeof t.fetchPriority=="string"?t.fetchPriority:void 0})}}else t==null&&Nl.
d.M(l)};Tl.preload=function(l,t){if(typeof l=="string"&&typeof t=="object"&&t!==null&&typeof t.as=="string"){var a=t.as,u=on(a,t.crossOrigin);Nl.d.L(l,a,{crossOrigin:u,
integrity:typeof t.integrity=="string"?t.integrity:void 0,nonce:typeof t.nonce=="string"?t.nonce:void 0,type:typeof t.type=="string"?t.type:void 0,fetchPriority:typeof t.
fetchPriority=="string"?t.fetchPriority:void 0,referrerPolicy:typeof t.referrerPolicy=="string"?t.referrerPolicy:void 0,imageSrcSet:typeof t.imageSrcSet=="string"?t.imageSrcSet:void 0,imageSizes:typeof t.imageSizes=="string"?t.imageSizes:void 0,media:typeof t.media=="string"?t.media:void 0})}};Tl.preloadModule=function(l,t){
if(typeof l=="string")if(t){var a=on(t.as,t.crossOrigin);Nl.d.m(l,{as:typeof t.as=="string"&&t.as!=="script"?t.as:void 0,crossOrigin:a,integrity:typeof t.integrity==
"string"?t.integrity:void 0,nonce:typeof t.nonce=="string"?t.nonce:void 0,fetchPriority:typeof t.fetchPriority=="string"?t.fetchPriority:void 0})}else Nl.d.m(l)};
Tl.requestFormReset=function(l){Nl.d.r(l)};Tl.unstable_batchedUpdates=function(l,t){return l(t)};Tl.useFormState=function(l,t,a){return ee.H.useFormState(l,t,a)};
Tl.useFormStatus=function(){return ee.H.useHostTransitionStatus()};Tl.version="19.3.1"});var z0=Pa((Gy,S0)=>{"use strict";function b0(){if(!(typeof __REACT_DEVTOOLS_GLOBAL_HOOK__>"u"||typeof __REACT_DEVTOOLS_GLOBAL_HOOK__.checkDCE!="function"))try{__REACT_DEVTOOLS_GLOBAL_HOOK__.
checkDCE(b0)}catch(l){console.error(l)}}b0(),S0.exports=r0()});var is=Pa(Li=>{"use strict";var cl=g0(),nm=Iu(),Es=z0();function S(l){var t="https://react.dev/errors/"+l;if(1<arguments.length){t+="?args[]="+encodeURIComponent(
arguments[1]);for(var a=2;a<arguments.length;a++)t+="&args[]="+encodeURIComponent(arguments[a])}return"Minified React error #"+l+"; visit "+t+" for the full message or use the non-minified dev environment for full errors and additional helpful warnings."}function im(l){return!(!l||l.nodeType!==1&&l.nodeType!==9&&l.nodeType!==
11)}function Ke(l){for(var t=l,a=t;a&&!a.alternate;)t=a,(t.flags&4098)!==0&&(l=t.return),a=t.return;for(;t.return;)t=t.return;return t.tag===3?l:null}function cm(l){
if(l.tag===13){var t=l.memoizedState;if(t===null&&(l=l.alternate,l!==null&&(t=l.memoizedState)),t!==null)return t.dehydrated}return null}function fm(l){if(l.tag===
31){var t=l.memoizedState;if(t===null&&(l=l.alternate,l!==null&&(t=l.memoizedState)),t!==null)return t.dehydrated}return null}function T0(l){if(Ke(l)!==l)throw Error(
S(188))}function Ns(l){var t=l.alternate;if(!t){if(t=Ke(l),t===null)throw Error(S(188));return t!==l?null:l}for(var a=l,u=t;;){var e=a.return;if(e===null)break;
var n=e.alternate;if(n===null){if(u=e.return,u!==null){a=u;continue}break}if(e.child===n.child){for(n=e.child;n;){if(n===a)return T0(e),l;if(n===u)return T0(e),
t;n=n.sibling}throw Error(S(188))}if(a.return!==u.return)a=e,u=n;else{for(var i=!1,c=e.child;c;){if(c===a){i=!0,a=e,u=n;break}if(c===u){i=!0,u=e,a=n;break}c=c.sibling}
if(!i){for(c=n.child;c;){if(c===a){i=!0,a=n,u=e;break}if(c===u){i=!0,u=n,a=e;break}c=c.sibling}if(!i)throw Error(S(189))}}if(a.alternate!==u)throw Error(S(190))}
if(a.tag!==3)throw Error(S(188));return a.stateNode.current===a?l:t}function om(l){var t=l.tag;if(t===5||t===26||t===27||t===6)return l;for(l=l.child;l!==null;){
if(t=om(l),t!==null)return t;l=l.sibling}return null}function Bl(l,t,a,u,e,n){for(;l!==null;){if((l.tag===5||l.tag===27||l.tag===6)&&a(l,u,e,n)||(l.tag!==22||l.
memoizedState===null)&&(t||l.tag!==5&&l.tag!==27)&&Bl(l.child,t,a,u,e,n))return!0;l=l.sibling}return!1}function ka(l){for(l=l.return;l!==null;){if(l.tag===3||l.
tag===5||l.tag===27)return l;l=l.return}return null}function p0(l){var t=!1;for(l=l.return;l!==null&&(l.tag===4&&(t=!0),!(l.tag===3||l.tag===5||l.tag===27));)l=
l.return;return t}function dm(l){var t=[null,null],a=ka(l);return a===null||mm(t,l,a.child,{foundSelf:!1}),t}function mm(l,t,a,u){for(;a!==null;){if(a===t)u.foundSelf=
!0;else if(a.tag===5||a.tag===27||a.tag===6){if(u.foundSelf)return l[1]=a,!0;l[0]=a}else if((a.tag!==22||a.memoizedState===null)&&mm(l,t,a.child,u))return!0;a=a.
sibling}return!1}function il(l){switch(l.tag){case 5:case 27:case 6:return l.stateNode;case 3:return l.stateNode.containerInfo;default:throw Error(S(559))}}var du=null,
Rc=null;function Os(l,t,a){return l===a?!0:l===t?(du=l,!0):!1}function As(l,t,a){return l===a?(Rc=l,!1):l===t?(Rc!==null&&(du=l),!0):!1}function E0(l){if(l===null)
return null;do l=l===null?null:l.return;while(l&&l.tag!==5&&l.tag!==27&&l.tag!==3);return l||null}function Bc(l,t,a){for(var u=0,e=l;e;e=a(e))u++;e=0;for(var n=t;n;n=
a(n))e++;for(;0<u-e;)l=a(l),u--;for(;0<e-u;)t=a(t),e--;for(;u--;){if(l===t||t!==null&&l===t.alternate)return l;l=a(l),t=a(t)}return null}var L=Object.assign,xs=Symbol.
for("react.element"),dn=Symbol.for("react.transitional.element"),me=Symbol.for("react.portal"),mu=Symbol.for("react.fragment"),vm=Symbol.for("react.strict_mode"),
qc=Symbol.for("react.profiler"),sm=Symbol.for("react.consumer"),pt=Symbol.for("react.context"),Jf=Symbol.for("react.forward_ref"),Yc=Symbol.for("react.suspense"),
Gc=Symbol.for("react.suspense_list"),wf=Symbol.for("react.memo"),la=Symbol.for("react.lazy"),Qc=Symbol.for("react.activity"),_s=Symbol.for("react.legacy_hidden"),
Ds=Symbol.for("react.memo_cache_sentinel"),Xc=Symbol.for("react.view_transition"),Ms=Symbol.for("react.recoverable"),N0=Symbol.iterator;function ne(l){return l===
null||typeof l!="object"?null:(l=N0&&l[N0]||l["@@iterator"],typeof l=="function"?l:null)}var Us=Symbol.for("react.client.reference");function Vc(l){if(l==null)return null;
if(typeof l=="function")return l.$$typeof===Us?null:l.displayName||l.name||null;if(typeof l=="string")return l;switch(l){case mu:return"Fragment";case qc:return"Profiler";case vm:return"StrictMode";case Yc:return"Suspense";case Gc:return"SuspenseList";case Qc:return"Activity";case Xc:return"ViewTransition"}if(typeof l==
"object")switch(l.$$typeof){case me:return"Portal";case pt:return l.displayName||"Context";case sm:return(l._context.displayName||"Context")+".Consumer";case Jf:
var t=l.render;return l=l.displayName,l||(l=t.displayName||t.name||"",l=l!==""?"ForwardRef("+l+")":"ForwardRef"),l;case wf:return t=l.displayName||null,t!==null?
t:Vc(l.type)||"Memo";case la:t=l._payload,l=l._init;try{return Vc(l(t))}catch{}}return null}var ve=Array.isArray,x=nm.__CLIENT_INTERNALS_DO_NOT_USE_OR_WARN_USERS_THEY_CANNOT_UPGRADE,
q=Es.__DOM_INTERNALS_DO_NOT_USE_OR_WARN_USERS_THEY_CANNOT_UPGRADE,Ba={pending:!1,data:null,method:null,action:null},Zc=[],vu=-1;function Dt(l){return{current:l}}
function hl(l){0>vu||(l.current=Zc[vu],Zc[vu]=null,vu--)}function w(l,t){vu++,Zc[vu]=l.current,l.current=t}var At=Dt(null),De=Dt(null),oa=Dt(null),Wn=Dt(null);function $n(l,t){
switch(w(oa,t),w(De,l),w(At,null),t.nodeType){case 9:case 11:l=(l=t.documentElement)&&(l=l.namespaceURI)?Gd(l):0;break;default:if(l=t.tagName,t=t.namespaceURI)t=
Gd(t),l=B1(t,l);else switch(l){case"svg":l=1;break;case"math":l=2;break;default:l=0}}hl(At),w(At,l)}function Cu(){hl(At),hl(De),hl(oa)}function jc(l){var t=l.memoizedState;
t!==null&&(Zu._currentValue=t.memoizedState,w(Wn,l)),t=At.current;var a=B1(t,l.type);t!==a&&(w(De,l),w(At,a))}function In(l){De.current===l&&(hl(At),hl(De)),Wn.
current===l&&(hl(Wn),Zu._currentValue=Ba)}var uc,O0;function It(l){if(uc===void 0)try{throw Error()}catch(a){var t=a.stack.trim().match(/\n( *(at )?)/);uc=t&&t[1]||
"",O0=-1<a.stack.indexOf(`
    at`)?" (<anonymous>)":-1<a.stack.indexOf("@")?"@unknown:0:0":""}return`
`+uc+l+O0}var ec=!1;function nc(l,t){if(!l||ec)return"";ec=!0;var a=Error.prepareStackTrace;Error.prepareStackTrace=void 0;try{var u={DetermineComponentFrameRoot:function(){
try{if(t){var b=function(){throw Error()};if(Object.defineProperty(b.prototype,"props",{set:function(){throw Error()}}),typeof Reflect=="object"&&Reflect.construct){
try{Reflect.construct(b,[])}catch(z){var m=z}Reflect.construct(l,[],b)}else{try{b.call()}catch(z){m=z}b=!1;try{var h=Object.getOwnPropertyDescriptor(l.prototype,
"props");Object.defineProperty(l.prototype,"props",{configurable:!0,set:function(){throw Error()}}),b=!0,new l}finally{b&&(h!==void 0?Object.defineProperty(l.prototype,
"props",h):delete l.prototype.props)}}}else{try{throw Error()}catch(z){m=z}(b=l())&&typeof b.catch=="function"&&b.catch(function(){})}}catch(z){if(z&&m&&typeof z.
stack=="string")return[z.stack,m.stack]}return[null,null]}};u.DetermineComponentFrameRoot.displayName="DetermineComponentFrameRoot";var e=Object.getOwnPropertyDescriptor(
u.DetermineComponentFrameRoot,"name");e&&e.configurable&&Object.defineProperty(u.DetermineComponentFrameRoot,"name",{value:"DetermineComponentFrameRoot"});var n=u.
DetermineComponentFrameRoot(),i=n[0],c=n[1];if(i&&c){var o=i.split(`
`),v=c.split(`
`);for(e=u=0;u<o.length&&!o[u].includes("DetermineComponentFrameRoot");)u++;for(;e<v.length&&!v[e].includes("DetermineComponentFrameRoot");)e++;if(u===o.length||
e===v.length)for(u=o.length-1,e=v.length-1;1<=u&&0<=e&&o[u]!==v[e];)e--;for(;1<=u&&0<=e;u--,e--)if(o[u]!==v[e]){if(u!==1||e!==1)do if(u--,e--,0>e||o[u]!==v[e]){
var y=`
`+o[u].replace(" at new "," at ");return l.displayName&&y.includes("<anonymous>")&&(y=y.replace("<anonymous>",l.displayName)),y}while(1<=u&&0<=e);break}}}finally{
ec=!1,Error.prepareStackTrace=a}return(a=l?l.displayName||l.name:"")?It(a):""}function Cs(l,t){switch(l.tag){case 26:case 27:case 5:return It(l.type);case 16:return It(
"Lazy");case 13:return l.child!==t&&t!==null?It("Suspense Fallback"):It("Suspense");case 19:return It("SuspenseList");case 0:case 15:return nc(l.type,!1);case 11:
return nc(l.type.render,!1);case 1:return nc(l.type,!0);case 31:return It("Activity");case 30:return It("ViewTransition");default:return""}}function A0(l){try{var t="",
a=null;do t+=Cs(l,a),a=l,l=l.return;while(l);return t}catch(u){return`
Error generating stack: `+u.message+`
`+u.stack}}var Lc=Object.prototype.hasOwnProperty,kf=cl.unstable_scheduleCallback,ic=cl.unstable_cancelCallback,Hs=cl.unstable_shouldYield,Rs=cl.unstable_requestPaint,
Zl=cl.unstable_now,Bs=cl.unstable_getCurrentPriorityLevel,gm=cl.unstable_ImmediatePriority,hm=cl.unstable_UserBlockingPriority,Pn=cl.unstable_NormalPriority,qs=cl.
unstable_LowPriority,ym=cl.unstable_IdlePriority,Ys=cl.log,Gs=cl.unstable_setDisableYieldValue,Je=null,jl=null;function ua(l){if(typeof Ys=="function"&&Gs(l),jl&&
typeof jl.setStrictMode=="function")try{jl.setStrictMode(Je,l)}catch{}}var Ll=Math.clz32?Math.clz32:Vs,Qs=Math.log,Xs=Math.LN2;function Vs(l){return l>>>=0,l===
0?32:31-(Qs(l)/Xs|0)|0}var mn=256,vn=262144,sn=4194304;function Ma(l){var t=l&42;if(t!==0)return t;switch(l&-l){case 1:return 1;case 2:return 2;case 4:return 4;case 8:
return 8;case 16:return 16;case 32:return 32;case 64:return 64;case 128:return 128;case 256:case 512:case 1024:case 2048:case 4096:case 8192:case 16384:case 32768:case 65536:case 131072:
return l&-l;case 262144:case 524288:case 1048576:case 2097152:return l&3932160;case 4194304:case 8388608:case 16777216:case 33554432:return l&62914560;case 67108864:
return 67108864;case 134217728:return 134217728;case 268435456:return 268435456;case 536870912:return 536870912;case 1073741824:return 0;default:return l}}function Oi(l,t,a){
var u=l.pendingLanes;if(u===0)return 0;var e=0,n=l.suspendedLanes,i=l.pingedLanes;l=l.warmLanes;var c=u&134217727;return c!==0?(u=c&~n,u!==0?e=Ma(u):(i&=c,i!==0?
e=Ma(i):a||(a=c&~l,a!==0&&(e=Ma(a))))):(c=u&~n,c!==0?e=Ma(c):i!==0?e=Ma(i):a||(a=u&~l,a!==0&&(e=Ma(a)))),e===0?0:t!==0&&t!==e&&(t&n)===0&&(n=e&-e,a=t&-t,n>=a||n===
32&&(a&4194048)!==0)?t:e}function we(l,t){return(l.pendingLanes&~(l.suspendedLanes&~l.pingedLanes)&t)===0}function rm(l,t){(t&8)!==0&&(t|=t&32);var a=l.entangledLanes;
if(a!==0)for(l=l.entanglements,a&=t;0<a;){var u=31-Ll(a),e=1<<u;t|=l[u],a&=~e}return t}function Zs(l,t){switch(l){case 1:case 2:case 4:case 8:case 64:return t+250;case 16:case 32:case 128:case 256:case 512:case 1024:case 2048:case 4096:case 8192:case 16384:case 32768:case 65536:case 131072:case 262144:case 524288:case 1048576:case 2097152:
return t+5e3;case 4194304:case 8388608:case 16777216:case 33554432:return-1;case 67108864:case 134217728:case 268435456:case 536870912:case 1073741824:return-1;default:
return-1}}function bm(){var l=sn;return sn<<=1,(sn&62914560)===0&&(sn=4194304),l}function cc(l){for(var t=[],a=0;31>a;a++)t.push(l);return t}function ke(l,t){l.
pendingLanes|=t,t!==268435456&&(l.suspendedLanes=0,l.pingedLanes=0,l.warmLanes=0)}function js(l,t,a,u,e,n){var i=l.pendingLanes;l.pendingLanes=a,l.suspendedLanes=
0,l.pingedLanes=0,l.warmLanes=0,l.expiredLanes&=a,l.entangledLanes&=a,l.errorRecoveryDisabledLanes&=a,l.shellSuspendCounter=0;var c=l.entanglements,o=l.expirationTimes,
v=l.hiddenUpdates;for(a=i&~a;0<a;){var y=31-Ll(a),b=1<<y;c[y]=0,o[y]=-1;var m=v[y];if(m!==null)for(v[y]=null,y=0;y<m.length;y++){var h=m[y];h!==null&&(h.lane&=-536870913)}
a&=~b}u!==0&&Sm(l,u,0),n!==0&&e===0&&l.tag!==0&&(l.suspendedLanes|=n&~(i&~t))}function Sm(l,t,a){l.pendingLanes|=t,l.suspendedLanes&=~t;var u=31-Ll(t);l.entangledLanes|=
t,l.entanglements[u]=l.entanglements[u]|1073741824|a&261930}function zm(l,t){var a=l.entangledLanes|=t;for(l=l.entanglements;a;){var u=31-Ll(a),e=1<<u;e&t|l[u]&
t&&(l[u]|=t),a&=~e}}function Tm(l,t){var a=t&-t;return a=(a&42)!==0?1:Ff(a),(a&(l.suspendedLanes|t))!==0?0:a}function Ff(l){switch(l){case 2:l=1;break;case 8:l=
4;break;case 32:l=16;break;case 256:case 512:case 1024:case 2048:case 4096:case 8192:case 16384:case 32768:case 65536:case 131072:case 262144:case 524288:case 1048576:case 2097152:case 4194304:case 8388608:case 16777216:case 33554432:
l=128;break;case 268435456:l=134217728;break;default:l=0}return l}function Wf(l){return l&=-l,2<l?8<l?(l&134217727)!==0?32:268435456:8:2}function pm(){var l=q.p;
return l!==0?l:(l=window.event,l===void 0?32:us(l.type))}function x0(l,t){var a=q.p;try{return q.p=l,t()}finally{q.p=a}}var Kt=Math.random().toString(36).slice(
2),sl="__reactFiber$"+Kt,ql="__reactProps$"+Kt,Ku="__reactContainer$"+Kt,_0="__reactEvents$"+Kt,Ls="__reactListeners$"+Kt,Ks="__reactHandles$"+Kt,D0="__reactResources$"+Kt,Fe="__reactMarker$"+Kt,li="__reactLoad$"+Kt;function Ai(l){delete l[sl],delete l[ql],delete l[Ls],delete l[Ks]}function Ha(l){var t;if(t=l[sl])return t;
for(var a=l.parentNode;a;){if(t=a[Ku]||a[sl]){if(a=t.alternate,t.child!==null||a!==null&&a.child!==null)for(l=Jd(l);l!==null;){if(a=l[sl])return a;l=Jd(l)}return t}
l=a,a=l.parentNode}return null}function Ju(l){if(l=l[sl]||l[Ku]){var t=l.tag;if(t===5||t===6||t===13||t===31||t===26||t===27||t===3)return l}return null}function se(l){
var t=l.tag;if(t===5||t===26||t===27||t===6)return l.stateNode;throw Error(S(33))}function pu(l){var t=l[D0];return t||(t=l[D0]={hoistableStyles:new Map,hoistableScripts:new Map}),
t}function dl(l){l[Fe]=!0}function Em(l){l[li]=void 0}var Nm=new Set,Om={};function Fa(l,t){Hu(l,t),Hu(l+"Capture",t)}function Hu(l,t){for(Om[l]=t,l=0;l<t.length;l++)
Nm.add(t[l])}var Js=RegExp("^[:A-Z_a-z\\u00C0-\\u00D6\\u00D8-\\u00F6\\u00F8-\\u02FF\\u0370-\\u037D\\u037F-\\u1FFF\\u200C-\\u200D\\u2070-\\u218F\\u2C00-\\u2FEF\\u3001-\\uD7FF\\uF900-\\uFDCF\\uFDF0-\\uFFFD][:A-Z_a-z\\u00C0-\\u00D6\\u00D8-\\u00F6\\u00F8-\\u02FF\\u0370-\\u037D\\u037F-\\u1FFF\\u200C-\\u200D\\u2070-\\u218F\\u2C00-\\u2FEF\\u3001-\\uD7FF\\uF900-\\uFDCF\\uFDF0-\\uFFFD\\-.0-9\\u00B7\\u0300-\\u036F\\u203F-\\u2040]*$"),M0={},U0={};function ws(l){return Lc.call(U0,l)?!0:Lc.call(M0,l)?!1:Js.test(l)?U0[l]=!0:(M0[l]=
!0,!1)}var R=!1;function C0(){var l=R;return R=!1,l}function Un(l,t,a){if(ws(t))if(a===null)l.removeAttribute(t);else{switch(typeof a){case"undefined":case"function":case"symbol":l.removeAttribute(t);return;case"boolean":var u=t.toLowerCase().slice(0,5);if(u!=="data-"&&u!=="aria-"){l.removeAttribute(t);return}}l.setAttribute(
t,a)}}function gn(l,t,a){if(a===null)l.removeAttribute(t);else{switch(typeof a){case"undefined":case"function":case"symbol":case"boolean":l.removeAttribute(t);return}
l.setAttribute(t,a)}}function Ht(l,t,a,u){if(u===null)l.removeAttribute(a);else{switch(typeof u){case"undefined":case"function":case"symbol":case"boolean":l.removeAttribute(
a);return}l.setAttributeNS(t,a,u)}}function Gl(l){switch(typeof l){case"bigint":case"boolean":case"number":case"string":case"undefined":return l;case"object":return l;default:
return""}}function Am(l){var t=l.type;return(l=l.nodeName)&&l.toLowerCase()==="input"&&(t==="checkbox"||t==="radio")}function ks(l,t,a){var u=Object.getOwnPropertyDescriptor(
l.constructor.prototype,t);if(!l.hasOwnProperty(t)&&typeof u<"u"&&typeof u.get=="function"&&typeof u.set=="function"){var e=u.get,n=u.set;return Object.defineProperty(
l,t,{configurable:!0,get:function(){return e.call(this)},set:function(i){a=""+i,n.call(this,i)}}),Object.defineProperty(l,t,{enumerable:u.enumerable}),{getValue:function(){
return a},setValue:function(i){a=""+i},stopTracking:function(){l._valueTracker=null,delete l[t]}}}}function Kc(l){if(!l._valueTracker){var t=Am(l)?"checked":"value";l._valueTracker=ks(l,t,""+l[t])}}function xm(l){if(!l)return!1;var t=l._valueTracker;if(!t)return!0;var a=t.getValue(),u="";return l&&(u=Am(l)?l.checked?"true":"false":l.value),l=u,l!==a?(t.setValue(l),!0):!1}var Fs=/[\n"\\]/g;function lt(l){return l.replace(Fs,function(t){return"\\"+t.charCodeAt(0).toString(16)+" "})}function Jc(l,t,a,u,e,n,i,c){l.name="",i!=null&&typeof i!="function"&&typeof i!="symbol"&&typeof i!="boolean"?l.type=i:l.removeAttribute("type"),t!=null?i===
"number"?(t===0&&l.value===""||l.value!=t)&&(l.value=""+Gl(t)):l.value!==""+Gl(t)&&(l.value=""+Gl(t)):i!=="submit"&&i!=="reset"||l.removeAttribute("value"),t!=null?
i==="number"&&l.value==t?fc(l,Gl(l.value)):fc(l,Gl(t)):a!=null?fc(l,Gl(a)):u!=null&&l.removeAttribute("value"),e==null&&n!=null&&(l.defaultChecked=!!n),e!=null&&
(l.checked=e&&typeof e!="function"&&typeof e!="symbol"),c!=null&&typeof c!="function"&&typeof c!="symbol"&&typeof c!="boolean"?l.name=""+Gl(c):l.removeAttribute(
"name")}function _m(l,t,a,u,e,n,i,c){if(n!=null&&typeof n!="function"&&typeof n!="symbol"&&typeof n!="boolean"&&(l.type=n),t!=null||a!=null){if(!(n!=="submit"&&
n!=="reset"||t!=null)){Kc(l);return}a=a!=null?""+Gl(a):"",t=t!=null?""+Gl(t):a,c||t===l.value||(l.value=t),l.defaultValue=t}u=u??e,u=typeof u!="function"&&typeof u!=
"symbol"&&!!u,l.checked=c?l.checked:!!u,l.defaultChecked=!!u,i!=null&&typeof i!="function"&&typeof i!="symbol"&&typeof i!="boolean"&&(l.name=i),Kc(l)}function fc(l,t){
l.defaultValue!==""+t&&(l.defaultValue=""+t)}function Eu(l,t,a,u){if(l=l.options,t){t={};for(var e=0;e<a.length;e++)t["$"+a[e]]=!0;for(a=0;a<l.length;a++)e=t.hasOwnProperty(
"$"+l[a].value),l[a].selected!==e&&(l[a].selected=e),e&&u&&(l[a].defaultSelected=!0)}else{for(a=""+Gl(a),t=null,e=0;e<l.length;e++){if(l[e].value===a){l[e].selected=
!0,u&&(l[e].defaultSelected=!0);return}t!==null||l[e].disabled||(t=l[e])}t!==null&&(t.selected=!0)}}function Dm(l,t,a){if(t!=null&&(t=""+Gl(t),t!==l.value&&(l.value=
t),a==null)){l.defaultValue!==t&&(l.defaultValue=t);return}l.defaultValue=a!=null?""+Gl(a):""}function Mm(l,t,a,u){if(t==null){if(u!=null){if(a!=null)throw Error(
S(92));if(ve(u)){if(1<u.length)throw Error(S(93));u=u[0]}a=u}a==null&&(a=""),t=a}a=Gl(t),l.defaultValue=a,u=l.textContent,u===a&&u!==""&&u!==null&&(l.value=u),Kc(
l)}function Ru(l,t){if(t){var a=l.firstChild;if(a&&a===l.lastChild&&a.nodeType===3){a.nodeValue=t;return}}l.textContent=t}var Ws=new Set("animationIterationCount aspectRatio borderImageOutset borderImageSlice borderImageWidth boxFlex boxFlexGroup boxOrdinalGroup columnCount columns flex flexGrow flexPositive flexShrink flexNegative flexOrder gridArea gridRow gridRowEnd gridRowSpan gridRowStart gridColumn gridColumnEnd gridColumnSpan gridColumnStart fontWeight lineClamp lineHeight opacity order orphans scale tabSize widows zIndex zoom fillOpacity floodOpacity stopOpacity strokeDasharray strokeDashoffset strokeMiterlimit strokeOpacity strokeWidth MozAnimationIterationCount MozBoxFlex MozBoxFlexGroup MozLineClamp msAnimationIterationCount msFlex msZoom msFlexGrow msFlexNegative msFlexOrder msFlexPositive msFlexShrink msGridColumn msGridColumnSpan msGridRow msGridRowSpan WebkitAnimationIterationCount WebkitBoxFlex WebKitBoxFlexGroup WebkitBoxOrdinalGroup WebkitColumnCount WebkitColumns WebkitFlex WebkitFlexGrow WebkitFlexPositive WebkitFlexShrink WebkitLineClamp".split(" "));function H0(l,t,a){var u=t.indexOf(
"--")===0;a==null||typeof a=="boolean"||a===""?u?l.setProperty(t,""):t==="float"?l.cssFloat="":l[t]="":u?l.setProperty(t,a):typeof a!="number"||a===0||Ws.has(t)?
t==="float"?l.cssFloat=a:l[t]=(""+a).trim():l[t]=a+"px"}function Um(l,t,a){if(t!=null&&typeof t!="object")throw Error(S(62));if(l=l.style,a!=null){for(var u in a)
!a.hasOwnProperty(u)||t!=null&&t.hasOwnProperty(u)||(u.indexOf("--")===0?l.setProperty(u,""):u==="float"?l.cssFloat="":l[u]="",R=!0);for(var e in t)u=t[e],t.hasOwnProperty(
e)&&a[e]!==u&&(H0(l,e,u),R=!0)}else for(var n in t)t.hasOwnProperty(n)&&H0(l,n,t[n])}function $f(l){if(l.indexOf("-")===-1)return!1;switch(l){case"annotation-xml":case"color-profile":case"font-face":case"font-face-src":case"font-face-uri":case"font-face-format":case"font-face-name":case"missing-glyph":return!1;default:
return!0}}var $s=new Map([["acceptCharset","accept-charset"],["htmlFor","for"],["httpEquiv","http-equiv"],["crossOrigin","crossorigin"],["accentHeight","accent-height"],["alignmentBaseline","alignment-baseline"],["arabicForm","arabic-form"],["baselineShift","baseline-shift"],["capHeight","cap-height"],["clipPath","clip-path"],["clipRule","clip-rule"],["colorInterpolation","color-interpolation"],["colorInterpolationFilters","color-interpolation-filters"],["colorProfile","color-profile"],["colorRendering","color-rendering"],["dominantBaseline","dominant-baseline"],["enableBackground","enable-background"],["fillOpacity","fill-opacity"],
["fillRule","fill-rule"],["floodColor","flood-color"],["floodOpacity","flood-opacity"],["fontFamily","font-family"],["fontSize","font-size"],["fontSizeAdjust","font-size-adjust"],["fontStretch","font-stretch"],["fontStyle","font-style"],["fontVariant","font-variant"],["fontWeight","font-weight"],["glyphName","glyph-name"],["glyphOrientationHorizontal","glyph-orientation-horizontal"],["glyphOrientationVertical","glyph-orientation-vertical"],["horizAdvX","horiz-adv-x"],["horizOriginX","horiz-origin-x"],["imageRendering","image-rendering"],["letterSpacing","letter-spacing"],["lightingColor","lighting-color"],["markerEnd","marker-end"],
["markerMid","marker-mid"],["markerStart","marker-start"],["maskType","mask-type"],["overlinePosition","overline-position"],["overlineThickness","overline-thickness"],["paintOrder","paint-order"],["panose-1","panose-1"],["pointerEvents","pointer-events"],["renderingIntent","rendering-intent"],["shapeRendering","shape-rendering"],["stopColor","stop-color"],["stopOpacity","stop-opacity"],["strikethroughPosition","strikethrough-position"],["strikethroughThickness","strikethrough-thickness"],["strokeDasharray","stroke-dasharray"],["strokeDashoffset","stroke-dashoffset"],["strokeLinecap","stroke-linecap"],["strokeLinejoin","stroke-linejoin"],["strokeMiterlimit","stroke-miterlimit"],["strokeOpacity","stroke-opacity"],["strokeWidth","stroke-width"],["textAnchor","text-anchor"],["textDecoration","text-decoration"],["textRendering","text-rendering"],["transformOrigin","transform-origin"],["underlinePosition","underline-position"],["underlineThickness","underline-thickness"],["unicodeBidi","unicode-bidi"],["unicodeRange","unicode-range"],["unitsPerEm","units-per-em"],["vAlphabetic","v-alphabetic"],["vHanging","v-hanging"],["vIdeographic","v-ideographic"],["vMathematical","v-mathematical"],["vectorEffect","vector-effect"],["vertAdvY","vert-adv-y"],["vertOriginX","vert-origin-x"],["vertOriginY","vert-origin-y"],["wordSpacing","word-spacing"],["writingMode","writing-mode"],["xmlnsXlink","xmlns:xlink"],["xHeight","x-height"]]),Is=/^[\u0000-\u001F ]*j[\r\n\t]*a[\r\n\t]*v[\r\n\t]*a[\r\n\t]*s[\r\n\t]*c[\r\n\t]*r[\r\n\t]*i[\r\n\t]*p[\r\n\t]*t[\r\n\t]*:/i;
function Cn(l){return Is.test(""+l)?"javascript:throw new Error('React has blocked a javascript: URL as a security precaution.')":l}function Et(){}var wc=null;function If(l){
return l=l.target||l.srcElement||window,l.correspondingUseElement&&(l=l.correspondingUseElement),l.nodeType===3?l.parentNode:l}var su=null,Nu=null;function R0(l){
var t=Ju(l);if(t&&(l=t.stateNode)){var a=l[ql]||null;l:switch(l=t.stateNode,t.type){case"input":if(Jc(l,a.value,a.defaultValue,a.defaultValue,a.checked,a.defaultChecked,
a.type,a.name),t=a.name,a.type==="radio"&&t!=null){for(a=l;a.parentNode;)a=a.parentNode;for(a=a.querySelectorAll('input[name="'+lt(""+t)+'"][type="radio"]'),t=0;t<
a.length;t++){var u=a[t];if(u!==l&&u.form===l.form){var e=u[ql]||null;if(!e)throw Error(S(90));Jc(u,e.value,e.defaultValue,e.defaultValue,e.checked,e.defaultChecked,
e.type,e.name)}}for(t=0;t<a.length;t++)u=a[t],u.form===l.form&&xm(u)}break l;case"textarea":Dm(l,a.value,a.defaultValue);break l;case"select":t=a.value,t!=null&&
Eu(l,!!a.multiple,t,!1)}}}var oc=!1;function Cm(l,t,a){if(oc)return l(t,a);oc=!0;try{var u=l(t);return u}finally{if(oc=!1,(su!==null||Nu!==null)&&(Xi(),su&&(t=su,
l=Nu,Nu=su=null,R0(t),l)))for(t=0;t<l.length;t++)R0(l[t])}}function Me(l,t){var a=l.stateNode;if(a===null)return null;var u=a[ql]||null;if(u===null)return null;
a=u[t];l:switch(t){case"onClick":case"onClickCapture":case"onDoubleClick":case"onDoubleClickCapture":case"onMouseDown":case"onMouseDownCapture":case"onMouseMove":case"onMouseMoveCapture":case"onMouseUp":case"onMouseUpCapture":case"onMouseEnter":(u=!u.disabled)||(l=l.type,u=!(l==="button"||l==="input"||l==="select"||l==="textarea")),l=!u;break l;default:l=!1}if(l)return null;if(a&&typeof a!="function")throw Error(S(231,t,typeof a));return a}var Qt=!(typeof window>"u"||typeof window.document>
"u"||typeof window.document.createElement>"u"),kc=!1;if(Qt)try{eu={},Object.defineProperty(eu,"passive",{get:function(){kc=!0}}),window.addEventListener("test",
eu,eu),window.removeEventListener("test",eu,eu)}catch{kc=!1}var eu,ea=null,Pf=null,Hn=null;function Hm(){if(Hn)return Hn;var l,t=Pf,a=t.length,u,e="value"in ea?
ea.value:ea.textContent,n=e.length;for(l=0;l<a&&t[l]===e[l];l++);var i=a-l;for(u=1;u<=i&&t[a-u]===e[n-u];u++);return Hn=e.slice(l,1<u?1-u:void 0)}function Rn(l){
var t=l.keyCode;return"charCode"in l?(l=l.charCode,l===0&&t===13&&(l=13)):l=t,l===10&&(l=13),32<=l||l===13?l:0}function hn(){return!0}function B0(){return!1}function _l(l){
function t(a,u,e,n,i){this._reactName=a,this._targetInst=e,this.type=u,this.nativeEvent=n,this.target=i,this.currentTarget=null;for(var c in l)l.hasOwnProperty(
c)&&(a=l[c],this[c]=a?a(n):n[c]);return this.isDefaultPrevented=(n.defaultPrevented!=null?n.defaultPrevented:n.returnValue===!1)?hn:B0,this.isPropagationStopped=
B0,this}return L(t.prototype,{preventDefault:function(){this.defaultPrevented=!0;var a=this.nativeEvent;a&&(a.preventDefault?a.preventDefault():typeof a.returnValue!=
"unknown"&&(a.returnValue=!1),this.isDefaultPrevented=hn)},stopPropagation:function(){var a=this.nativeEvent;a&&(a.stopPropagation?a.stopPropagation():typeof a.
cancelBubble!="unknown"&&(a.cancelBubble=!0),this.isPropagationStopped=hn)},persist:function(){},isPersistent:hn}),t}var Na={eventPhase:0,bubbles:0,cancelable:0,
timeStamp:function(l){return l.timeStamp||Date.now()},defaultPrevented:0,isTrusted:0},xi=_l(Na),We=L({},Na,{view:0,detail:0}),Ps=_l(We),dc,mc,ie,_i=L({},We,{screenX:0,
screenY:0,clientX:0,clientY:0,pageX:0,pageY:0,ctrlKey:0,shiftKey:0,altKey:0,metaKey:0,getModifierState:lo,button:0,buttons:0,relatedTarget:function(l){return l.
relatedTarget===void 0?l.fromElement===l.srcElement?l.toElement:l.fromElement:l.relatedTarget},movementX:function(l){return"movementX"in l?l.movementX:(l!==ie&&
(ie&&l.type==="mousemove"?(dc=l.screenX-ie.screenX,mc=l.screenY-ie.screenY):mc=dc=0,ie=l),dc)},movementY:function(l){return"movementY"in l?l.movementY:mc}}),q0=_l(
_i),lg=L({},_i,{dataTransfer:0}),tg=_l(lg),ag=L({},We,{relatedTarget:0}),vc=_l(ag),ug=L({},Na,{animationName:0,elapsedTime:0,pseudoElement:0}),eg=_l(ug),ng=L({},
Na,{clipboardData:function(l){return"clipboardData"in l?l.clipboardData:window.clipboardData}}),ig=_l(ng),cg=L({},Na,{data:0}),Y0=_l(cg),fg={Esc:"Escape",Spacebar:" ",Left:"ArrowLeft",Up:"ArrowUp",Right:"ArrowRight",Down:"ArrowDown",Del:"Delete",Win:"OS",Menu:"ContextMenu",Apps:"ContextMenu",Scroll:"ScrollLock",MozPrintableKey:"Unidentified"},og={8:"Backspace",9:"Tab",12:"Clear",13:"Enter",16:"Shift",17:"Control",18:"Alt",19:"Pause",20:"CapsLock",27:"Escape",32:" ",33:"PageUp",34:"PageDown",35:"End",36:"Home",37:"ArrowLeft",38:"ArrowUp",39:"ArrowRight",40:"ArrowDown",45:"Insert",46:"Delete",112:"F1",113:"F2",114:"F3",115:"F4",116:"F5",117:"F6",
118:"F7",119:"F8",120:"F9",121:"F10",122:"F11",123:"F12",144:"NumLock",145:"ScrollLock",224:"Meta"},dg={Alt:"altKey",Control:"ctrlKey",Meta:"metaKey",Shift:"shiftKey"};function mg(l){var t=this.nativeEvent;return t.getModifierState?t.getModifierState(l):(l=dg[l])?!!t[l]:!1}function lo(){return mg}var vg=L({},We,{key:function(l){
if(l.key){var t=fg[l.key]||l.key;if(t!=="Unidentified")return t}return l.type==="keypress"?(l=Rn(l),l===13?"Enter":String.fromCharCode(l)):l.type==="keydown"||l.
type==="keyup"?og[l.keyCode]||"Unidentified":""},code:0,location:0,ctrlKey:0,shiftKey:0,altKey:0,metaKey:0,repeat:0,locale:0,getModifierState:lo,charCode:function(l){
return l.type==="keypress"?Rn(l):0},keyCode:function(l){return l.type==="keydown"||l.type==="keyup"?l.keyCode:0},which:function(l){return l.type==="keypress"?Rn(
l):l.type==="keydown"||l.type==="keyup"?l.keyCode:0}}),sg=_l(vg),gg=L({},_i,{pointerId:0,width:0,height:0,pressure:0,tangentialPressure:0,tiltX:0,tiltY:0,twist:0,
pointerType:0,isPrimary:0}),G0=_l(gg),hg=L({},Na,{submitter:0}),yg=_l(hg),rg=L({},We,{touches:0,targetTouches:0,changedTouches:0,altKey:0,metaKey:0,ctrlKey:0,shiftKey:0,
getModifierState:lo}),bg=_l(rg),Sg=L({},Na,{propertyName:0,elapsedTime:0,pseudoElement:0}),zg=_l(Sg),Tg=L({},_i,{deltaX:function(l){return"deltaX"in l?l.deltaX:
"wheelDeltaX"in l?-l.wheelDeltaX:0},deltaY:function(l){return"deltaY"in l?l.deltaY:"wheelDeltaY"in l?-l.wheelDeltaY:"wheelDelta"in l?-l.wheelDelta:0},deltaZ:0,deltaMode:0}),
pg=_l(Tg),Eg=L({},Na,{newState:0,oldState:0,source:0}),Ng=_l(Eg),Og=[9,13,27,32],to=Qt&&"CompositionEvent"in window,ye=null;Qt&&"documentMode"in document&&(ye=document.
documentMode);var Ag=Qt&&"TextEvent"in window&&!ye,Rm=Qt&&(!to||ye&&8<ye&&11>=ye),Q0=" ",X0=!1;function Bm(l,t){switch(l){case"keyup":return Og.indexOf(t.keyCode)!==
-1;case"keydown":return t.keyCode!==229;case"keypress":case"mousedown":case"focusout":return!0;default:return!1}}function qm(l){return l=l.detail,typeof l=="object"&&"data"in l?l.data:null}var gu=!1;function xg(l,t){switch(l){case"compositionend":return qm(t);case"keypress":return t.which!==32?null:(X0=!0,Q0);case"textInput":return l=t.data,l===Q0&&X0?null:l;default:return null}}function _g(l,t){if(gu)return l==="compositionend"||!to&&Bm(l,t)?(l=Hm(),Hn=Pf=ea=null,gu=!1,l):null;
switch(l){case"paste":return null;case"keypress":if(!(t.ctrlKey||t.altKey||t.metaKey)||t.ctrlKey&&t.altKey){if(t.char&&1<t.char.length)return t.char;if(t.which)
return String.fromCharCode(t.which)}return null;case"compositionend":return Rm&&t.locale!=="ko"?null:t.data;default:return null}}var Dg={color:!0,date:!0,datetime:!0,
"datetime-local":!0,email:!0,month:!0,number:!0,password:!0,range:!0,search:!0,tel:!0,text:!0,time:!0,url:!0,week:!0};function V0(l){var t=l&&l.nodeName&&l.nodeName.
toLowerCase();return t==="input"?!!Dg[l.type]:t==="textarea"}function Ym(l,t,a,u){su?Nu?Nu.push(u):Nu=[u]:su=u,t=pi(t,"onChange"),0<t.length&&(a=new xi("onChange","change",null,a,u),l.push({event:a,listeners:t}))}var re=null,Ue=null;function Mg(l){C1(l,0)}function Di(l){var t=se(l);if(xm(t))return l}function Z0(l,t){if(l===
"change")return t}var Gm=!1;Qt&&(Qt?(rn="oninput"in document,rn||(sc=document.createElement("div"),sc.setAttribute("oninput","return;"),rn=typeof sc.oninput=="function"),yn=rn):yn=!1,Gm=yn&&(!document.documentMode||9<document.documentMode));var yn,rn,sc;function j0(){re&&(re.detachEvent("onpropertychange",Qm),Ue=re=null)}
function Qm(l){if(l.propertyName==="value"&&Di(Ue)){var t=[];Ym(t,Ue,l,If(l)),Cm(Mg,t)}}function Ug(l,t,a){l==="focusin"?(j0(),re=t,Ue=a,re.attachEvent("onpropertychange",Qm)):l==="focusout"&&j0()}function Cg(l){if(l==="selectionchange"||l==="keyup"||l==="keydown")return Di(Ue)}function Hg(l,t){if(l==="click")return Di(
t)}function Rg(l,t){if(l==="input"||l==="change")return Di(t)}function Bg(l,t){return l===t&&(l!==0||1/l===1/t)||l!==l&&t!==t}var Jl=typeof Object.is=="function"?
Object.is:Bg;function Ce(l,t){if(Jl(l,t))return!0;if(typeof l!="object"||l===null||typeof t!="object"||t===null)return!1;var a=Object.keys(l),u=Object.keys(t);if(a.
length!==u.length)return!1;for(u=0;u<a.length;u++){var e=a[u];if(!Lc.call(t,e)||!Jl(l[e],t[e]))return!1}return!0}function Fc(l){if(l=l||(typeof document<"u"?document:
void 0),typeof l>"u")return null;try{return l.activeElement||l.body}catch{return l.body}}function L0(l){for(;l&&l.firstChild;)l=l.firstChild;return l}function K0(l,t){
var a=L0(l);l=0;for(var u;a;){if(a.nodeType===3){if(u=l+a.textContent.length,l<=t&&u>=t)return{node:a,offset:t-l};l=u}l:{for(;a;){if(a.nextSibling){a=a.nextSibling;
break l}a=a.parentNode}a=void 0}a=L0(a)}}function Xm(l,t){return l&&t?l===t?!0:l&&l.nodeType===3?!1:t&&t.nodeType===3?Xm(l,t.parentNode):"contains"in l?l.contains(
t):l.compareDocumentPosition?!!(l.compareDocumentPosition(t)&16):!1:!1}function Vm(l){l=l!=null&&l.ownerDocument!=null&&l.ownerDocument.defaultView!=null?l.ownerDocument.
defaultView:window;for(var t=Fc(l.document);t instanceof l.HTMLIFrameElement;){try{var a=typeof t.contentWindow.location.href=="string"}catch{a=!1}if(a)l=t.contentWindow;else
break;t=Fc(l.document)}return t}function ao(l){var t=l&&l.nodeName&&l.nodeName.toLowerCase();return t&&(t==="input"&&(l.type==="text"||l.type==="search"||l.type===
"tel"||l.type==="url"||l.type==="password")||t==="textarea"||l.contentEditable==="true")}var qg=Qt&&"documentMode"in document&&11>=document.documentMode,hu=null,
Wc=null,be=null,$c=!1;function J0(l,t,a){var u=a.window===a?a.document:a.nodeType===9?a:a.ownerDocument;$c||hu==null||hu!==Fc(u)||(u=hu,"selectionStart"in u&&ao(
u)?u={start:u.selectionStart,end:u.selectionEnd}:(u=(u.ownerDocument&&u.ownerDocument.defaultView||window).getSelection(),u={anchorNode:u.anchorNode,anchorOffset:u.
anchorOffset,focusNode:u.focusNode,focusOffset:u.focusOffset}),be&&Ce(be,u)||(be=u,u=pi(Wc,"onSelect"),0<u.length&&(t=new xi("onSelect","select",null,t,a),l.push(
{event:t,listeners:u}),t.target=hu)))}function _a(l,t){var a={};return a[l.toLowerCase()]=t.toLowerCase(),a["Webkit"+l]="webkit"+t,a["Moz"+l]="moz"+t,a}var yu={
animationend:_a("Animation","AnimationEnd"),animationiteration:_a("Animation","AnimationIteration"),animationstart:_a("Animation","AnimationStart"),transitionrun:_a(
"Transition","TransitionRun"),transitionstart:_a("Transition","TransitionStart"),transitioncancel:_a("Transition","TransitionCancel"),transitionend:_a("Transition","TransitionEnd")},gc={},Zm={};Qt&&(Zm=document.createElement("div").style,"AnimationEvent"in window||(delete yu.animationend.animation,delete yu.animationiteration.
animation,delete yu.animationstart.animation),"TransitionEvent"in window||delete yu.transitionend.transition);function Wa(l){if(gc[l])return gc[l];if(!yu[l])return l;
var t=yu[l],a;for(a in t)if(t.hasOwnProperty(a)&&a in Zm)return gc[l]=t[a];return l}var jm=Wa("animationend"),Lm=Wa("animationiteration"),Km=Wa("animationstart"),
Yg=Wa("transitionrun"),Gg=Wa("transitionstart"),Qg=Wa("transitioncancel"),Jm=Wa("transitionend"),wm=new Map,Ic="abort auxClick beforeToggle cancel canPlay canPlayThrough click close contextMenu copy cut drag dragEnd dragEnter dragExit dragLeave dragOver dragStart drop durationChange emptied encrypted ended error fullscreenChange fullscreenError gotPointerCapture input invalid keyDown keyPress keyUp load loadedData loadedMetadata loadStart lostPointerCapture mouseDown mouseMove mouseOut mouseOver mouseUp paste pause play playing pointerCancel pointerDown pointerMove pointerOut pointerOver pointerUp progress rateChange reset resize seeked seeking stalled submit suspend timeUpdate touchCancel touchEnd touchStart volumeChange scroll toggle touchMove waiting wheel".split(" ");Ic.push("scrollEnd");
function vt(l,t){wm.set(l,t),Fa(t,[l])}var Xg=0;function Xt(l,t){if(l.name!=null&&l.name!=="auto")return l.name;if(t.autoName!==null)return t.autoName;l=mt.identifierPrefix;
var a=Xg++;return l="_"+l+"t_"+a.toString(32)+"_",t.autoName=l}function w0(l){if(l==null||typeof l=="string")return l;var t=null,a=Uu;if(a!==null)for(var u=0;u<
a.length;u++){var e=l[a[u]];if(e!=null){if(e==="none")return"none";t=t==null?e:t+(" "+e)}}return t??l.default}function Jt(l,t){return l=w0(l),t=w0(t),t==null?l===
"auto"?null:l:t==="auto"?null:t}var ti=typeof reportError=="function"?reportError:function(l){if(typeof window=="object"&&typeof window.ErrorEvent=="function"){
var t=new window.ErrorEvent("error",{bubbles:!0,cancelable:!0,message:typeof l=="object"&&l!==null&&typeof l.message=="string"?String(l.message):String(l),error:l});
if(!window.dispatchEvent(t))return}else if(typeof process=="object"&&typeof process.emit=="function"){process.emit("uncaughtException",l);return}console.error(l)},
$l=[],ru=0,uo=0;function Mi(){for(var l=ru,t=uo=ru=0;t<l;){var a=$l[t];$l[t++]=null;var u=$l[t];$l[t++]=null;var e=$l[t];$l[t++]=null;var n=$l[t];if($l[t++]=null,
u!==null&&e!==null){var i=u.pending;i===null?e.next=e:(e.next=i.next,i.next=e),u.pending=e}n!==0&&km(a,e,n)}}function Ui(l,t,a,u){$l[ru++]=l,$l[ru++]=t,$l[ru++]=
a,$l[ru++]=u,uo|=u,l.lanes|=u,l=l.alternate,l!==null&&(l.lanes|=u)}function eo(l,t,a,u){return Ui(l,t,a,u),ai(l)}function $a(l,t){return Ui(l,null,null,t),ai(l)}
function km(l,t,a){l.lanes|=a;var u=l.alternate;u!==null&&(u.lanes|=a);for(var e=!1,n=l.return;n!==null;)n.childLanes|=a,u=n.alternate,u!==null&&(u.childLanes|=
a),n.tag===22&&(l=n.stateNode,l===null||l._visibility&1||(e=!0)),l=n,n=n.return;return l.tag===3?(n=l.stateNode,e&&t!==null&&(e=31-Ll(a),l=n.hiddenUpdates,u=l[e],
u===null?l[e]=[t]:u.push(t),t.lane=a|536870912),n):null}function ai(l){if(50<_e)throw _e=0,Ln=null,Error(S(185));for(var t=l.return;t!==null;)l=t,t=l.return;return l.
tag===3?l.stateNode:null}var bu={};function Vg(l,t,a,u){this.tag=l,this.key=a,this.sibling=this.child=this.return=this.stateNode=this.type=this.elementType=null,
this.index=0,this.refCleanup=this.ref=null,this.pendingProps=t,this.dependencies=this.memoizedState=this.updateQueue=this.memoizedProps=null,this.mode=u,this.subtreeFlags=
this.flags=0,this.deletions=null,this.childLanes=this.lanes=0,this.alternate=null}function Hl(l,t,a,u){return new Vg(l,t,a,u)}function no(l){return l=l.prototype,
!(!l||!l.isReactComponent)}function Yt(l,t){var a=l.alternate;return a===null?(a=Hl(l.tag,t,l.key,l.mode),a.elementType=l.elementType,a.type=l.type,a.stateNode=
l.stateNode,a.alternate=l,l.alternate=a):(a.pendingProps=t,a.type=l.type,a.flags=0,a.subtreeFlags=0,a.deletions=null),a.flags=l.flags&1206910976,a.childLanes=l.
childLanes,a.lanes=l.lanes,a.child=l.child,a.memoizedProps=l.memoizedProps,a.memoizedState=l.memoizedState,a.updateQueue=l.updateQueue,t=l.dependencies,a.dependencies=
t===null?null:{lanes:t.lanes,firstContext:t.firstContext},a.sibling=l.sibling,a.index=l.index,a.ref=l.ref,a.refCleanup=l.refCleanup,a}function Fm(l,t){l.flags&=
1206910978;var a=l.alternate;return a===null?(l.childLanes=0,l.lanes=t,l.child=null,l.subtreeFlags=0,l.memoizedProps=null,l.memoizedState=null,l.updateQueue=null,
l.dependencies=null,l.stateNode=null):(l.childLanes=a.childLanes,l.lanes=a.lanes,l.child=a.child,l.subtreeFlags=0,l.deletions=null,l.memoizedProps=a.memoizedProps,
l.memoizedState=a.memoizedState,l.updateQueue=a.updateQueue,l.type=a.type,t=a.dependencies,l.dependencies=t===null?null:{lanes:t.lanes,firstContext:t.firstContext}),
l}function Bn(l,t,a,u,e,n){var i=0;if(u=l,typeof u=="function")no(u)&&(i=1);else if(typeof u=="string")i=sy(l,a,At.current)?26:l==="html"||l==="head"||l==="body"?
27:5;else l:switch(u){case Qc:return l=Hl(31,a,t,e),l.elementType=Qc,l.lanes=n,l;case mu:return qa(a.children,e,n,t);case vm:i=8,e|=24;break;case qc:return l=Hl(
12,a,t,e|2),l.elementType=qc,l.lanes=n,l;case Yc:return l=Hl(13,a,t,e),l.elementType=Yc,l.lanes=n,l;case Gc:return l=Hl(19,a,t,e),l.elementType=Gc,l.lanes=n,l;case _s:case Xc:
return l=e|32,l=Hl(30,a,t,l),l.elementType=Xc,l.lanes=n,l.stateNode={autoName:null,paired:null,clones:null,ref:null},l;default:if(typeof u=="object"&&u!==null)switch(u.
$$typeof){case pt:i=10;break l;case sm:i=9;break l;case Jf:i=11;break l;case wf:i=14;break l;case la:i=16,u=null;break l}i=29,a=Error(S(130,l===null?"null":typeof l,
"")),u=null}return t=Hl(i,a,t,e),t.elementType=l,t.type=u,t.lanes=n,t}function qa(l,t,a,u){return l=Hl(7,l,u,t),l.lanes=a,l}function hc(l,t,a){return l=Hl(6,l,null,
t),l.lanes=a,l}function Wm(l){var t=Hl(18,null,null,0);return t.stateNode=l,t}function yc(l,t,a){return t=Hl(4,l.children!==null?l.children:[],l.key,t),t.lanes=
a,t.stateNode={containerInfo:l.containerInfo,pendingChildren:null,implementation:l.implementation},t}var k0=new WeakMap;function tt(l,t){if(typeof l=="object"&&
l!==null){var a=k0.get(l);return a!==void 0?a:(t={value:l,source:t,stack:A0(t)},k0.set(l,t),t)}return{value:l,source:t,stack:A0(t)}}var Su=[],zu=0,ui=null,He=0,
Il=[],Pl=0,Sa=null,Nt=1,Ot="";function Bt(l,t){Su[zu++]=He,Su[zu++]=ui,ui=l,He=t}function $m(l,t,a){Il[Pl++]=Nt,Il[Pl++]=Ot,Il[Pl++]=Sa,Sa=l;var u=Nt;l=Ot;var e=32-
Ll(u)-1;u&=~(1<<e),a+=1;var n=32-Ll(t)+e;if(30<n){var i=e-e%5;n=(u&(1<<i)-1).toString(32),u>>=i,e-=i,Nt=1<<32-Ll(t)+e|a<<e|u,Ot=n+l}else Nt=1<<n|a<<e|u,Ot=l}function Ci(l){
l.return!==null&&(Bt(l,1),$m(l,1,0))}function io(l){for(;l===ui;)ui=Su[--zu],Su[zu]=null,He=Su[--zu],Su[zu]=null;for(;l===Sa;)Sa=Il[--Pl],Il[Pl]=null,Ot=Il[--Pl],
Il[Pl]=null,Nt=Il[--Pl],Il[Pl]=null}function Im(l,t){Il[Pl++]=Nt,Il[Pl++]=Ot,Il[Pl++]=Sa,Nt=t.id,Ot=t.overflow,Sa=l}var ml=null,J=null,D=!1,da=null,at=!1,Pc=Error(
S(519));function za(l){var t=Error(S(418,1<arguments.length&&arguments[1]!==void 0&&arguments[1]?"text":"HTML",""));throw Re(tt(t,l)),Pc}function F0(l){var t=l.
stateNode,a=l.type,u=l.memoizedProps;switch(t[sl]=l,t[ql]=u,a){case"dialog":U("cancel",t),U("close",t);break;case"iframe":case"object":case"embed":U("load",t);break;case"video":case"audio":for(a=0;a<Ge.length;a++)U(Ge[a],t);break;case"source":U("error",t);break;case"img":case"image":case"link":U("error",t),U("load",t);break;case"details":U("toggle",t);break;case"input":U("invalid",t),_m(t,u.value,u.defaultValue,u.checked,u.defaultChecked,u.type,u.name,!0);break;case"select":U("invalid",
t);break;case"textarea":U("invalid",t),Mm(t,u.value,u.defaultValue,u.children)}a=u.children,typeof a!="string"&&typeof a!="number"&&typeof a!="bigint"||t.textContent===
""+a||u.suppressHydrationWarning===!0||R1(t.textContent,a)?(u.popover!=null&&(U("beforetoggle",t),U("toggle",t)),u.onScroll!=null&&U("scroll",t),u.onScrollEnd!=
null&&U("scrollend",t),u.onClick!=null&&(t.onclick=Et),t=!0):t=!1,t||za(l,!0)}function ei(l){for(ml=l.return;ml;)switch(ml.tag){case 5:case 31:case 13:at=!1;return;case 27:case 3:
at=!0;return;default:ml=ml.return}}function nu(l){if(l!==ml)return!1;if(!D)return ei(l),D=!0,!1;var t=l.tag,a;if((a=t!==3&&t!==27)&&((a=t===5)&&(a=l.type,a=!(a!==
"form"&&a!=="button")||Gf(l.type,l.memoizedProps)),a=!a),a&&J&&za(l),ei(l),t===13){if(l=l.memoizedState,l=l!==null?l.dehydrated:null,!l)throw Error(S(317));J=Kd(
l)}else if(t===31){if(l=l.memoizedState,l=l!==null?l.dehydrated:null,!l)throw Error(S(317));J=Kd(l)}else t===27?(t=J,Oa(l.type)?(l=Zf,Zf=null,J=l):J=t):J=ml?ut(
l.stateNode.nextSibling):null;return!0}function Xa(){J=ml=null,D=!1}function rc(){var l=da;return l!==null&&(Ul===null?Ul=l:Ul.push.apply(Ul,l),da=null),l}function Re(l){
da===null?da=[l]:da.push(l)}var lf=Dt(null),Ia=null,qt=null;function na(l,t,a){w(lf,t._currentValue),t._currentValue=a}function Gt(l){l._currentValue=lf.current,
hl(lf)}function qn(l,t,a){for(;l!==null;){var u=l.alternate;if((l.childLanes&t)!==t?(l.childLanes|=t,u!==null&&(u.childLanes|=t)):u!==null&&(u.childLanes&t)!==t&&
(u.childLanes|=t),l===a)break;l=l.return}}function tf(l,t,a,u){var e=l.child;for(e!==null&&(e.return=l);e!==null;){var n=e.dependencies;if(n!==null){var i=e.child;
n=n.firstContext;l:for(;n!==null;){var c=n;n=e;for(var o=0;o<t.length;o++)if(c.context===t[o]){n.lanes|=a,c=n.alternate,c!==null&&(c.lanes|=a),qn(n.return,a,l),
u||(i=null);break l}n=c.next}}else if(e.tag===18){if(i=e.return,i===null)throw Error(S(341));i.lanes|=a,n=i.alternate,n!==null&&(n.lanes|=a),qn(i,a,l),i=null}else
e.tag===13&&e.memoizedState!==null&&e.memoizedState.dehydrated===null?(e.lanes|=a,i=e.alternate,i!==null&&(i.lanes|=a),qn(e.return,a,l),i=e.child,i=i!==null?i.sibling:
null):i=e.child;if(i!==null)i.return=e;else for(i=e;i!==null;){if(i===l){i=null;break}if(e=i.sibling,e!==null){e.return=i.return,i=e;break}i=i.return}e=i}}function Va(l,t,a,u){
l=null;for(var e=t,n=!1;e!==null;){if(!n){if((e.flags&524288)!==0)n=!0;else if((e.flags&262144)!==0)break}if(e.tag===10){var i=e.alternate;if(i===null)throw Error(
S(387));if(i=i.memoizedProps,i!==null){var c=e.type;Jl(e.pendingProps.value,i.value)||(l!==null?l.push(c):l=[c])}}else if(e===Wn.current){if(i=e.alternate,i===null)
throw Error(S(387));i.memoizedState.memoizedState!==e.memoizedState.memoizedState&&(l!==null?l.push(Zu):l=[Zu])}e=e.return}return l!==null&&tf(t,l,a,u),t.flags|=
262144,l!==null}function ni(l){for(l=l.firstContext;l!==null;){if(!Jl(l.context._currentValue,l.memoizedValue))return!0;l=l.next}return!1}function Za(l){Ia=l,qt=
null,l=l.dependencies,l!==null&&(l.firstContext=null)}function gl(l){return Pm(Ia,l)}function bn(l,t){return Ia===null&&Za(l),Pm(l,t)}function Pm(l,t){var a=t._currentValue;
if(t={context:t,memoizedValue:a,next:null},qt===null){if(l===null)throw Error(S(308));qt=t,l.dependencies={lanes:0,firstContext:t},l.flags|=524288}else qt=qt.next=
t;return a}var Zg=typeof AbortController<"u"?AbortController:function(){var l=[],t=this.signal={aborted:!1,addEventListener:function(a,u){l.push(u)}};this.abort=
function(){t.aborted=!0,l.forEach(function(a){return a()})}},jg=cl.unstable_scheduleCallback,Lg=cl.unstable_NormalPriority,ul={$$typeof:pt,Consumer:null,Provider:null,
_currentValue:null,_currentValue2:null,_threadCount:0};function co(){return{controller:new Zg,data:new Map,refCount:0}}function $e(l){l.refCount--,l.refCount===
0&&jg(Lg,function(){l.controller.abort()})}function W0(l,t){if((l.pendingLanes&4194048)!==0){var a=l.transitionTypes;for(a===null&&(a=l.transitionTypes=[]),l=0;l<
t.length;l++){var u=t[l];a.indexOf(u)===-1&&a.push(u)}}}var ge=null;function Kg(l){var t=l.transitionTypes;return l.transitionTypes=null,t}var Se=null,af=0,ja=0,
Ou=null;function Jg(l,t){if(Se===null){var a=Se=[];af=0,ja=qo(),Ou={status:"pending",value:void 0,then:function(u){a.push(u)}}}return af++,t.then($0,$0),t}function $0(){
if(--af===0&&(ge=null,Se!==null)){Ou!==null&&(Ou.status="fulfilled");var l=Se;Se=null,ja=0,Ou=null;for(var t=0;t<l.length;t++)(0,l[t])()}}function wg(l,t){var a=[],
u={status:"pending",value:null,reason:null,then:function(e){a.push(e)}};return l.then(function(){u.status="fulfilled",u.value=t;for(var e=0;e<a.length;e++)(0,a[e])(
t)},function(e){for(u.status="rejected",u.reason=e,e=0;e<a.length;e++)(0,a[e])(void 0)}),u}var I0=x.S;x.S=function(l,t){if(r1=Zl(),typeof t=="object"&&t!==null&&
typeof t.then=="function"&&Jg(l,t),ge!==null)for(var a=Qu;a!==null;)W0(a,ge),a=a.next;if(a=l.types,a!==null){for(var u=Qu;u!==null;)W0(u,a),u=u.next;if(ja!==0){
u=ge,u===null&&(u=ge=[]);for(var e=0;e<a.length;e++){var n=a[e];u.indexOf(n)===-1&&u.push(n)}}}I0!==null&&I0(l,t)};var Ya=Dt(null);function fo(){var l=Ya.current;
return l!==null?l:j.pooledCache}function Yn(l,t){t===null?w(Ya,Ya.current):w(Ya,t.pool)}function lv(){var l=fo();return l===null?null:{parent:ul._currentValue,pool:l}}
var wu=Error(S(460)),oo=Error(S(474)),Hi=Error(S(542)),ii={then:function(){}};function P0(l){return l=l.status,l==="fulfilled"||l==="rejected"}function tv(l,t,a){
switch(a=l[a],a===void 0?l.push(t):a!==t&&(t.then(Et,Et),t=a),t.status){case"fulfilled":return t.value;case"rejected":throw l=t.reason,td(l),l===void 0&&!("reason"in t)?Error(S(600)):l;default:if(typeof t.status=="string")t.then(Et,Et);else{if(l=j,l!==null&&100<l.shellSuspendCounter)throw Error(S(482));l=t,l.status="pending",l.then(function(u){if(t.status==="pending"){var e=t;e.status="fulfilled",e.value=u}},function(u){if(t.status==="pending"){var e=t;e.status="rejected",e.reason=
u}})}switch(t.status){case"fulfilled":return t.value;case"rejected":throw l=t.reason,td(l),l}throw Ga=t,wu}}function Ua(l){try{var t=l._init;return t(l._payload)}catch(a){
throw a!==null&&typeof a=="object"&&typeof a.then=="function"?(Ga=a,wu):a}}var Ga=null;function ld(){if(Ga===null)throw Error(S(459));var l=Ga;return Ga=null,l}
function td(l){if(l===wu||l===Hi)throw Error(S(483))}var Au=null,Be=0;function Sn(l){var t=Be;return Be+=1,Au===null&&(Au=[]),tv(Au,l,t)}function $t(l,t){t=t.props.
ref,l.ref=t!==void 0?t:null}function zn(l,t){throw t.$$typeof===xs?Error(S(525)):(l=Object.prototype.toString.call(t),Error(S(31,l==="[object Object]"?"object with keys {"+Object.keys(t).join(", ")+"}":l)))}function av(l){function t(s,d){if(l){var f=s.deletions;f===null?(s.deletions=[d],s.flags|=16):f.push(d)}}function a(s,d){
if(!l)return null;for(;d!==null;)t(s,d),d=d.sibling;return null}function u(s){for(var d=new Map;s!==null;)s.key===null?d.set(s.index,s):d.set(s.key,s),s=s.sibling;
return d}function e(s,d){return s=Yt(s,d),s.index=0,s.sibling=null,s}function n(s,d,f){return s.index=f,l?(f=s.alternate,f!==null?(f=f.index,f<d?(s.flags|=2,d):
f):(s.flags|=134217730,d)):(s.flags|=1048576,d)}function i(s){return l&&s.alternate===null&&(s.flags|=134217730),s}function c(s,d,f,g){return d===null||d.tag!==
6?(d=hc(f,s.mode,g),d.return=s,d):(d=e(d,f),d.return=s,d)}function o(s,d,f,g){var T=f.type;return T===mu?(s=y(s,d,f.props.children,g,f.key),$t(s,f),s):d!==null&&
(d.elementType===T||typeof T=="object"&&T!==null&&T.$$typeof===la&&Ua(T)===d.type)?(d=e(d,f.props),$t(d,f),d.return=s,d):(d=Bn(f.type,f.key,f.props,null,s.mode,
g),$t(d,f),d.return=s,d)}function v(s,d,f,g){return d===null||d.tag!==4||d.stateNode.containerInfo!==f.containerInfo||d.stateNode.implementation!==f.implementation?
(d=yc(f,s.mode,g),d.return=s,d):(d=e(d,f.children||[]),d.return=s,d)}function y(s,d,f,g,T){return d===null||d.tag!==7?(d=qa(f,s.mode,g,T),d.return=s,d):(d=e(d,f),
d.return=s,d)}function b(s,d,f){if(typeof d=="string"&&d!==""||typeof d=="number"||typeof d=="bigint")return d=hc(""+d,s.mode,f),d.return=s,d;if(typeof d=="object"&&d!==null){switch(d.$$typeof){case dn:return f=Bn(d.type,d.key,d.props,null,s.mode,f),$t(f,d),f.return=s,f;case me:return d=yc(d,s.mode,f),d.return=s,d;case la:
return d=Ua(d),b(s,d,f)}if(ve(d)||ne(d))return d=qa(d,s.mode,f,null),d.return=s,d;if(typeof d.then=="function")return b(s,Sn(d),f);if(d.$$typeof===pt)return b(s,
bn(s,d),f);zn(s,d)}return null}function m(s,d,f,g){var T=d!==null?d.key:null;if(typeof f=="string"&&f!==""||typeof f=="number"||typeof f=="bigint")return T!==null?
null:c(s,d,""+f,g);if(typeof f=="object"&&f!==null){switch(f.$$typeof){case dn:return f.key===T?o(s,d,f,g):null;case me:return f.key===T?v(s,d,f,g):null;case la:
return f=Ua(f),m(s,d,f,g)}if(ve(f)||ne(f))return T!==null?null:y(s,d,f,g,null);if(typeof f.then=="function")return m(s,d,Sn(f),g);if(f.$$typeof===pt)return m(s,
d,bn(s,f),g);zn(s,f)}return null}function h(s,d,f,g,T){if(typeof g=="string"&&g!==""||typeof g=="number"||typeof g=="bigint")return s=s.get(f)||null,c(d,s,""+g,
T);if(typeof g=="object"&&g!==null){switch(g.$$typeof){case dn:return s=s.get(g.key===null?f:g.key)||null,o(d,s,g,T);case me:return s=s.get(g.key===null?f:g.key)||
null,v(d,s,g,T);case la:return g=Ua(g),h(s,d,f,g,T)}if(ve(g)||ne(g))return s=s.get(f)||null,y(d,s,g,T,null);if(typeof g.then=="function")return h(s,d,f,Sn(g),T);
if(g.$$typeof===pt)return h(s,d,f,bn(d,g),T);zn(d,g)}return null}function z(s,d,f,g){for(var T=null,N=null,E=d,A=d=0,k=null;E!==null&&A<f.length;A++){E.index>A?
(k=E,E=null):k=E.sibling;var M=m(s,E,f[A],g);if(M===null){E===null&&(E=k);break}l&&E&&M.alternate===null&&t(s,E),d=n(M,d,A),N===null?T=M:N.sibling=M,N=M,E=k}if(A===
f.length)return a(s,E),D&&Bt(s,A),T;if(E===null){for(;A<f.length;A++)E=b(s,f[A],g),E!==null&&(d=n(E,d,A),N===null?T=E:N.sibling=E,N=E);return D&&Bt(s,A),T}for(E=
u(E);A<f.length;A++)k=h(E,s,A,f[A],g),k!==null&&(l&&(M=k.alternate,M!==null&&E.delete(M.key===null?A:M.key)),d=n(k,d,A),N===null?T=k:N.sibling=k,N=k);return l&&
E.forEach(function(kt){return t(s,kt)}),D&&Bt(s,A),T}function p(s,d,f,g){if(f==null)throw Error(S(151));for(var T=null,N=null,E=d,A=d=0,k=null,M=f.next();E!==null&&
!M.done;A++,M=f.next()){E.index>A?(k=E,E=null):k=E.sibling;var kt=m(s,E,M.value,g);if(kt===null){E===null&&(E=k);break}l&&E&&kt.alternate===null&&t(s,E),d=n(kt,
d,A),N===null?T=kt:N.sibling=kt,N=kt,E=k}if(M.done)return a(s,E),D&&Bt(s,A),T;if(E===null){for(;!M.done;A++,M=f.next())M=b(s,M.value,g),M!==null&&(d=n(M,d,A),N===
null?T=M:N.sibling=M,N=M);return D&&Bt(s,A),T}for(E=u(E);!M.done;A++,M=f.next())M=h(E,s,A,M.value,g),M!==null&&(l&&(k=M.alternate,k!==null&&E.delete(k.key===null?
A:k.key)),d=n(M,d,A),N===null?T=M:N.sibling=M,N=M);return l&&E.forEach(function(rs){return t(s,rs)}),D&&Bt(s,A),T}function O(s,d,f,g){if(typeof f=="object"&&f!==
null&&f.type===mu&&f.key===null&&f.props.ref===void 0&&(f=f.props.children),typeof f=="object"&&f!==null){switch(f.$$typeof){case dn:l:{for(var T=f.key;d!==null;){
if(d.key===T){if(T=f.type,T===mu){if(d.tag===7){a(s,d.sibling),g=e(d,f.props.children),$t(g,f),g.return=s,s=g;break l}}else if(d.elementType===T||typeof T=="object"&&T!==null&&T.$$typeof===la&&Ua(T)===d.type){a(s,d.sibling),g=e(d,f.props),$t(g,f),g.return=s,s=g;break l}a(s,d);break}else t(s,d);d=d.sibling}f.type===mu?(g=
qa(f.props.children,s.mode,g,f.key),$t(g,f),g.return=s,s=g):(g=Bn(f.type,f.key,f.props,null,s.mode,g),$t(g,f),g.return=s,s=g)}return i(s);case me:l:{for(T=f.key;d!==
null;){if(d.key===T)if(d.tag===4&&d.stateNode.containerInfo===f.containerInfo&&d.stateNode.implementation===f.implementation){a(s,d.sibling),g=e(d,f.children||[]),
g.return=s,s=g;break l}else{a(s,d);break}else t(s,d);d=d.sibling}g=yc(f,s.mode,g),g.return=s,s=g}return i(s);case la:return f=Ua(f),O(s,d,f,g)}if(ve(f))return z(
s,d,f,g);if(ne(f)){if(T=ne(f),typeof T!="function")throw Error(S(150));return f=T.call(f),p(s,d,f,g)}if(typeof f.then=="function")return O(s,d,Sn(f),g);if(f.$$typeof===
pt)return O(s,d,bn(s,f),g);zn(s,f)}return typeof f=="string"&&f!==""||typeof f=="number"||typeof f=="bigint"?(f=""+f,d!==null&&d.tag===6?(a(s,d.sibling),g=e(d,f),
g.return=s,s=g):(a(s,d),g=hc(f,s.mode,g),g.return=s,s=g),i(s)):a(s,d)}return function(s,d,f,g){try{Be=0;var T=O(s,d,f,g);return Au=null,T}catch(E){if(E===wu||E===
Hi)throw E;var N=Hl(29,E,null,s.mode);return N.lanes=g,N.return=s,N}}}var La=av(!0),uv=av(!1),ta=!1;function mo(l){l.updateQueue={baseState:l.memoizedState,firstBaseUpdate:null,
lastBaseUpdate:null,shared:{pending:null,lanes:0,hiddenCallbacks:null},callbacks:null}}function uf(l,t){l=l.updateQueue,t.updateQueue===l&&(t.updateQueue={baseState:l.
baseState,firstBaseUpdate:l.firstBaseUpdate,lastBaseUpdate:l.lastBaseUpdate,shared:l.shared,callbacks:null})}function ma(l){return{lane:l,tag:0,payload:null,callback:null,
next:null}}function va(l,t,a){var u=l.updateQueue;if(u===null)return null;if(u=u.shared,(B&2)!==0){var e=u.pending;return e===null?t.next=t:(t.next=e.next,e.next=
t),u.pending=t,t=ai(l),km(l,null,a),t}return Ui(l,u,t,a),ai(l)}function ze(l,t,a){if(t=t.updateQueue,t!==null&&(t=t.shared,(a&4194048)!==0)){var u=t.lanes;u&=l.
pendingLanes,a|=u,t.lanes=a,zm(l,a)}}function bc(l,t){var a=l.updateQueue,u=l.alternate;if(u!==null&&(u=u.updateQueue,a===u)){var e=null,n=null;if(a=a.firstBaseUpdate,
a!==null){do{var i={lane:a.lane,tag:a.tag,payload:a.payload,callback:null,next:null};n===null?e=n=i:n=n.next=i,a=a.next}while(a!==null);n===null?e=n=t:n=n.next=
t}else e=n=t;a={baseState:u.baseState,firstBaseUpdate:e,lastBaseUpdate:n,shared:u.shared,callbacks:u.callbacks},l.updateQueue=a;return}l=a.lastBaseUpdate,l===null?
a.firstBaseUpdate=t:l.next=t,a.lastBaseUpdate=t}var ef=!1;function Te(){if(ef){var l=Ou;if(l!==null)throw l}}function pe(l,t,a,u){ef=!1;var e=l.updateQueue;ta=!1;
var n=e.firstBaseUpdate,i=e.lastBaseUpdate,c=e.shared.pending;if(c!==null){e.shared.pending=null;var o=c,v=o.next;o.next=null,i===null?n=v:i.next=v,i=o;var y=l.
alternate;y!==null&&(y=y.updateQueue,c=y.lastBaseUpdate,c!==i&&(c===null?y.firstBaseUpdate=v:c.next=v,y.lastBaseUpdate=o))}if(n!==null){var b=e.baseState;i=0,y=
v=o=null,c=n;do{var m=c.lane&-536870913,h=m!==c.lane;if(h?(H&m)===m:(u&m)===m){m!==0&&m===ja&&(ef=!0),y!==null&&(y=y.next={lane:0,tag:c.tag,payload:c.payload,callback:null,
next:null});l:{var z=l,p=c;m=t;var O=a;switch(p.tag){case 1:if(z=p.payload,typeof z=="function"){b=z.call(O,b,m);break l}b=z;break l;case 3:z.flags=z.flags&-65537|
128;case 0:if(z=p.payload,m=typeof z=="function"?z.call(O,b,m):z,m==null)break l;b=L({},b,m);break l;case 2:ta=!0}}m=c.callback,m!==null&&(l.flags|=64,h&&(l.flags|=
8192),h=e.callbacks,h===null?e.callbacks=[m]:h.push(m))}else h={lane:m,tag:c.tag,payload:c.payload,callback:c.callback,next:null},y===null?(v=y=h,o=b):y=y.next=
h,i|=m;if(c=c.next,c===null){if(c=e.shared.pending,c===null)break;h=c,c=h.next,h.next=null,e.lastBaseUpdate=h,e.shared.pending=null}}while(!0);y===null&&(o=b),e.
baseState=o,e.firstBaseUpdate=v,e.lastBaseUpdate=y,n===null&&(e.shared.lanes=0),Ea|=i,l.lanes=i,l.memoizedState=b}}function ev(l,t){if(typeof l!="function")throw Error(
S(191,l));l.call(t)}function nv(l,t){var a=l.callbacks;if(a!==null)for(l.callbacks=null,l=0;l<a.length;l++)ev(a[l],t)}var Ta=Dt(null),ci=Dt(0);function ad(l,t){
l=Lt,w(ci,l),w(Ta,t),Lt=l|t.baseLanes}function nf(){w(ci,Lt),w(Ta,Ta.current)}function vo(){Lt=ci.current,hl(Ta),hl(ci)}var bl=Dt(null),pl=null;function sa(l){var t=l.
alternate;w(yl,yl.current&1),w(bl,l),pl===null&&(t===null||Ta.current!==null||t.memoizedState!==null)&&(pl=l)}function cf(l){w(yl,yl.current),w(bl,l),pl===null&&
(pl=l)}function iv(l){l.tag===22?(w(yl,yl.current),w(bl,l),pl===null&&(pl=l)):ga()}function ga(){w(yl,yl.current),w(bl,bl.current)}function Ql(l){hl(bl),pl===l&&
(pl=null),hl(yl)}var yl=Dt(0);function qe(l,t){w(bl,bl.current),w(yl,t)}function so(l){hl(yl),hl(bl),pl===l&&(pl=null)}function fi(l){for(var t=l;t!==null;){if(t.
tag===13){var a=t.memoizedState;if(a!==null&&(a=a.dehydrated,a===null||Vf(a)||Xo(a)))return t}else if(t.tag===19&&t.memoizedProps.revealOrder!=="independent"){if((t.
flags&128)!==0)return t}else if(t.child!==null){t.child.return=t,t=t.child;continue}if(t===l)break;for(;t.sibling===null;){if(t.return===null||t.return===l)return null;
t=t.return}t.sibling.return=t.return,t=t.sibling}return null}var Vt=0,_=null,Z=null,al=null,oi=!1,xu=!1,Ka=!1,di=0,Ye=0,_u=null,kg=0;function P(){throw Error(S(
321))}function go(l,t){if(t===null)return!1;for(var a=0;a<t.length&&a<l.length;a++)if(!Jl(l[a],t[a]))return!1;return!0}function ho(l,t,a,u,e,n){return Vt=n,_=t,
t.memoizedState=null,t.updateQueue=null,t.lanes=0,x.H=l===null||l.memoizedState===null?Yv:Gv,Ka=!1,n=a(u,e),Ka=!1,xu&&(n=fv(t,a,u,e)),cv(l),n}function cv(l){x.H=
mi;var t=Z!==null&&Z.next!==null;if(Vt=0,al=Z=_=null,oi=!1,Ye=0,_u=null,t)throw Error(S(300));l===null||el||(l=l.dependencies,l!==null&&ni(l)&&(el=!0))}function fv(l,t,a,u){
_=l;var e=0;do{if(xu&&(_u=null),Ye=0,xu=!1,25<=e)throw Error(S(301));if(e+=1,al=Z=null,l.updateQueue!=null){var n=l.updateQueue;n.lastEffect=null,n.events=null,
n.stores=null,n.memoCache!=null&&(n.memoCache.index=0)}x.H=ah,n=t(a,u)}while(xu);return n}function Fg(){var l=x.H,t=l.useState()[0];return t=typeof t.then=="function"?Ie(t):t,l=l.useState()[0],(Z!==null?Z.memoizedState:null)!==l&&(_.flags|=1024),t}function yo(){var l=di!==0;return di=0,l}function ro(l,t,a){t.updateQueue=
l.updateQueue,t.flags&=-2053,l.lanes&=~a}function bo(l){if(oi){for(l=l.memoizedState;l!==null;){var t=l.queue;t!==null&&(t.pending=null),l=l.next}oi=!1}Vt=0,al=
Z=_=null,xu=!1,Ye=di=0,_u=null}function xl(){var l={memoizedState:null,baseState:null,baseQueue:null,queue:null,next:null};return al===null?_.memoizedState=al=l:
al=al.next=l,al}function tl(){if(Z===null){var l=_.alternate;l=l!==null?l.memoizedState:null}else l=Z.next;var t=al===null?_.memoizedState:al.next;if(t!==null)al=
t,Z=l;else{if(l===null)throw _.alternate===null?Error(S(467)):Error(S(310));Z=l,l={memoizedState:Z.memoizedState,baseState:Z.baseState,baseQueue:Z.baseQueue,queue:Z.
queue,next:null},al===null?_.memoizedState=al=l:al=al.next=l}return al}function Ri(){return{lastEffect:null,events:null,stores:null,memoCache:null}}function Ie(l){
var t=Ye;return Ye+=1,_u===null&&(_u=[]),l=tv(_u,l,t),t=_,(al===null?t.memoizedState:al.next)===null&&(t=t.alternate,x.H=t===null||t.memoizedState===null?Yv:Gv),
l}function Bi(l){if(l!==null&&typeof l=="object"){if(typeof l.then=="function")return Ie(l);if(l.$$typeof===Ms)return;if(l.$$typeof===pt)return gl(l)}throw Error(
S(438,String(l)))}function So(l){var t=null,a=_.updateQueue;if(a!==null&&(t=a.memoCache),t==null){var u=_.alternate;u!==null&&(u=u.updateQueue,u!==null&&(u=u.memoCache,
u!=null&&(t={data:u.data.map(function(e){return e.slice()}),index:0})))}if(t==null&&(t={data:[],index:0}),a===null&&(a=Ri(),_.updateQueue=a),a.memoCache=t,a=t.data[t.
index],a===void 0)for(a=t.data[t.index]=Array(l),u=0;u<l;u++)a[u]=Ds;return t.index++,a}function Zt(l,t){return typeof t=="function"?t(l):t}function Gn(l){var t=tl();
return zo(t,Z,l)}function zo(l,t,a){var u=l.queue;if(u===null)throw Error(S(311));u.lastRenderedReducer=a;var e=l.baseQueue,n=u.pending;if(n!==null){if(e!==null){
var i=e.next;e.next=n.next,n.next=i}t.baseQueue=e=n,u.pending=null}if(n=l.baseState,e===null)l.memoizedState=n;else{t=e.next;var c=i=null,o=null,v=t,y=!1;do{var b=v.
lane&-536870913;if(b!==v.lane?(H&b)===b:(Vt&b)===b){var m=v.revertLane;if(m===0)o!==null&&(o=o.next={lane:0,revertLane:0,gesture:null,action:v.action,hasEagerState:v.
hasEagerState,eagerState:v.eagerState,next:null}),b===ja&&(y=!0);else if((Vt&m)===m){v=v.next,m===ja&&(y=!0);continue}else b={lane:0,revertLane:v.revertLane,gesture:null,
action:v.action,hasEagerState:v.hasEagerState,eagerState:v.eagerState,next:null},o===null?(c=o=b,i=n):o=o.next=b,_.lanes|=m,Ea|=m;b=v.action,Ka&&a(n,b),n=v.hasEagerState?
v.eagerState:a(n,b)}else m={lane:b,revertLane:v.revertLane,gesture:v.gesture,action:v.action,hasEagerState:v.hasEagerState,eagerState:v.eagerState,next:null},o===
null?(c=o=m,i=n):o=o.next=m,_.lanes|=b,Ea|=b;v=v.next}while(v!==null&&v!==t);if(o===null?i=n:o.next=c,!Jl(n,l.memoizedState)&&(el=!0,y&&(a=Ou,a!==null)))throw a;
l.memoizedState=n,l.baseState=i,l.baseQueue=o,u.lastRenderedState=n}return e===null&&(u.lanes=0),[l.memoizedState,u.dispatch]}function Sc(l){var t=tl(),a=t.queue;
if(a===null)throw Error(S(311));a.lastRenderedReducer=l;var u=a.dispatch,e=a.pending,n=t.memoizedState;if(e!==null){a.pending=null;var i=e=e.next;do n=l(n,i.action),
i=i.next;while(i!==e);Jl(n,t.memoizedState)||(el=!0),t.memoizedState=n,t.baseQueue===null&&(t.baseState=n),a.lastRenderedState=n}return[n,u]}function ov(l,t,a){
var u=_,e=tl(),n=D;if(n){if(a===void 0)throw Error(S(407));a=a()}else a=t();var i=!Jl((Z||e).memoizedState,a);if(i&&(e.memoizedState=a,el=!0),e=e.queue,To(vv.bind(
null,u,e,l),[l]),l=e.getSnapshot!==t||i||al!==null&&(al.memoizedState.tag&1)!==0,Bu(l?9:8,{destroy:void 0},mv.bind(null,u,e,a,t),null),l){if(u.flags|=2048,j===null)
throw Error(S(349));n||(Vt&127)!==0||dv(u,t,a)}return a}function dv(l,t,a){l.flags|=16384,l={getSnapshot:t,value:a},t=_.updateQueue,t===null?(t=Ri(),_.updateQueue=
t,t.stores=[l]):(a=t.stores,a===null?t.stores=[l]:a.push(l))}function mv(l,t,a,u){t.value=a,t.getSnapshot=u,sv(t)&&gv(l)}function vv(l,t,a){return a(function(){
sv(t)&&gv(l)})}function sv(l){var t=l.getSnapshot;l=l.value;try{var a=t();return!Jl(l,a)}catch{return!0}}function gv(l){var t=$a(l,2);t!==null&&Rl(t,l,2)}function ff(l){
var t=xl();if(typeof l=="function"){var a=l;if(l=a(),Ka){ua(!0);try{a()}finally{ua(!1)}}}return t.memoizedState=t.baseState=l,t.queue={pending:null,lanes:0,dispatch:null,
lastRenderedReducer:Zt,lastRenderedState:l},t}function hv(l,t,a,u){return l.baseState=a,zo(l,Z,typeof u=="function"?u:Zt)}function Wg(l,t,a,u,e){if(Yi(l))throw Error(
S(485));if(l=t.action,l!==null){var n={payload:e,action:l,next:null,isTransition:!0,status:"pending",value:null,reason:null,listeners:[],then:function(i){n.listeners.
push(i)}};x.T!==null?a(!0):n.isTransition=!1,u(n),a=t.pending,a===null?(n.next=t.pending=n,yv(t,n)):(n.next=a.next,t.pending=a.next=n)}}function yv(l,t){var a=t.
action,u=t.payload,e=l.state;if(t.isTransition){var n=x.T,i={};i.types=n!==null?n.types:null,x.T=i;try{var c=a(e,u),o=x.S;o!==null&&o(i,c),ud(l,t,c)}catch(v){of(
l,t,v)}finally{n!==null&&i.types!==null&&(n.types=i.types),x.T=n}}else try{n=a(e,u),ud(l,t,n)}catch(v){of(l,t,v)}}function ud(l,t,a){a!==null&&typeof a=="object"&&
typeof a.then=="function"?a.then(function(u){ed(l,t,u)},function(u){return of(l,t,u)}):ed(l,t,a)}function ed(l,t,a){t.status="fulfilled",t.value=a,rv(t),l.state=
a,t=l.pending,t!==null&&(a=t.next,a===t?l.pending=null:(a=a.next,t.next=a,yv(l,a)))}function of(l,t,a){var u=l.pending;if(l.pending=null,u!==null){u=u.next;do t.
status="rejected",t.reason=a,rv(t),t=t.next;while(t!==u)}l.action=null}function rv(l){l=l.listeners;for(var t=0;t<l.length;t++)(0,l[t])()}function bv(l,t){return t}
function nd(l,t){if(D){var a=j.formState;if(a!==null){l:{var u=_;if(D){if(J){t:{for(var e=J,n=at;e.nodeType!==8;){if(!n){e=null;break t}if(e=ut(e.nextSibling),e===
null){e=null;break t}}n=e.data,e=n==="F!"||n==="F"?e:null}if(e){J=ut(e.nextSibling),u=e.data==="F!";break l}}za(u)}u=!1}u&&(t=a[0])}}return a=xl(),a.memoizedState=
a.baseState=t,u={pending:null,lanes:0,dispatch:null,lastRenderedReducer:bv,lastRenderedState:t},a.queue=u,a=Rv.bind(null,_,u),u.dispatch=a,u=ff(!1),n=Oo.bind(null,
_,!1,u.queue),u=xl(),e={state:t,dispatch:null,action:l,pending:null},u.queue=e,a=Wg.bind(null,_,e,n,a),e.dispatch=a,u.memoizedState=l,[t,a,!1]}function id(l){var t=tl();
return Sv(t,Z,l)}function Sv(l,t,a){if(t=zo(l,t,bv)[0],l=Gn(Zt)[0],typeof t=="object"&&t!==null&&typeof t.then=="function")try{var u=Ie(t)}catch(i){throw i===wu?
Hi:i}else u=t;t=tl();var e=t.queue,n=e.dispatch;return a!==t.memoizedState&&(_.flags|=2048,Bu(9,{destroy:void 0},$g.bind(null,e,a),null)),[u,n,l]}function $g(l,t){
l.action=t}function cd(l){var t=tl(),a=Z;if(a!==null)return Sv(t,a,l);tl(),t=t.memoizedState,a=tl();var u=a.queue.dispatch;return a.memoizedState=l,[t,u,!1]}function Bu(l,t,a,u){
return l={tag:l,create:a,deps:u,inst:t,next:null},t=_.updateQueue,t===null&&(t=Ri(),_.updateQueue=t),a=t.lastEffect,a===null?t.lastEffect=l.next=l:(u=a.next,a.next=
l,l.next=u,t.lastEffect=l),l}function zv(){return tl().memoizedState}function Qn(l,t,a,u){var e=xl();_.flags|=l,e.memoizedState=Bu(1|t,{destroy:void 0},a,u===void 0?
null:u)}function qi(l,t,a,u){var e=tl();u=u===void 0?null:u;var n=e.memoizedState.inst;Z!==null&&u!==null&&go(u,Z.memoizedState.deps)?e.memoizedState=Bu(t,n,a,u):
(_.flags|=l,e.memoizedState=Bu(1|t,n,a,u))}function fd(l,t){Qn(8390656,8,l,t)}function To(l,t){qi(2048,8,l,t)}function Ig(l){_.flags|=4;var t=_.updateQueue;if(t===
null)t=Ri(),_.updateQueue=t,t.events=[l];else{var a=t.events;a===null?t.events=[l]:a.push(l)}}function Tv(l){var t=tl().memoizedState;return Ig({ref:t,nextImpl:l}),
function(){if((B&2)!==0)throw Error(S(440));return t.impl.apply(void 0,arguments)}}function pv(l,t){return qi(4,2,l,t)}function Ev(l,t){return qi(4,4,l,t)}function Nv(l,t){
if(typeof t=="function"){l=l();var a=t(l);return function(){typeof a=="function"?a():t(null)}}if(t!=null)return l=l(),t.current=l,function(){t.current=null}}function Ov(l,t,a){
a=a!=null?a.concat([l]):null,qi(4,4,Nv.bind(null,t,l),a)}function po(){}function Av(l,t){var a=tl();t=t===void 0?null:t;var u=a.memoizedState;return t!==null&&go(
t,u[1])?u[0]:(a.memoizedState=[l,t],l)}function xv(l,t){var a=tl();t=t===void 0?null:t;var u=a.memoizedState;if(t!==null&&go(t,u[1]))return u[0];if(u=l(),Ka){ua(
!0);try{l()}finally{ua(!1)}}return a.memoizedState=[u,t],u}function Eo(l,t,a){return a===void 0||(Vt&1073741824)!==0&&(H&261930)===0?l.memoizedState=t:(l.memoizedState=
a,l=S1(),_.lanes|=l,Ea|=l,a)}function _v(l,t,a,u){return Jl(a,t)?a:Ta.current!==null?(l=Eo(l,a,u),Jl(l,t)||(el=!0),l):(Vt&106)===0||(Vt&1073741824)!==0&&(H&261930)===
0?(el=!0,l.memoizedState=a):(l=S1(),_.lanes|=l,Ea|=l,t)}function Dv(l,t,a,u,e){var n=q.p;q.p=n!==0&&8>n?n:8;var i=x.T,c={};c.types=i!==null?i.types:null,x.T=c,Oo(
l,!1,t,a);try{var o=e(),v=x.S;if(v!==null&&v(c,o),o!==null&&typeof o=="object"&&typeof o.then=="function"){var y=wg(o,u);Ee(l,t,y,Kl(l))}else Ee(l,t,u,Kl(l))}catch(b){
Ee(l,t,{then:function(){},status:"rejected",reason:b},Kl())}finally{q.p=n,i!==null&&c.types!==null&&(i.types=c.types),x.T=i}}function Pg(){}function df(l,t,a,u){
if(l.tag!==5)throw Error(S(476));var e=Mv(l).queue;Dv(l,e,t,Ba,a===null?Pg:function(){return Uv(l),a(u)})}function Mv(l){var t=l.memoizedState;if(t!==null)return t;
t={memoizedState:Ba,baseState:Ba,baseQueue:null,queue:{pending:null,lanes:0,dispatch:null,lastRenderedReducer:Zt,lastRenderedState:Ba},next:null};var a={};return t.
next={memoizedState:a,baseState:a,baseQueue:null,queue:{pending:null,lanes:0,dispatch:null,lastRenderedReducer:Zt,lastRenderedState:a},next:null},l.memoizedState=
t,l=l.alternate,l!==null&&(l.memoizedState=t),t}function Uv(l){var t=Mv(l);t.next===null&&(t=l.alternate.memoizedState),Ee(l,t.next.queue,{},Kl())}function No(){
return gl(Zu)}function Cv(){return tl().memoizedState}function Hv(){return tl().memoizedState}function lh(l){for(var t=l.return;t!==null;){switch(t.tag){case 24:case 3:
var a=Kl();l=ma(a);var u=va(t,l,a);u!==null&&(Rl(u,t,a),ze(u,t,a)),t={cache:co()},l.payload=t;return}t=t.return}}function th(l,t,a){var u=Kl();a={lane:u,revertLane:0,
gesture:null,action:a,hasEagerState:!1,eagerState:null,next:null},Yi(l)?Bv(t,a):(a=eo(l,t,a,u),a!==null&&(Rl(a,l,u),qv(a,t,u)))}function Rv(l,t,a){var u=Kl();Ee(
l,t,a,u)}function Ee(l,t,a,u){var e={lane:u,revertLane:0,gesture:null,action:a,hasEagerState:!1,eagerState:null,next:null};if(Yi(l))Bv(t,e);else{var n=l.alternate;
if(l.lanes===0&&(n===null||n.lanes===0)&&(n=t.lastRenderedReducer,n!==null))try{var i=t.lastRenderedState,c=n(i,a);if(e.hasEagerState=!0,e.eagerState=c,Jl(c,i))
return Ui(l,t,e,0),j===null&&Mi(),!1}catch{}if(a=eo(l,t,e,u),a!==null)return Rl(a,l,u),qv(a,t,u),!0}return!1}function Oo(l,t,a,u){if(u={lane:2,revertLane:qo(),gesture:null,
action:u,hasEagerState:!1,eagerState:null,next:null},Yi(l)){if(t)throw Error(S(479))}else t=eo(l,a,u,2),t!==null&&Rl(t,l,2)}function Yi(l){var t=l.alternate;return l===
_||t!==null&&t===_}function Bv(l,t){xu=oi=!0;var a=l.pending;a===null?t.next=t:(t.next=a.next,a.next=t),l.pending=t}function qv(l,t,a){if((a&4194048)!==0){var u=t.
lanes;u&=l.pendingLanes,a|=u,t.lanes=a,zm(l,a)}}var mi={readContext:gl,use:Bi,useCallback:P,useContext:P,useEffect:P,useImperativeHandle:P,useLayoutEffect:P,useInsertionEffect:P,
useMemo:P,useReducer:P,useRef:P,useState:P,useDebugValue:P,useDeferredValue:P,useTransition:P,useSyncExternalStore:P,useId:P,useHostTransitionStatus:P,useFormState:P,
useActionState:P,useOptimistic:P,useMemoCache:P,useCacheRefresh:P,useEffectEvent:P},Yv={readContext:gl,use:Bi,useCallback:function(l,t){return xl().memoizedState=
[l,t===void 0?null:t],l},useContext:gl,useEffect:fd,useImperativeHandle:function(l,t,a){a=a!=null?a.concat([l]):null,Qn(4194308,4,Nv.bind(null,t,l),a)},useLayoutEffect:function(l,t){
return Qn(4194308,4,l,t)},useInsertionEffect:function(l,t){Qn(4,2,l,t)},useMemo:function(l,t){var a=xl();t=t===void 0?null:t;var u=l();if(Ka){ua(!0);try{l()}finally{
ua(!1)}}return a.memoizedState=[u,t],u},useReducer:function(l,t,a){var u=xl();if(a!==void 0){var e=a(t);if(Ka){ua(!0);try{a(t)}finally{ua(!1)}}}else e=t;return u.
memoizedState=u.baseState=e,l={pending:null,lanes:0,dispatch:null,lastRenderedReducer:l,lastRenderedState:e},u.queue=l,l=l.dispatch=th.bind(null,_,l),[u.memoizedState,
l]},useRef:function(l){var t=xl();return l={current:l},t.memoizedState=l},useState:function(l){l=ff(l);var t=l.queue,a=Rv.bind(null,_,t);return t.dispatch=a,[l.
memoizedState,a]},useDebugValue:po,useDeferredValue:function(l,t){var a=xl();return Eo(a,l,t)},useTransition:function(){var l=ff(!1);return l=Dv.bind(null,_,l.queue,
!0,!1),xl().memoizedState=l,[!1,l]},useSyncExternalStore:function(l,t,a){var u=_,e=xl();if(D){if(a===void 0)throw Error(S(407));a=a()}else{if(a=t(),j===null)throw Error(
S(349));(H&127)!==0||dv(u,t,a)}e.memoizedState=a;var n={value:a,getSnapshot:t};return e.queue=n,fd(vv.bind(null,u,n,l),[l]),u.flags|=2048,Bu(9,{destroy:void 0},
mv.bind(null,u,n,a,t),null),a},useId:function(){var l=xl(),t=j.identifierPrefix;if(D){var a=Ot,u=Nt;a=(u&~(1<<32-Ll(u)-1)).toString(32)+a,t="_"+t+"R_"+a,a=di++,
0<a&&(t+="H"+a.toString(32)),t+="_"}else a=kg++,t="_"+t+"r_"+a.toString(32)+"_";return l.memoizedState=t},useHostTransitionStatus:No,useFormState:nd,useActionState:nd,
useOptimistic:function(l){var t=xl();t.memoizedState=t.baseState=l;var a={pending:null,lanes:0,dispatch:null,lastRenderedReducer:null,lastRenderedState:null};return t.
queue=a,t=Oo.bind(null,_,!0,a),a.dispatch=t,[l,t]},useMemoCache:So,useCacheRefresh:function(){return xl().memoizedState=lh.bind(null,_)},useEffectEvent:function(l){
var t=xl(),a={impl:l};return t.memoizedState=a,function(){if((B&2)!==0)throw Error(S(440));return a.impl.apply(void 0,arguments)}}},Gv={readContext:gl,use:Bi,useCallback:Av,
useContext:gl,useEffect:To,useImperativeHandle:Ov,useInsertionEffect:pv,useLayoutEffect:Ev,useMemo:xv,useReducer:Gn,useRef:zv,useState:function(){return Gn(Zt)},
useDebugValue:po,useDeferredValue:function(l,t){var a=tl();return _v(a,Z.memoizedState,l,t)},useTransition:function(){var l=Gn(Zt)[0],t=tl().memoizedState;return[
typeof l=="boolean"?l:Ie(l),t]},useSyncExternalStore:ov,useId:Cv,useHostTransitionStatus:No,useFormState:id,useActionState:id,useOptimistic:function(l,t){var a=tl();
return hv(a,Z,l,t)},useMemoCache:So,useCacheRefresh:Hv,useEffectEvent:Tv},ah={readContext:gl,use:Bi,useCallback:Av,useContext:gl,useEffect:To,useImperativeHandle:Ov,
useInsertionEffect:pv,useLayoutEffect:Ev,useMemo:xv,useReducer:Sc,useRef:zv,useState:function(){return Sc(Zt)},useDebugValue:po,useDeferredValue:function(l,t){var a=tl();
return Z===null?Eo(a,l,t):_v(a,Z.memoizedState,l,t)},useTransition:function(){var l=Sc(Zt)[0],t=tl().memoizedState;return[typeof l=="boolean"?l:Ie(l),t]},useSyncExternalStore:ov,
useId:Cv,useHostTransitionStatus:No,useFormState:cd,useActionState:cd,useOptimistic:function(l,t){var a=tl();return Z!==null?hv(a,Z,l,t):(a.baseState=l,[l,a.queue.
dispatch])},useMemoCache:So,useCacheRefresh:Hv,useEffectEvent:Tv};function zc(l,t,a,u){t=l.memoizedState,a=a(u,t),a=a==null?t:L({},t,a),l.memoizedState=a,l.lanes===
0&&(l.updateQueue.baseState=a)}var mf={enqueueSetState:function(l,t,a){l=l._reactInternals;var u=Kl(),e=ma(u);e.payload=t,a!=null&&(e.callback=a),t=va(l,e,u),t!==
null&&(Rl(t,l,u),ze(t,l,u))},enqueueReplaceState:function(l,t,a){l=l._reactInternals;var u=Kl(),e=ma(u);e.tag=1,e.payload=t,a!=null&&(e.callback=a),t=va(l,e,u),
t!==null&&(Rl(t,l,u),ze(t,l,u))},enqueueForceUpdate:function(l,t){l=l._reactInternals;var a=Kl(),u=ma(a);u.tag=2,t!=null&&(u.callback=t),t=va(l,u,a),t!==null&&(Rl(
t,l,a),ze(t,l,a))}};function od(l,t,a,u,e,n,i){return l=l.stateNode,typeof l.shouldComponentUpdate=="function"?l.shouldComponentUpdate(u,n,i):t.prototype&&t.prototype.
isPureReactComponent?!Ce(a,u)||!Ce(e,n):!0}function dd(l,t,a,u){l=t.state,typeof t.componentWillReceiveProps=="function"&&t.componentWillReceiveProps(a,u),typeof t.
UNSAFE_componentWillReceiveProps=="function"&&t.UNSAFE_componentWillReceiveProps(a,u),t.state!==l&&mf.enqueueReplaceState(t,t.state,null)}function Ja(l,t){var a=t;
if("ref"in t){a={};for(var u in t)u!=="ref"&&(a[u]=t[u])}if(l=l.defaultProps){a===t&&(a=L({},a));for(var e in l)a[e]===void 0&&(a[e]=l[e])}return a}function Qv(l){
ti(l)}function Xv(l){console.error(l)}function Vv(l){ti(l)}function vi(l,t){try{var a=l.onUncaughtError;a(t.value,{componentStack:t.stack})}catch(u){setTimeout(
function(){throw u})}}function md(l,t,a){try{var u=l.onCaughtError;u(a.value,{componentStack:a.stack,errorBoundary:t.tag===1?t.stateNode:null})}catch(e){setTimeout(
function(){throw e})}}function vf(l,t,a){return a=ma(a),a.tag=3,a.payload={element:null},a.callback=function(){vi(l,t)},a}function Zv(l){return l=ma(l),l.tag=3,
l}function jv(l,t,a,u){var e=a.type.getDerivedStateFromError;if(typeof e=="function"){var n=u.value;l.payload=function(){return e(n)},l.callback=function(){md(t,
a,u)}}var i=a.stateNode;i!==null&&typeof i.componentDidCatch=="function"&&(l.callback=function(){md(t,a,u),typeof e!="function"&&(ha===null?ha=new Set([this]):ha.
add(this));var c=u.stack;this.componentDidCatch(u.value,{componentStack:c!==null?c:""})})}function uh(l,t,a,u,e){if(a.flags|=32768,u!==null&&typeof u=="object"&&
typeof u.then=="function"){if(t=a.alternate,t!==null&&Va(t,a,e,!0),a=bl.current,a!==null){switch(a.tag){case 31:case 13:case 19:return pl===null?zi():a.alternate===
null&&ll===0&&(ll=3),a.flags&=-257,a.flags|=65536,a.lanes=e,u===ii?a.flags|=16384:(t=a.updateQueue,t===null?a.updateQueue=new Set([u]):t.add(u),xc(l,u,e)),!1;case 22:
return a.flags|=65536,u===ii?a.flags|=16384:(t=a.updateQueue,t===null?(t={transitions:null,markerInstances:null,retryQueue:new Set([u])},a.updateQueue=t):(a=t.retryQueue,
a===null?t.retryQueue=new Set([u]):a.add(u)),xc(l,u,e)),!1}throw Error(S(435,a.tag))}return xc(l,u,e),zi(),!1}if(D)return t=bl.current,t!==null?((t.flags&65536)===
0&&(t.flags|=256),t.flags|=65536,t.lanes=e,u!==Pc&&(l=Error(S(422),{cause:u}),Re(tt(l,a)))):(u!==Pc&&(t=Error(S(423),{cause:u}),Re(tt(t,a))),l=l.current.alternate,
l.flags|=65536,e&=-e,l.lanes|=e,u=tt(u,a),e=vf(l.stateNode,u,e),bc(l,e),ll!==4&&(ll=2)),!1;var n=Error(S(520),{cause:u});if(n=tt(n,a),xe===null?xe=[n]:xe.push(n),
ll!==4&&(ll=2),t===null)return!0;u=tt(u,a),a=t;do{switch(a.tag){case 3:return a.flags|=65536,l=e&-e,a.lanes|=l,l=vf(a.stateNode,u,l),bc(a,l),!1;case 1:if(t=a.type,
n=a.stateNode,(a.flags&128)===0&&(typeof t.getDerivedStateFromError=="function"||n!==null&&typeof n.componentDidCatch=="function"&&(ha===null||!ha.has(n))))return a.
flags|=65536,e&=-e,a.lanes|=e,e=Zv(e),jv(e,l,a,u),bc(a,e),!1;break;case 22:if(a.memoizedState!==null)return a.flags|=65536,!1}a=a.return}while(a!==null);return!1}
var Ao=Error(S(461)),el=!1;function nl(l,t,a,u){t.child=l===null?uv(t,null,a,u):La(t,l.child,a,u)}function vd(l,t,a,u,e){a=a.render;var n=t.ref;if("ref"in u){var i={};
for(var c in u)c!=="ref"&&(i[c]=u[c])}else i=u;return Za(t),u=ho(l,t,a,i,n,e),c=yo(),l!==null&&!el?(ro(l,t,e),jt(l,t,e)):(D&&c&&Ci(t),t.flags|=1,nl(l,t,u,e),t.child)}
function sd(l,t,a,u,e){if(l===null){var n=a.type;return typeof n=="function"&&!no(n)&&n.defaultProps===void 0&&a.compare===null?(t.tag=15,t.type=n,Lv(l,t,n,u,e)):
(l=Bn(a.type,null,u,t,t.mode,e),l.ref=t.ref,l.return=t,t.child=l)}if(n=l.child,!_o(l,e)){var i=n.memoizedProps;if(a=a.compare,a=a!==null?a:Ce,a(i,u)&&l.ref===t.
ref)return jt(l,t,e)}return t.flags|=1,l=Yt(n,u),l.ref=t.ref,l.return=t,t.child=l}function Lv(l,t,a,u,e){if(l!==null){var n=l.memoizedProps;if(Ce(n,u)&&l.ref===
t.ref)if(el=!1,t.pendingProps=u=n,_o(l,e))(l.flags&131072)!==0&&(el=!0);else return t.lanes=l.lanes,jt(l,t,e)}return sf(l,t,a,u,e)}function Kv(l,t,a,u){var e=u.
children,n=l!==null?l.memoizedState:null;if(l===null&&t.stateNode===null&&(t.stateNode={_visibility:1,_pendingMarkers:null,_retryCache:null,_transitions:null}),
u.mode==="hidden"){if((t.flags&128)!==0){if(n=n!==null?n.baseLanes|a:a,l!==null){for(u=t.child=l.child,e=0;u!==null;)e=e|u.lanes|u.childLanes,u=u.sibling;u=e&~n}else
u=0,t.child=null;return gd(l,t,n,a,u)}if((a&536870912)!==0)t.memoizedState={baseLanes:0,cachePool:null},l!==null&&Yn(t,n!==null?n.cachePool:null),n!==null?ad(t,
n):nf(),iv(t);else return u=t.lanes=536870912,gd(l,t,n!==null?n.baseLanes|a:a,a,u)}else n!==null?(Yn(t,n.cachePool),ad(t,n),ga(),t.memoizedState=null):(l!==null&&
Yn(t,null),nf(),ga());return nl(l,t,e,a),t.child}function Ne(l,t){return l!==null&&l.tag===22||t.stateNode!==null||(t.stateNode={_visibility:1,_pendingMarkers:null,
_retryCache:null,_transitions:null}),t.sibling}function gd(l,t,a,u,e){var n=fo();return n=n===null?null:{parent:ul._currentValue,pool:n},t.memoizedState={baseLanes:a,
cachePool:n},l!==null&&Yn(t,null),nf(),iv(t),l!==null&&Va(l,t,u,!0),t.childLanes=e,null}function Xn(l,t){return t=Gi({mode:t.mode,children:t.children},l.mode),t.
ref=l.ref,l.child=t,t.return=l,t}function hd(l,t,a){return La(t,l.child,null,a),l=Xn(t,t.pendingProps),l.flags|=2,Ql(t),t.memoizedState=null,l}function eh(l,t,a){
var u=t.pendingProps,e=(t.flags&128)!==0;if(t.flags&=-129,l===null){if(D){if(u.mode==="hidden")return l=Xn(t,u),t.lanes=536870912,l.memoizedState={baseLanes:0,cachePool:null},
Ne(null,l);if(cf(t),(l=J)?(l=K1(l,at),l=l!==null&&l.data==="&"?l:null,l!==null&&(t.memoizedState={dehydrated:l,treeContext:Sa!==null?{id:Nt,overflow:Ot}:null,retryLane:536870912,
hydrationErrors:null},a=Wm(l),a.return=t,t.child=a,ml=t,J=null)):l=null,l===null)throw za(t);return t.lanes=536870912,null}return Xn(t,u)}var n=l.memoizedState;
if(n!==null){var i=n.dehydrated;if(cf(t),e)if(t.flags&256)t.flags&=-257,t=hd(l,t,a);else if(t.memoizedState!==null)t.child=l.child,t.flags|=128,t=null;else throw Error(
S(558));else if(el||Va(l,t,a,!1),e=(a&l.childLanes)!==0,el||e){if(Ta.current===null){if(u=j,u!==null&&(i=Tm(u,a),i!==0&&i!==n.retryLane))throw n.retryLane=i,$a(
l,i),Rl(u,l,i),Ao;zi()}t=hd(l,t,a)}else l=n.treeContext,J=ut(i.nextSibling),ml=t,D=!0,da=null,at=!1,l!==null&&Im(t,l),t=Xn(t,u),t.flags|=134221824;return t}return l=
Yt(l.child,{mode:u.mode,children:u.children}),l.ref=t.ref,t.child=l,l.return=t,l}function cu(l,t){var a=t.ref;if(a===null)l!==null&&l.ref!==null&&(t.flags|=4194816);else{
if(typeof a!="function"&&typeof a!="object")throw Error(S(284));(l===null||l.ref!==a)&&(t.flags|=4194816)}}function sf(l,t,a,u,e){return Za(t),a=ho(l,t,a,u,void 0,
e),u=yo(),l!==null&&!el?(ro(l,t,e),jt(l,t,e)):(D&&u&&Ci(t),t.flags|=1,nl(l,t,a,e),t.child)}function yd(l,t,a,u,e,n){return Za(t),t.updateQueue=null,a=fv(t,u,a,e),
cv(l),u=yo(),l!==null&&!el?(ro(l,t,n),jt(l,t,n)):(D&&u&&Ci(t),t.flags|=1,nl(l,t,a,n),t.child)}function rd(l,t,a,u,e){if(Za(t),t.stateNode===null){var n=bu,i=a.contextType;
typeof i=="object"&&i!==null&&(n=gl(i)),n=new a(u,n),t.memoizedState=n.state!==null&&n.state!==void 0?n.state:null,n.updater=mf,t.stateNode=n,n._reactInternals=
t,n=t.stateNode,n.props=u,n.state=t.memoizedState,n.refs={},mo(t),i=a.contextType,n.context=typeof i=="object"&&i!==null?gl(i):bu,n.state=t.memoizedState,i=a.getDerivedStateFromProps,
typeof i=="function"&&(zc(t,a,i,u),n.state=t.memoizedState),typeof a.getDerivedStateFromProps=="function"||typeof n.getSnapshotBeforeUpdate=="function"||typeof n.
UNSAFE_componentWillMount!="function"&&typeof n.componentWillMount!="function"||(i=n.state,typeof n.componentWillMount=="function"&&n.componentWillMount(),typeof n.
UNSAFE_componentWillMount=="function"&&n.UNSAFE_componentWillMount(),i!==n.state&&mf.enqueueReplaceState(n,n.state,null),pe(t,u,n,e),Te(),n.state=t.memoizedState),
typeof n.componentDidMount=="function"&&(t.flags|=4194308),u=!0}else if(l===null){n=t.stateNode;var c=t.memoizedProps,o=Ja(a,c);n.props=o;var v=n.context,y=a.contextType;
i=bu,typeof y=="object"&&y!==null&&(i=gl(y));var b=a.getDerivedStateFromProps;y=typeof b=="function"||typeof n.getSnapshotBeforeUpdate=="function",c=t.pendingProps!==
c,y||typeof n.UNSAFE_componentWillReceiveProps!="function"&&typeof n.componentWillReceiveProps!="function"||(c||v!==i)&&dd(t,n,u,i),ta=!1;var m=t.memoizedState;
n.state=m,pe(t,u,n,e),Te(),v=t.memoizedState,c||m!==v||ta?(typeof b=="function"&&(zc(t,a,b,u),v=t.memoizedState),(o=ta||od(t,a,o,u,m,v,i))?(y||typeof n.UNSAFE_componentWillMount!=
"function"&&typeof n.componentWillMount!="function"||(typeof n.componentWillMount=="function"&&n.componentWillMount(),typeof n.UNSAFE_componentWillMount=="function"&&n.UNSAFE_componentWillMount()),typeof n.componentDidMount=="function"&&(t.flags|=4194308)):(typeof n.componentDidMount=="function"&&(t.flags|=4194308),t.memoizedProps=
u,t.memoizedState=v),n.props=u,n.state=v,n.context=i,u=o):(typeof n.componentDidMount=="function"&&(t.flags|=4194308),u=!1)}else{n=t.stateNode,uf(l,t),i=t.memoizedProps,
y=Ja(a,i),n.props=y,b=t.pendingProps,m=n.context,v=a.contextType,o=bu,typeof v=="object"&&v!==null&&(o=gl(v)),c=a.getDerivedStateFromProps,(v=typeof c=="function"||typeof n.getSnapshotBeforeUpdate=="function")||typeof n.UNSAFE_componentWillReceiveProps!="function"&&typeof n.componentWillReceiveProps!="function"||(i!==b||
m!==o)&&dd(t,n,u,o),ta=!1,m=t.memoizedState,n.state=m,pe(t,u,n,e),Te();var h=t.memoizedState;i!==b||m!==h||ta||l!==null&&l.dependencies!==null&&ni(l.dependencies)?
(typeof c=="function"&&(zc(t,a,c,u),h=t.memoizedState),(y=ta||od(t,a,y,u,m,h,o)||l!==null&&l.dependencies!==null&&ni(l.dependencies))?(v||typeof n.UNSAFE_componentWillUpdate!=
"function"&&typeof n.componentWillUpdate!="function"||(typeof n.componentWillUpdate=="function"&&n.componentWillUpdate(u,h,o),typeof n.UNSAFE_componentWillUpdate==
"function"&&n.UNSAFE_componentWillUpdate(u,h,o)),typeof n.componentDidUpdate=="function"&&(t.flags|=4),typeof n.getSnapshotBeforeUpdate=="function"&&(t.flags|=1024)):
(typeof n.componentDidUpdate!="function"||i===l.memoizedProps&&m===l.memoizedState||(t.flags|=4),typeof n.getSnapshotBeforeUpdate!="function"||i===l.memoizedProps&&
m===l.memoizedState||(t.flags|=1024),t.memoizedProps=u,t.memoizedState=h),n.props=u,n.state=h,n.context=o,u=y):(typeof n.componentDidUpdate!="function"||i===l.memoizedProps&&
m===l.memoizedState||(t.flags|=4),typeof n.getSnapshotBeforeUpdate!="function"||i===l.memoizedProps&&m===l.memoizedState||(t.flags|=1024),u=!1)}return n=u,cu(l,
t),u=(t.flags&128)!==0,n||u?(n=t.stateNode,a=u&&typeof a.getDerivedStateFromError!="function"?null:n.render(),t.flags|=1,l!==null&&u?(t.child=La(t,l.child,null,
e),t.child=La(t,null,a,e)):nl(l,t,a,e),t.memoizedState=n.state,l=t.child):l=jt(l,t,e),l}function bd(l,t,a,u){return Xa(),t.flags|=256,nl(l,t,a,u),t.child}var gf={
dehydrated:null,treeContext:null,retryLane:0,hydrationErrors:null};function hf(l){return{baseLanes:l,cachePool:lv()}}function yf(l,t,a){return l=l!==null?l.childLanes&
~a:0,t&&(l|=Vl),l}function Jv(l,t,a){var u=t.pendingProps,e=!1,n=(t.flags&128)!==0,i;if((i=n)||(i=l!==null&&l.memoizedState===null?!1:(yl.current&2)!==0),i&&(e=
!0,t.flags&=-129),i=(t.flags&32)!==0,t.flags&=-33,l===null){if(D){if(e?sa(t):ga(),(l=J)?(l=K1(l,at),l=l!==null&&l.data!=="&"?l:null,l!==null&&(t.memoizedState={
dehydrated:l,treeContext:Sa!==null?{id:Nt,overflow:Ot}:null,retryLane:536870912,hydrationErrors:null},a=Wm(l),a.return=t,t.child=a,ml=t,J=null)):l=null,l===null)
throw za(t);return Xo(l)?t.lanes=32:t.lanes=536870912,null}return n=u.children,u=u.fallback,e?(ga(),e=t.mode,n=Gi({mode:"hidden",children:n},e),u=qa(u,e,a,null),
n.return=t,u.return=t,n.sibling=u,t.child=n,u=t.child,u.memoizedState=hf(a),u.childLanes=yf(l,i,a),t.memoizedState=gf,Ne(null,u)):(sa(t),xo(t,n))}var c=l.memoizedState;
if(c!==null){var o=c.dehydrated;if(o!==null)return nh(l,t,n,i,u,o,c,a)}return e?(ga(),e=u.fallback,n=t.mode,c=l.child,o=c.sibling,u=Yt(c,{mode:"hidden",children:u.
children}),u.subtreeFlags=c.subtreeFlags&1206910976,o!==null?e=Yt(o,e):(e=qa(e,n,a,null),e.flags|=2),e.return=t,u.return=t,u.sibling=e,t.child=u,Ne(null,u),u=t.
child,e=l.child.memoizedState,e===null?e=hf(a):(n=e.cachePool,n!==null?(c=ul._currentValue,n=n.parent!==c?{parent:c,pool:c}:n):n=lv(),e={baseLanes:e.baseLanes|a,
cachePool:n}),u.memoizedState=e,u.childLanes=yf(l,i,a),t.memoizedState=gf,Ne(l.child,u)):(sa(t),a=l.child,l=a.sibling,a=Yt(a,{mode:"visible",children:u.children}),
a.return=t,a.sibling=null,l!==null&&(i=t.deletions,i===null?(t.deletions=[l],t.flags|=16):i.push(l)),t.child=a,t.memoizedState=null,a)}function xo(l,t){return t=
Gi({mode:"visible",children:t},l.mode),t.return=l,l.child=t}function Gi(l,t){return l=Hl(22,l,null,t),l.lanes=0,l}function Tn(l,t,a){return La(t,l.child,null,a),
l=xo(t,t.pendingProps.children),l.flags|=2,t.memoizedState=null,l}function nh(l,t,a,u,e,n,i,c){if(a)return t.flags&256?(sa(t),t.flags&=-257,Tn(l,t,c)):t.memoizedState!==
null?(ga(),t.child=l.child,t.flags|=128,null):(ga(),n=e.fallback,i=t.mode,e=Gi({mode:"visible",children:e.children},i),n=qa(n,i,c,null),n.flags|=2,e.return=t,n.
return=t,e.sibling=n,t.child=e,La(t,l.child,null,c),e=t.child,e.memoizedState=hf(c),e.childLanes=yf(l,u,c),t.memoizedState=gf,Ne(null,e));if(sa(t),Xo(n)){if(u=n.
nextSibling&&n.nextSibling.dataset,u)var o=u.dgst;return u=o,u!==""&&(e=Error(S(419)),e.stack="",e.digest=u,Re({value:e,source:null,stack:null})),Tn(l,t,c)}if(el||
Va(l,t,c,!1),u=(c&l.childLanes)!==0,el||u){if(Ta.current!==null)return Tn(l,t,c);if(u=j,u!==null&&(e=Tm(u,c),e!==0&&e!==i.retryLane))throw i.retryLane=e,$a(l,e),
Rl(u,l,e),Ao;return Vf(n)||zi(),Tn(l,t,c)}return Vf(n)?(t.flags|=192,t.child=l.child,null):(l=i.treeContext,J=ut(n.nextSibling),ml=t,D=!0,da=null,at=!1,l!==null&&
Im(t,l),t=xo(t,e.children),t.flags|=134221824,t)}function Sd(l,t,a){l.lanes|=t;var u=l.alternate;u!==null&&(u.lanes|=t),qn(l.return,t,a)}function zd(l){for(var t=null;l!==
null;){var a=l.alternate;a!==null&&fi(a)===null&&(t=l),l=l.sibling}return t}function pn(l,t,a,u,e,n){var i=l.memoizedState;i===null?l.memoizedState={isBackwards:t,
rendering:null,renderingStartTime:0,last:u,tail:a,tailMode:e,treeForkCount:n}:(i.isBackwards=t,i.rendering=null,i.renderingStartTime=0,i.last=u,i.tail=a,i.tailMode=
e,i.treeForkCount=n)}function Tc(l){var t=l.child;for(l.child=null;t!==null;){var a=t.sibling;t.sibling=l.child,l.child=t,t=a}}function rf(l,t,a){var u=t.pendingProps,
e=u.revealOrder,n=u.tail;u=u.children;var i=yl.current;if(t.flags&128)return qe(t,i),null;var c=(i&2)!==0;if(c?(i=i&1|2,t.flags|=128):i&=1,qe(t,i),e==="backwards"&&l!==null?(Tc(l),nl(l,t,u,a),Tc(l)):nl(l,t,u,a),u=D?He:0,!c&&l!==null&&(l.flags&128)!==0)l:for(l=t.child;l!==null;){if(l.tag===13)l.memoizedState!==null&&Sd(
l,a,t);else if(l.tag===19)Sd(l,a,t);else if(l.child!==null){l.child.return=l,l=l.child;continue}if(l===t)break l;for(;l.sibling===null;){if(l.return===null||l.return===
t)break l;l=l.return}l.sibling.return=l.return,l=l.sibling}switch(e){case"backwards":a=zd(t.child),a===null?(e=t.child,t.child=null):(e=a.sibling,a.sibling=null,
Tc(t)),pn(t,!0,e,null,n,u);break;case"unstable_legacy-backwards":for(a=null,e=t.child,t.child=null;e!==null;){if(l=e.alternate,l!==null&&fi(l)===null){t.child=e;
break}l=e.sibling,e.sibling=a,a=e,e=l}pn(t,!0,a,null,n,u);break;case"together":pn(t,!1,null,null,void 0,u);break;case"independent":t.memoizedState=null;break;default:
a=zd(t.child),a===null?(e=t.child,t.child=null):(e=a.sibling,a.sibling=null),pn(t,!1,e,a,n,u)}return t.child}function Td(l,t,a){var u=t.pendingProps;return na(t,
t.type,u.value),nl(l,t,u.children,a),t.child}function jt(l,t,a){if(l!==null&&(t.dependencies=l.dependencies),Ea|=t.lanes,(a&t.childLanes)===0)if(l!==null){if(Va(
l,t,a,!1),(a&t.childLanes)===0)return null}else return null;if(l!==null&&t.child!==l.child)throw Error(S(153));if(t.child!==null){for(l=t.child,a=Yt(l,l.pendingProps),
t.child=a,a.return=t;l.sibling!==null;)l=l.sibling,a=a.sibling=Yt(l,l.pendingProps),a.return=t;a.sibling=null}return t.child}function _o(l,t){return(l.lanes&t)!==
0?!0:(l=l.dependencies,!!(l!==null&&ni(l)))}function ih(l,t,a){switch(t.tag){case 3:$n(t,t.stateNode.containerInfo),na(t,ul,l.memoizedState.cache),Xa();break;case 27:case 5:
jc(t);break;case 4:$n(t,t.stateNode.containerInfo);break;case 10:na(t,t.type,t.memoizedProps.value);break;case 31:if(t.memoizedState!==null)return t.flags|=128,
cf(t),null;break;case 13:var u=t.memoizedState;if(u!==null){if(u.dehydrated!==null)return sa(t),t.flags|=128,null;u=Va(l,t,a,!1);var e=t.child.childLanes;return u||
(a&e)!==0?Jv(l,t,a):(sa(t),l=jt(l,t,a),l!==null?l.sibling:null)}sa(t);break;case 19:if(t.flags&128)return rf(l,t,a);if(e=(l.flags&128)!==0,u=(a&t.childLanes)!==
0,u||(Va(l,t,a,!1),u=(a&t.childLanes)!==0),e){if(u)return rf(l,t,a);t.flags|=128}if(e=t.memoizedState,e!==null&&(e.rendering=null,e.tail=null,e.lastEffect=null),
qe(t,yl.current),u)break;return null;case 22:return t.lanes=0,Kv(l,t,a,t.pendingProps);case 24:na(t,ul,l.memoizedState.cache)}return jt(l,t,a)}function wv(l,t,a){
if(l!==null)if(l.memoizedProps!==t.pendingProps)el=!0;else{if(!_o(l,a)&&(t.flags&128)===0)return el=!1,ih(l,t,a);el=(l.flags&131072)!==0}else el=!1,D&&(t.flags&
1048576)!==0&&$m(t,He,t.index);switch(t.lanes=0,t.tag){case 16:l:{var u=t.pendingProps;if(l=Ua(t.elementType),t.type=l,typeof l=="function")no(l)?(u=Ja(l,u),t.tag=
1,t=rd(null,t,l,u,a)):(t.tag=0,t=sf(null,t,l,u,a));else{if(l!=null){var e=l.$$typeof;if(e===Jf){t.tag=11,t=vd(null,t,l,u,a);break l}else if(e===wf){t.tag=14,t=sd(
null,t,l,u,a);break l}else if(e===pt){t.tag=10,t.type=l,t=Td(null,t,a);break l}}throw t=Vc(l)||l,Error(S(306,t,""))}}return t;case 0:return sf(l,t,t.type,t.pendingProps,
a);case 1:return u=t.type,e=Ja(u,t.pendingProps),rd(l,t,u,e,a);case 3:l:{if($n(t,t.stateNode.containerInfo),l===null)throw Error(S(387));u=t.pendingProps;var n=t.
memoizedState;e=n.element,uf(l,t),pe(t,u,null,a);var i=t.memoizedState;if(u=i.cache,na(t,ul,u),u!==n.cache&&tf(t,[ul],a,!0),Te(),u=i.element,n.isDehydrated)if(n=
{element:u,isDehydrated:!1,cache:i.cache},t.updateQueue.baseState=n,t.memoizedState=n,t.flags&256){t=bd(l,t,u,a);break l}else if(u!==e){e=tt(Error(S(424)),t),Re(
e),t=bd(l,t,u,a);break l}else for(l=t.stateNode.containerInfo,l.nodeType===9?l=l.body:l=l.nodeName==="HTML"?l.ownerDocument.body:l,J=ut(l.firstChild),ml=t,D=!0,
da=null,at=!0,a=uv(t,null,u,a),t.child=a;a;)a.flags=a.flags&-3|134221824,a=a.sibling;else{if(Xa(),u===e){t=jt(l,t,a);break l}nl(l,t,u,a)}t=t.child}return t;case 26:
return cu(l,t),l===null?(a=kd(t.type,null,t.pendingProps,null))?t.memoizedState=a:D||(t.stateNode=q1(t.type,t.pendingProps,oa.current,t)):t.memoizedState=kd(t.type,
l.memoizedProps,t.pendingProps,l.memoizedState),null;case 27:return jc(t),l===null&&D&&(u=t.stateNode=J1(t.type,t.pendingProps,oa.current),ml=t,at=!0,e=J,Oa(t.type)?
(Zf=e,J=ut(u.firstChild)):J=e),nl(l,t,t.pendingProps.children,a),cu(l,t),l===null&&(t.flags|=4194304),t.child;case 5:return l===null&&D&&((e=u=J)&&(u=Ih(u,t.type,
t.pendingProps,at),u!==null?(t.stateNode=u,ml=t,J=ut(u.firstChild),at=!1,e=!0):e=!1),e||za(t)),jc(t),e=t.type,n=t.pendingProps,i=l!==null?l.memoizedProps:null,u=
n.children,Gf(e,n)?u=null:i!==null&&Gf(e,i)&&(t.flags|=32),t.memoizedState!==null&&(e=ho(l,t,Fg,null,null,a),Zu._currentValue=e),cu(l,t),nl(l,t,u,a),t.child;case 6:
return l===null&&D&&((l=a=J)&&(a=Ph(a,t.pendingProps,at),a!==null?(t.stateNode=a,ml=t,J=null,l=!0):l=!1),l||za(t)),null;case 13:return Jv(l,t,a);case 4:return $n(
t,t.stateNode.containerInfo),u=t.pendingProps,l===null?t.child=La(t,null,u,a):nl(l,t,u,a),t.child;case 11:return vd(l,t,t.type,t.pendingProps,a);case 7:return u=
t.pendingProps,cu(l,t),nl(l,t,u,a),t.child;case 8:return nl(l,t,t.pendingProps.children,a),t.child;case 12:return nl(l,t,t.pendingProps.children,a),t.child;case 10:
return Td(l,t,a);case 9:return e=t.type._context,u=t.pendingProps.children,Za(t),e=gl(e),u=u(e),t.flags|=1,nl(l,t,u,a),t.child;case 14:return sd(l,t,t.type,t.pendingProps,
a);case 15:return Lv(l,t,t.type,t.pendingProps,a);case 19:return rf(l,t,a);case 31:return eh(l,t,a);case 22:return Kv(l,t,a,t.pendingProps);case 24:return Za(t),
u=gl(ul),l===null?(e=fo(),e===null&&(e=j,n=co(),e.pooledCache=n,n.refCount++,n!==null&&(e.pooledCacheLanes|=a),e=n),t.memoizedState={parent:u,cache:e},mo(t),na(
t,ul,e)):((l.lanes&a)!==0&&(uf(l,t),pe(t,null,null,a),Te()),e=l.memoizedState,n=t.memoizedState,e.parent!==u?(e={parent:u,cache:u},t.memoizedState=e,t.lanes===0&&
(t.memoizedState=t.updateQueue.baseState=e),na(t,ul,u)):(u=n.cache,na(t,ul,u),u!==e.cache&&tf(t,[ul],a,!0))),nl(l,t,t.pendingProps.children,a),t.child;case 30:return t.
stateNode===null&&(t.stateNode={autoName:null,paired:null,clones:null,ref:null}),u=t.pendingProps,u.name!=null&&u.name!=="auto"?t.flags|=l===null?18882560:18874368:
D&&Ci(t),l!==null&&l.memoizedProps.name!==u.name?t.flags|=4194816:cu(l,t),nl(l,t,u.children,a),t.child;case 29:throw t.pendingProps}throw Error(S(156,t.tag))}function Rt(l){
l.flags|=4}function pc(l,t,a,u,e){var n;if((n=(l.mode&32)!==0)&&(n=a===null?$d(t,u):$d(t,u)&&(u.src!==a.src||u.srcSet!==a.srcSet)),n){if(l.flags|=16777216,(e&335544128)===
e)if(l.stateNode.complete)l.flags|=8192;else if(p1())l.flags|=8192;else throw Ga=ii,oo}else l.flags&=-16777217}function pd(l,t){if(t.type!=="stylesheet"||(t.state.
loading&4)!==0)l.flags&=-16777217;else if(l.flags|=16777216,!W1(t))if(p1())l.flags|=8192;else throw Ga=ii,oo}function En(l,t){t!==null&&(l.flags|=4),l.flags&16384&&
(t=l.tag!==22?bm():536870912,l.lanes|=t,qu|=t)}function ce(l,t){if(!D)switch(l.tailMode){case"visible":break;case"collapsed":for(var a=l.tail,u=null;a!==null;)a.
alternate!==null&&(u=a),a=a.sibling;u===null?t||l.tail===null?l.tail=null:l.tail.sibling=null:u.sibling=null;break;default:for(t=l.tail,a=null;t!==null;)t.alternate!==
null&&(a=t),t=t.sibling;a===null?l.tail=null:a.sibling=null}}function K(l){var t=l.alternate!==null&&l.alternate.child===l.child,a=0,u=0;if(t)for(var e=l.child;e!==
null;)a|=e.lanes|e.childLanes,u|=e.subtreeFlags&1206910976,u|=e.flags&1206910976,e.return=l,e=e.sibling;else for(e=l.child;e!==null;)a|=e.lanes|e.childLanes,u|=
e.subtreeFlags,u|=e.flags,e.return=l,e=e.sibling;return l.subtreeFlags|=u,l.childLanes=a,t}function ch(l,t,a){var u=t.pendingProps;switch(io(t),t.tag){case 16:case 15:case 0:case 11:case 7:case 8:case 12:case 9:case 14:
return K(t),null;case 1:return K(t),null;case 3:return a=t.stateNode,u=null,l!==null&&(u=l.memoizedState.cache),t.memoizedState.cache!==u&&(t.flags|=2048),Gt(ul),
Cu(),a.pendingContext&&(a.context=a.pendingContext,a.pendingContext=null),(l===null||l.child===null)&&(nu(t)?Rt(t):l===null||l.memoizedState.isDehydrated&&(t.flags&
256)===0||(t.flags|=1024,rc())),K(t),null;case 26:var e=t.type,n=t.memoizedState;return l===null?(Rt(t),n!==null?(K(t),pd(t,n)):(K(t),pc(t,e,null,u,a))):n?n!==l.
memoizedState?(Rt(t),K(t),pd(t,n)):(K(t),t.flags&=-16777217):(l=l.memoizedProps,l!==u&&Rt(t),K(t),pc(t,e,l,u,a)),null;case 27:if(In(t),a=oa.current,e=t.type,l!==
null&&t.stateNode!=null)l.memoizedProps!==u&&Rt(t);else{if(!u){if(t.stateNode===null)throw Error(S(166));return K(t),t.subtreeFlags&=-33554433,null}l=At.current,
nu(t)?F0(t,l):(l=J1(e,u,a),t.stateNode=l,Rt(t))}return K(t),t.subtreeFlags&=-33554433,null;case 5:if(In(t),e=t.type,l!==null&&t.stateNode!=null)l.memoizedProps!==
u&&Rt(t);else{if(!u){if(t.stateNode===null)throw Error(S(166));return K(t),t.subtreeFlags&=-33554433,null}if(n=At.current,nu(t))F0(t,n);else{var i=Xe(oa.current);
switch(n){case 1:n=i.createElementNS("http://www.w3.org/2000/svg",e);break;case 2:n=i.createElementNS("http://www.w3.org/1998/Math/MathML",e);break;default:switch(e){case"svg":n=i.createElementNS("http://www.w3.org/2000/svg",e);break;case"math":n=i.createElementNS("http://www.w3.org/1998/Math/MathML",e);break;case"script":n=i.createElement(
"div"),n.innerHTML="<script><\/script>",n=n.removeChild(n.firstChild);break;case"select":n=typeof u.is=="string"?i.createElement("select",{is:u.is}):i.createElement(
"select"),u.multiple?n.multiple=!0:u.size&&(n.size=u.size);break;default:n=typeof u.is=="string"?i.createElement(e,{is:u.is}):i.createElement(e)}}n[sl]=t,n[ql]=
u;l:for(i=t.child;i!==null;){if(i.tag===5||i.tag===6)n.appendChild(i.stateNode);else if(i.tag!==4&&i.tag!==27&&i.child!==null){i.child.return=i,i=i.child;continue}
if(i===t)break l;for(;i.sibling===null;){if(i.return===null||i.return===t)break l;i=i.return}i.sibling.return=i.return,i=i.sibling}t.stateNode=n;l:switch(rl(n,e,
u),e){case"button":case"input":case"select":case"textarea":u=!!u.autoFocus;break l;case"img":u=!0;break l;default:u=!1}u&&Rt(t)}}return K(t),t.subtreeFlags&=-33554433,
pc(t,t.type,l===null?null:l.memoizedProps,t.pendingProps,a),null;case 6:if(l&&t.stateNode!=null)l.memoizedProps!==u&&Rt(t);else{if(typeof u!="string"&&t.stateNode===
null)throw Error(S(166));if(l=oa.current,nu(t)){if(l=t.stateNode,a=t.memoizedProps,u=null,e=ml,e!==null)switch(e.tag){case 27:case 5:u=e.memoizedProps}l[sl]=t,l=
!!(l.nodeValue===a||u!==null&&u.suppressHydrationWarning===!0||R1(l.nodeValue,a)),l||za(t,!0)}else l=Xe(l).createTextNode(u),l[sl]=t,t.stateNode=l}return K(t),null;case 31:
if(a=t.memoizedState,l===null||l.memoizedState!==null){if(u=nu(t),a!==null){if(l===null){if(!u)throw Error(S(318));if(l=t.memoizedState,l=l!==null?l.dehydrated:
null,!l)throw Error(S(557));l[sl]=t}else Xa(),(t.flags&128)===0&&(t.memoizedState=null),t.flags|=4;K(t),l=!1}else a=rc(),l!==null&&l.memoizedState!==null&&(l.memoizedState.
hydrationErrors=a),l=!0;if(!l)return t.flags&256?(Ql(t),t):(Ql(t),null);if((t.flags&128)!==0)throw Error(S(558))}return K(t),null;case 13:if(u=t.memoizedState,l===
null||l.memoizedState!==null&&l.memoizedState.dehydrated!==null){if(e=nu(t),u!==null&&u.dehydrated!==null){if(l===null){if(!e)throw Error(S(318));if(e=t.memoizedState,
e=e!==null?e.dehydrated:null,!e)throw Error(S(317));e[sl]=t}else Xa(),(t.flags&128)===0&&(t.memoizedState=null),t.flags|=4;K(t),e=!1}else e=rc(),l!==null&&l.memoizedState!==
null&&(l.memoizedState.hydrationErrors=e),e=!0;if(!e)return t.flags&256?(Ql(t),t):(Ql(t),null)}return Ql(t),(t.flags&128)!==0?(t.lanes=a,t):(a=u!==null,l=l!==null&&
l.memoizedState!==null,a&&(u=t.child,e=null,u.alternate!==null&&u.alternate.memoizedState!==null&&u.alternate.memoizedState.cachePool!==null&&(e=u.alternate.memoizedState.
cachePool.pool),n=null,u.memoizedState!==null&&u.memoizedState.cachePool!==null&&(n=u.memoizedState.cachePool.pool),n!==e&&(u.flags|=2048)),a!==l&&a&&(t.child.flags|=
8192),En(t,t.updateQueue),K(t),null);case 4:return Cu(),l===null&&Yo(t.stateNode.containerInfo),t.flags|=67108864,K(t),null;case 10:return Gt(t.type),K(t),null;case 19:
if(so(t),u=t.memoizedState,u===null)return K(t),null;if(e=(t.flags&128)!==0,n=u.rendering,n===null)if(e)ce(u,!1);else{if(ll!==0||l!==null&&(l.flags&128)!==0)for(l=
t.child;l!==null;){if(n=fi(l),n!==null){for(t.flags|=128,ce(u,!1),l=n.updateQueue,t.updateQueue=l,En(t,l),t.subtreeFlags=0,l=a,a=t.child;a!==null;)Fm(a,l),a=a.sibling;
return qe(t,yl.current&1|2),D&&Bt(t,u.treeForkCount),t.child}l=l.sibling}u.tail!==null&&Zl()>bi&&(t.flags|=128,e=!0,ce(u,!1),t.lanes=4194304)}else{if(!e)if(l=fi(
n),l!==null){if(t.flags|=128,e=!0,l=l.updateQueue,t.updateQueue=l,En(t,l),ce(u,!0),u.tail===null&&u.tailMode!=="collapsed"&&u.tailMode!=="visible"&&!n.alternate&&
!D)return K(t),null}else 2*Zl()-u.renderingStartTime>bi&&a!==536870912&&(t.flags|=128,e=!0,ce(u,!1),t.lanes=4194304);u.isBackwards?(n.sibling=t.child,t.child=n):
(l=u.last,l!==null?l.sibling=n:t.child=n,u.last=n)}if(u.tail!==null){l=u.tail;l:{for(a=l;a!==null;){if(a.alternate!==null){a=!1;break l}a=a.sibling}a=!0}return u.
rendering=l,u.tail=l.sibling,u.renderingStartTime=Zl(),l.sibling=null,n=yl.current,n=e?n&1|2:n&1,u.tailMode==="visible"||u.tailMode==="collapsed"||!a||D?qe(t,n):
(a=n,w(bl,t),w(yl,a),pl===null&&(pl=t)),D&&Bt(t,u.treeForkCount),l}return K(t),null;case 22:case 23:return Ql(t),vo(),u=t.memoizedState!==null,l!==null?l.memoizedState!==
null!==u&&(t.flags|=8192):u&&(t.flags|=8192),u?(a&536870912)!==0&&(t.flags&128)===0&&(K(t),t.subtreeFlags&6&&(t.flags|=8192)):K(t),a=t.updateQueue,a!==null&&En(
t,a.retryQueue),a=null,l!==null&&l.memoizedState!==null&&l.memoizedState.cachePool!==null&&(a=l.memoizedState.cachePool.pool),u=null,t.memoizedState!==null&&t.memoizedState.
cachePool!==null&&(u=t.memoizedState.cachePool.pool),u!==a&&(t.flags|=2048),l!==null&&hl(Ya),null;case 24:return a=null,l!==null&&(a=l.memoizedState.cache),t.memoizedState.
cache!==a&&(t.flags|=2048),Gt(ul),K(t),null;case 25:return null;case 30:return t.flags|=33554432,K(t),null}throw Error(S(156,t.tag))}function fh(l,t){switch(io(
t),t.tag){case 1:return l=t.flags,l&65536?(t.flags=l&-65537|128,t):null;case 3:return Gt(ul),Cu(),l=t.flags,(l&65536)!==0&&(l&128)===0?(t.flags=l&-65537|128,t):
null;case 26:case 27:case 5:return In(t),null;case 31:if(t.memoizedState!==null){if(Ql(t),t.alternate===null)throw Error(S(340));Xa()}return l=t.flags,l&65536?(t.
flags=l&-65537|128,t):null;case 13:if(Ql(t),l=t.memoizedState,l!==null&&l.dehydrated!==null){if(t.alternate===null)throw Error(S(340));Xa()}return l=t.flags,l&65536?
(t.flags=l&-65537|128,t):null;case 19:return so(t),l=t.flags,l&65536?(t.flags=l&-65537|128,l=t.memoizedState,l!==null&&(l.rendering=null,l.tail=null),t.flags|=4,
t):null;case 4:return Cu(),null;case 10:return Gt(t.type),null;case 22:case 23:return Ql(t),vo(),l!==null&&hl(Ya),l=t.flags,l&65536?(t.flags=l&-65537|128,t):null;case 24:
return Gt(ul),null;case 25:return null;default:return null}}function kv(l,t){switch(io(t),t.tag){case 3:Gt(ul),Cu();break;case 26:case 27:case 5:In(t);break;case 4:
Cu();break;case 31:t.memoizedState!==null&&Ql(t);break;case 13:Ql(t);break;case 19:so(t);break;case 10:Gt(t.type);break;case 22:case 23:Ql(t),vo(),l!==null&&hl(
Ya);break;case 24:Gt(ul)}}function Pe(l,t){try{var a=t.updateQueue,u=a!==null?a.lastEffect:null;if(u!==null){var e=u.next;a=e;do{if((a.tag&l)===l){u=void 0;var n=a.
create,i=a.inst;u=n(),i.destroy=u}a=a.next}while(a!==e)}}catch(c){V(t,t.return,c)}}function pa(l,t,a){try{var u=t.updateQueue,e=u!==null?u.lastEffect:null;if(e!==
null){var n=e.next;u=n;do{if((u.tag&l)===l){var i=u.inst,c=i.destroy;if(c!==void 0){i.destroy=void 0,e=t;var o=a,v=c;try{v()}catch(y){V(e,o,y)}}}u=u.next}while(u!==
n)}}catch(y){V(t,t.return,y)}}function Fv(l){var t=l.updateQueue;if(t!==null){var a=l.stateNode;try{nv(t,a)}catch(u){V(l,l.return,u)}}}function Wv(l,t,a){a.props=
Ja(l.type,l.memoizedProps),a.state=l.memoizedState;try{a.componentWillUnmount()}catch(u){V(l,t,u)}}function zt(l,t){try{var a=l.ref;if(a!==null){switch(l.tag){case 26:case 27:case 5:
var u=l.stateNode;break;case 30:var e=l.stateNode,n=Xt(l.memoizedProps,e);(e.ref===null||e.ref.name!==n)&&(e.ref=X1(n)),u=e.ref;break;case 7:if(l.stateNode===null){
var i=new wl(l);Bl(l.child,!1,Wh,i,void 0,void 0),l.stateNode=i}u=l.stateNode;break;default:u=l.stateNode}typeof a=="function"?l.refCleanup=a(u):a.current=u}}catch(c){
V(l,t,c)}}function vl(l,t){var a=l.ref,u=l.refCleanup;if(a!==null)if(typeof u=="function")try{u()}catch(e){V(l,t,e)}finally{l.refCleanup=null,l=l.alternate,l!=null&&
(l.refCleanup=null)}else if(typeof a=="function")try{a(null)}catch(e){V(l,t,e)}else a.current=null}function si(l,t){if((l.tag===5||l.tag===27||l.tag===6)&&l.alternate===
null&&t!==null)for(var a=0;a<t.length;a++)L1(l.stateNode,t[a])}function Ed(l){for(var t=l.return;t!==null&&(Mo(t)&&L1(l.stateNode,t.stateNode),!Do(t));)t=t.return}
function Oe(l){for(var t=l.return;t!==null&&(Mo(t)&&$h(l.stateNode,t.stateNode),!Do(t));)t=t.return}function Do(l){return l.tag===5||l.tag===3||l.tag===27}function Mo(l){
return l&&l.tag===7&&l.stateNode!==null}function bf(l){var t=l.type,a=l.memoizedProps,u=l.stateNode;try{l:switch(t){case"button":case"input":case"select":case"textarea":a.autoFocus&&u.focus();break l;case"img":a.src?u.src=a.src:a.srcSet&&(u.srcset=a.srcSet)}}catch(e){V(l,l.return,e)}}function Ec(l,t,a){try{var u=l.stateNode;
Ch(u,l.type,a,t),u[ql]=t}catch(e){V(l,l.return,e)}}function $v(l){return l.tag===5||l.tag===3||l.tag===26||l.tag===27&&Oa(l.type)||l.tag===4}function Nc(l){l:for(;;){
for(;l.sibling===null;){if(l.return===null||$v(l.return))return null;l=l.return}for(l.sibling.return=l.return,l=l.sibling;l.tag!==5&&l.tag!==6&&l.tag!==18;){if(l.
tag===27&&Oa(l.type)||l.flags&2||l.child===null||l.tag===4)continue l;l.child.return=l,l=l.child}if(!(l.flags&2))return l.stateNode}}function Sf(l,t,a,u){var e=l.
tag;if(e===5||e===6)e=l.stateNode,t?(a.nodeType===9?a.body:a.nodeName==="HTML"?a.ownerDocument.body:a).insertBefore(e,t):(t=a.nodeType===9?a.body:a.nodeName==="HTML"?a.ownerDocument.body:a,t.appendChild(e),a=a._reactRootContainer,a!=null||t.onclick!==null||(t.onclick=Et)),si(l,u),R=!0;else if(e!==4&&(e===27&&(si(l,u),u=
null,Oa(l.type)&&(a=l.stateNode,t=null)),l=l.child,l!==null))for(Sf(l,t,a,u),l=l.sibling;l!==null;)Sf(l,t,a,u),l=l.sibling}function gi(l,t,a,u){var e=l.tag;if(e===
5||e===6)e=l.stateNode,t?a.insertBefore(e,t):a.appendChild(e),si(l,u),R=!0;else if(e!==4&&(e===27&&(si(l,u),u=null,Oa(l.type)&&(a=l.stateNode)),l=l.child,l!==null))
for(gi(l,t,a,u),l=l.sibling;l!==null;)gi(l,t,a,u),l=l.sibling}function Iv(l){var t=l.stateNode,a=l.memoizedProps;try{for(var u=l.type,e=t.attributes;e.length;)t.
removeAttributeNode(e[0]);rl(t,u,a),t[sl]=l,t[ql]=a}catch(n){V(l,l.return,n)}}var hi=!1,Xl=null;function Nd(l){(l.tag===30||(l.subtreeFlags&33554432)!==0)&&(hi=
!0)}var Tt=null;function Od(){var l=Tt;return Tt=null,l}var Cl=0;function ku(l,t,a,u,e){return Cl=0,Pv(l.child,t,a,u,e)}function Pv(l,t,a,u,e){for(var n=!1;l!==
null;){if(l.tag===5){var i=l.stateNode;if(u!==null){var c=Qf(i);u.push(c),c.view&&(n=!0)}else n||Qf(i).view&&(n=!0);hi=!0,Y1(i,Cl===0?t:t+"_"+Cl,a),Cl++}else(l.
tag!==22||l.memoizedState===null)&&(l.tag===30&&e||Pv(l.child,t,a,u,e)&&(n=!0));l=l.sibling}return n}function _t(l,t){for(;l!==null;)l.tag===5?G1(l.stateNode,l.
memoizedProps):(l.tag!==22||l.memoizedState===null)&&(l.tag===30&&t||_t(l.child,t)),l=l.sibling}function Vn(l){if((l.subtreeFlags&18874368)!==0)for(l=l.child;l!==
null;){if((l.tag!==22||l.memoizedState===null)&&(Vn(l),l.tag===30&&(l.flags&18874368)!==0&&l.stateNode.paired)){var t=l.memoizedProps;if(t.name==null||t.name===
"auto")throw Error(S(544));var a=t.name;t=Jt(t.default,t.share),t!=="none"&&(ku(l,a,t,null,!1)||_t(l.child,!1))}l=l.sibling}}function zf(l,t){if(l.tag===30){var a=l.
stateNode,u=l.memoizedProps,e=Xt(u,a),n=Jt(u.default,a.paired?u.share:u.enter);n!=="none"?ku(l,e,n,null,!1)?(Vn(l),a.paired||t||Yu(l,u.onEnter)):_t(l.child,!1):
Vn(l)}else if((l.subtreeFlags&33554432)!==0)for(l=l.child;l!==null;)zf(l,t),l=l.sibling;else Vn(l)}function Tf(l){if(Xl!==null&&Xl.size!==0){var t=Xl;if((l.subtreeFlags&
18874368)!==0)for(l=l.child;l!==null;){if(l.tag!==22||l.memoizedState===null){if(l.tag===30&&(l.flags&18874368)!==0){var a=l.memoizedProps,u=a.name;if(u!=null&&
u!=="auto"){var e=t.get(u);if(e!==void 0){var n=Jt(a.default,a.share);if(n!=="none"&&(ku(l,u,n,null,!1)?(n=l.stateNode,e.paired=n,n.paired=e,Yu(l,a.onShare)):_t(
l.child,!1)),t.delete(u),t.size===0)break}}}Tf(l)}l=l.sibling}}}function pf(l){if(l.tag===30){var t=l.memoizedProps,a=Xt(t,l.stateNode),u=Xl!==null?Xl.get(a):void 0,
e=Jt(t.default,u!==void 0?t.share:t.exit);e!=="none"&&(ku(l,a,e,null,!1)?u!==void 0?(e=l.stateNode,u.paired=e,e.paired=u,Xl.delete(a),Yu(l,t.onShare)):Yu(l,t.onExit):
_t(l.child,!1)),Xl!==null&&Tf(l)}else if((l.subtreeFlags&33554432)!==0)for(l=l.child;l!==null;)pf(l),l=l.sibling;else Xl!==null&&Tf(l)}function l1(l){for(l=l.child;l!==
null;){if(l.tag===30){var t=l.memoizedProps,a=Xt(t,l.stateNode);t=Jt(t.default,t.update),l.flags&=-5,t!=="none"&&ku(l,a,t,l.memoizedState=[],!1)}else(l.subtreeFlags&
33554432)!==0&&l1(l);l=l.sibling}}function Ef(l){if((l.subtreeFlags&18874368)!==0)for(l=l.child;l!==null;){if(l.tag!==22||l.memoizedState===null){if(l.tag===30&&
(l.flags&18874368)!==0){var t=l.stateNode;t.paired!==null&&(t.paired=null,_t(l.child,!1))}Ef(l)}l=l.sibling}}function Zn(l){if(l.tag===30)l.stateNode.paired=null,
_t(l.child,!1),Ef(l);else if((l.subtreeFlags&33554432)!==0)for(l=l.child;l!==null;)Zn(l),l=l.sibling;else Ef(l)}function t1(l){for(l=l.child;l!==null;)l.tag===30?
_t(l.child,!1):(l.subtreeFlags&33554432)!==0&&t1(l),l=l.sibling}function Uo(l,t,a,u,e,n,i){for(var c=!1;t!==null;){if(t.tag===5){var o=t.stateNode;if(n!==null&&
Cl<n.length){var v=n[Cl],y=Qf(o);(v.view||y.view)&&(c=!0);var b;if(b=(l.flags&4)===0)if(y.clip)b=!0;else{b=v.rect;var m=y.rect;b=b.y!==m.y||b.x!==m.x||b.height!==
m.height||b.width!==m.width}b&&(l.flags|=4),y.abs?y=!v.abs:(v=v.rect,y=y.rect,y=v.height!==y.height||v.width!==y.width),y&&(l.flags|=32)}else l.flags|=32;(l.flags&
4)!==0&&Y1(o,Cl===0?a:a+"_"+Cl,e),c&&(l.flags&4)!==0||(Tt===null&&(Tt=[]),Tt.push(o,Cl===0?u:u+"_"+Cl,t.memoizedProps)),Cl++}else(t.tag!==22||t.memoizedState===
null)&&(t.tag===30&&i?l.flags|=t.flags&32:Uo(l,t.child,a,u,e,n,i)&&(c=!0));t=t.sibling}return c}function a1(l,t){for(l=l.child;l!==null;){if(l.tag===30){var a=l.
memoizedProps,u=l.stateNode,e=Xt(a,u),n=Jt(a.default,a.update);if(t){u=u.clones;var i=u===null?null:u.map(Gh)}else i=l.memoizedState,l.memoizedState=null;u=l;var c=l.
child;Cl=0,e=Uo(u,c,e,e,n,i,!1),(l.flags&4)!==0&&e&&(t||Yu(l,a.onUpdate))}else(l.subtreeFlags&33554432)!==0&&a1(l,t);l=l.sibling}}var fl=!1,G=!1,rt=!1,Oc=!1,Ad=typeof WeakSet==
"function"?WeakSet:Set,ol=null,bt=!1,he=!1,yi=!1,Nf=!1;function oh(l,t,a){if(l=l.containerInfo,qf=ju,l=Vm(l),ao(l)){if("selectionStart"in l)var u={start:l.selectionStart,
end:l.selectionEnd};else l:{u=(u=l.ownerDocument)&&u.defaultView||window;var e=u.getSelection&&u.getSelection();if(e&&e.rangeCount!==0){u=e.anchorNode;var n=e.anchorOffset,
i=e.focusNode;e=e.focusOffset;try{u.nodeType,i.nodeType}catch{u=null;break l}var c=0,o=-1,v=-1,y=0,b=0,m=l,h=null;t:for(;;){for(var z;m!==u||n!==0&&m.nodeType!==
3||(o=c+n),m!==i||e!==0&&m.nodeType!==3||(v=c+e),m.nodeType===3&&(c+=m.nodeValue.length),(z=m.firstChild)!==null;)h=m,m=z;for(;;){if(m===l)break t;if(h===u&&++y===
n&&(o=c),h===i&&++b===e&&(v=c),(z=m.nextSibling)!==null)break;m=h,h=m.parentNode}m=z}u=o===-1||v===-1?null:{start:o,end:v}}else u=null}u=u||{start:0,end:0}}else
u=null;for(Yf={focusedElem:l,selectionRange:u},ju=!1,a=(a&335544064)===a,ol=t,t=a?9270:1024;ol!==null;){if(l=ol,a&&(u=l.deletions,u!==null))for(n=0;n<u.length;n++)
a&&pf(u[n]);if(l.alternate===null&&(l.flags&2)!==0)a&&Nd(l),Nn(a);else{if(l.tag===22){if(u=l.alternate,l.memoizedState!==null){u!==null&&u.memoizedState===null&&
a&&pf(u),Nn(a);continue}else if(u!==null&&u.memoizedState!==null){a&&Nd(l),Nn(a);continue}}u=l.child,(l.subtreeFlags&t)!==0&&u!==null?(u.return=l,ol=u):(a&&l1(l),
Nn(a))}}Xl=null}function Nn(l){for(;ol!==null;){var t=ol,a=l,u=t.alternate,e=t.flags;switch(t.tag){case 0:case 11:case 15:break;case 1:if((e&1024)!==0&&u!==null){
a=void 0,e=u.memoizedProps,u=u.memoizedState;var n=t.stateNode;try{var i=Ja(t.type,e);a=n.getSnapshotBeforeUpdate(i,u),n.__reactInternalSnapshotBeforeUpdate=a}catch(c){
V(t,t.return,c)}}break;case 3:if((e&1024)!==0){if(u=t.stateNode.containerInfo,a=u.nodeType,a===9)Xf(u);else if(a===1)switch(u.nodeName){case"HEAD":case"HTML":case"BODY":Xf(u);break;default:u.textContent=""}}break;case 5:case 26:case 27:case 6:case 4:case 17:break;case 30:a&&u!==null&&(a=Xt(u.memoizedProps,u.stateNode),e=t.
memoizedProps,e=Jt(e.default,e.update),e!=="none"&&ku(u,a,e,u.memoizedState=[],!0));break;default:if((e&1024)!==0)throw Error(S(163))}if(u=t.sibling,u!==null){u.
return=t.return,ol=u;break}ol=t.return}}function u1(l,t,a){var u=a.flags;switch(a.tag){case 0:case 11:case 15:St(l,a),u&4&&Pe(5,a);break;case 1:if(St(l,a),u&4)if(l=
a.stateNode,t===null)try{l.componentDidMount()}catch(i){V(a,a.return,i)}else{var e=Ja(a.type,t.memoizedProps);t=t.memoizedState;try{l.componentDidUpdate(e,t,l.__reactInternalSnapshotBeforeUpdate)}catch(i){
V(a,a.return,i)}}u&64&&Fv(a),u&512&&zt(a,a.return);break;case 3:if(St(l,a),u&64&&(l=a.updateQueue,l!==null)){if(t=null,a.child!==null)switch(a.child.tag){case 27:case 5:
t=a.child.stateNode;break;case 1:t=a.child.stateNode}try{nv(l,t)}catch(i){V(a,a.return,i)}}break;case 27:t===null&&u&4&&Iv(a);case 26:case 5:St(l,a),t===null&&u&
4&&bf(a),u&512&&zt(a,a.return);break;case 12:St(l,a);break;case 31:St(l,a),u&4&&c1(l,a);break;case 13:St(l,a),u&4&&f1(l,a),u&64&&(l=a.memoizedState,l!==null&&(l=
l.dehydrated,l!==null&&(a=Th.bind(null,a),ly(l,a))));break;case 22:if(u=a.memoizedState!==null||fl,!u){var n=t!==null&&t.memoizedState!==null||G;t=fl,e=G,fl=u,(G=
n)&&!e?(u=2,(a.subtreeFlags&8772)!==0&&(u|=1),ft(l,a,u)):St(l,a),fl=t,G=e}break;case 30:St(l,a),u&512&&zt(a,a.return);break;case 7:u&512&&zt(a,a.return);default:
St(l,a)}}function Of(l,t){for(l=l.child;l!==null;)e1(l,t),l=l.sibling}function e1(l,t){switch(l.tag){case 5:case 26:try{var a=l.stateNode;if(t){var u=a.style;typeof u.
setProperty=="function"?u.setProperty("display","none","important"):u.display="none"}else{var e=l.stateNode,n=l.memoizedProps.style,i=n!=null&&n.hasOwnProperty(
"display")?n.display:null;e.style.display=i==null||typeof i=="boolean"?"":(""+i).trim()}}catch(o){V(l,l.return,o)}Af(l,t);break;case 6:try{l.stateNode.nodeValue=
t?"":l.memoizedProps,R=!0}catch(o){V(l,l.return,o)}break;case 18:try{var c=l.stateNode;t?Zd(c,!0):Zd(l.stateNode,!1)}catch(o){V(l,l.return,o)}break;case 22:case 23:
l.memoizedState===null&&Of(l,t);break;default:Of(l,t)}}function Af(l,t){if(l.subtreeFlags&67108864)for(l=l.child;l!==null;){l:{var a=l,u=t;switch(a.tag){case 4:
e1(a,u);break l;case 22:a.memoizedState===null&&Af(a,u);break l;default:Af(a,u)}}l=l.sibling}}function n1(l){var t=l.alternate;t!==null&&(l.alternate=null,n1(t)),
l.child=null,l.deletions=null,l.sibling=null,l.tag===5&&(t=l.stateNode,t!==null&&Ai(t)),l.stateNode=null,l.return=null,l.dependencies=null,l.memoizedProps=null,
l.memoizedState=null,l.pendingProps=null,l.stateNode=null,l.updateQueue=null}var W=null,Ml=!1;function ct(l,t,a){for(a=a.child;a!==null;)i1(l,t,a),a=a.sibling}function i1(l,t,a){
if(jl&&typeof jl.onCommitFiberUnmount=="function")try{jl.onCommitFiberUnmount(Je,a)}catch{}switch(a.tag){case 26:G||vl(a,t),ct(l,t,a),a.memoizedState?a.memoizedState.
count--:a.stateNode&&!G&&(a=a.stateNode,a.parentNode.removeChild(a));break;case 27:G||vl(a,t),Oe(a);var u=W,e=Ml;Oa(a.type)&&(W=a.stateNode,Ml=!1),ct(l,t,a),w1(
a.stateNode,a.type,a.memoizedProps),W=u,Ml=e;break;case 5:G||vl(a,t),Oe(a);case 6:if(a.tag===6&&Oe(a),u=W,e=Ml,W=null,ct(l,t,a),W=u,Ml=e,W!==null)if(Ml)try{(W.nodeType===
9?W.body:W.nodeName==="HTML"?W.ownerDocument.body:W).removeChild(a.stateNode),R=!0}catch(n){V(a,t,n)}else try{W.removeChild(a.stateNode),R=!0}catch(n){V(a,t,n)}
break;case 18:W!==null&&(Ml?(l=W,Vd(l.nodeType===9?l.body:l.nodeName==="HTML"?l.ownerDocument.body:l,a.stateNode),Lu(l)):Vd(W,a.stateNode));break;case 4:u=W,e=Ml,
W=a.stateNode.containerInfo,Ml=!0,ct(l,t,a),W=u,Ml=e;break;case 0:case 11:case 14:case 15:pa(2,a,t),G||pa(4,a,t),ct(l,t,a);break;case 1:G||(vl(a,t),u=a.stateNode,
typeof u.componentWillUnmount=="function"&&Wv(a,t,u)),ct(l,t,a);break;case 21:ct(l,t,a);break;case 22:G=(u=G)||a.memoizedState!==null,ct(l,t,a),G=u;break;case 30:
vl(a,t),ct(l,t,a);break;case 7:G||vl(a,t),ct(l,t,a);break;default:ct(l,t,a)}}function c1(l,t){if(t.memoizedState===null&&(l=t.alternate,l!==null&&(l=l.memoizedState,
l!==null))){l=l.dehydrated;try{Lu(l)}catch(a){V(t,t.return,a)}}}function f1(l,t){if(t.memoizedState===null&&(l=t.alternate,l!==null&&(l=l.memoizedState,l!==null&&
(l=l.dehydrated,l!==null))))try{Lu(l)}catch(a){V(t,t.return,a)}}function dh(l){switch(l.tag){case 31:case 13:case 19:var t=l.stateNode;return t===null&&(t=l.stateNode=
new Ad),t;case 22:return l=l.stateNode,t=l._retryCache,t===null&&(t=l._retryCache=new Ad),t;default:throw Error(S(435,l.tag))}}function On(l,t){var a=dh(l);t.forEach(
function(u){if(!a.has(u)){a.add(u);var e=ph.bind(null,l,u);u.then(e,e)}})}function Ol(l,t,a){var u=t.deletions;if(u!==null)for(var e=0;e<u.length;e++){var n=u[e],
i=l,c=t,o=c;l:for(;o!==null;){switch(o.tag){case 27:if(Oa(o.type)){W=o.stateNode,Ml=!1;break l}break;case 5:W=o.stateNode,Ml=!1;break l;case 3:case 4:W=o.stateNode.
containerInfo,Ml=!0;break l}o=o.return}if(W===null)throw Error(S(160));i1(i,c,n),W=null,Ml=!1,i=n.alternate,i!==null&&(i.return=null),n.return=null}if(t.subtreeFlags&
13886)for(t=t.child;t!==null;)o1(t,l,a),t=t.sibling}var ot=null;function o1(l,t,a){var u=l.alternate,e=l.flags;switch(l.tag){case 0:case 11:case 14:case 15:if(e&
4&&(u=l.updateQueue,u=u!==null?u.events:null,u!==null))for(var n=0;n<u.length;n++){var i=u[n];i.ref.impl=i.nextImpl}Ol(t,l,a),Al(l),e&4&&(pa(3,l,l.return),Pe(3,
l),pa(5,l,l.return));break;case 1:Ol(t,l,a),Al(l),e&512&&(G||u===null||vl(u,u.return)),e&64&&fl&&(l=l.updateQueue,l!==null&&(t=l.callbacks,t!==null&&(a=l.shared.
hiddenCallbacks,l.shared.hiddenCallbacks=a===null?t:a.concat(t))));break;case 26:if(n=ot,Ol(t,l,a),Al(l),e&512&&(G||u===null||vl(u,u.return)),e&4)if(e=u!==null?
u.memoizedState:null,a=l.memoizedState,u===null)if(a===null)if(l.stateNode===null)if(fl)l.stateNode=q1(l.type,l.memoizedProps,t.containerInfo,l);else{l:{t=l.type,
a=l.memoizedProps,e=n.ownerDocument||n;t:switch(t){case"title":u=e.getElementsByTagName("title")[0],(!u||u[Fe]||u[sl]||u.namespaceURI==="http://www.w3.org/2000/svg"||u.hasAttribute("itemprop"))&&(u=e.createElement(t),e.head.insertBefore(u,e.querySelector("head > title"))),rl(u,t,a),u[sl]=l,dl(u),t=u;break l;case"link":
if(n=Wd("link","href",e).get(t+(a.href||""))){for(i=0;i<n.length;i++)if(u=n[i],u.getAttribute("href")===(a.href==null||a.href===""?null:a.href)&&u.getAttribute(
"rel")===(a.rel==null?null:a.rel)&&u.getAttribute("title")===(a.title==null?null:a.title)&&u.getAttribute("crossorigin")===(a.crossOrigin==null?null:a.crossOrigin)){
n.splice(i,1);break t}}u=e.createElement(t),rl(u,t,a),e.head.appendChild(u);break;case"meta":if(n=Wd("meta","content",e).get(t+(a.content||""))){for(i=0;i<n.length;i++)
if(u=n[i],u.getAttribute("content")===(a.content==null?null:""+a.content)&&u.getAttribute("name")===(a.name==null?null:a.name)&&u.getAttribute("property")===(a.
property==null?null:a.property)&&u.getAttribute("http-equiv")===(a.httpEquiv==null?null:a.httpEquiv)&&u.getAttribute("charset")===(a.charSet==null?null:a.charSet)){
n.splice(i,1);break t}}u=e.createElement(t),rl(u,t,a),e.head.appendChild(u);break;default:throw Error(S(468,t))}u[sl]=l,dl(u),t=u}l.stateNode=t}else fl||jf(n,l.
type,l.stateNode);else l.stateNode=Fd(n,a,l.memoizedProps);else e!==a?(e===null?(t=u.stateNode,t===null||G||t.parentNode.removeChild(t)):e.count--,a===null?fl||
jf(n,l.type,l.stateNode):Fd(n,a,l.memoizedProps)):a===null&&l.stateNode!==null&&Ec(l,l.memoizedProps,u.memoizedProps);break;case 27:Ol(t,l,a),Al(l),e&512&&(G||u===
null||vl(u,u.return)),u!==null&&e&4&&Ec(l,l.memoizedProps,u.memoizedProps);break;case 5:if(n=rt,rt=!1,Ol(t,l,a),rt=n,Al(l),e&512&&(G||u===null||vl(u,u.return)),
l.flags&32){t=l.stateNode;try{Ru(t,""),R=!0}catch(y){V(l,l.return,y)}}e&4&&l.stateNode!=null&&(t=l.memoizedProps,Ec(l,t,u!==null?u.memoizedProps:t)),e&1024&&(Oc=
!0);break;case 6:if(Ol(t,l,a),Al(l),e&4){if(l.stateNode===null)throw Error(S(162));t=l.memoizedProps,a=l.stateNode;try{a.nodeValue=t,R=!0}catch(y){V(l,l.return,
y)}}break;case 3:if(R=!1,Jn=null,n=ot,ot=Ve(t.containerInfo),Ol(t,l,a),ot=n,Al(l),e&4&&u!==null&&u.memoizedState.isDehydrated)try{Lu(t.containerInfo)}catch(y){V(
l,l.return,y)}Oc&&(Oc=!1,d1(l)),R=!1;break;case 4:e=rt,rt=fl,u=C0(),n=ot,ot=Ve(l.stateNode.containerInfo),Ol(t,l,a),Al(l),ot=n,R&&he&&(yi=!0),R=u,rt=e;break;case 12:
Ol(t,l,a),Al(l);break;case 31:Ol(t,l,a),Al(l),e&4&&(t=l.updateQueue,t!==null&&(l.updateQueue=null,On(l,t)));break;case 13:Ol(t,l,a),Al(l),l.child.flags&8192&&l.
memoizedState!==null!=(u!==null&&u.memoizedState!==null)&&(Qi=Zl()),e&4&&(t=l.updateQueue,t!==null&&(l.updateQueue=null,On(l,t)));break;case 22:n=l.memoizedState!==
null,i=u!==null&&u.memoizedState!==null;var c=fl,o=G,v=rt;fl=c||n,rt=v||n,G=o||i,Ol(t,l,a),G=o,rt=v,fl=c,Al(l),e&8192&&(t=l.stateNode,t._visibility=n?t._visibility&
-2:t._visibility|1,!n||u===null||i||fl||G||(t=i||G,a=fl,u=G,fl=n||fl,G=t,Pt(l,2),fl=a,G=u),!n&&rt||Of(l,n)),e&4&&(t=l.updateQueue,t!==null&&(a=t.retryQueue,a!==
null&&(t.retryQueue=null,On(l,a))));break;case 19:Ol(t,l,a),Al(l),e&4&&(t=l.updateQueue,t!==null&&(l.updateQueue=null,On(l,t)));break;case 30:e&512&&(G||u===null||
vl(u,u.return)),e=C0(),n=he,i=(a&335544064)===a,c=l.memoizedProps,he=i&&Jt(c.default,c.update)!=="none",Ol(t,l,a),Al(l),i&&u!==null&&R&&(l.flags|=4),he=n,R=e;break;case 21:
break;case 7:e&512&&(G||u===null||vl(u,u.return)),u&&u.stateNode!==null&&(u.stateNode._fragmentFiber=l);default:Ol(t,l,a),Al(l)}}function Al(l){var t=l.flags;if(t&
2){try{for(var a,u=l.return;u!==null;){if($v(u)){a=u;break}u=u.return}u=null;for(var e=l.return;e!==null;){if(Mo(e)){var n=e.stateNode;u===null?u=[n]:u.push(n)}
if(Do(e))break;e=e.return}var i=u;if(a==null)throw Error(S(160));switch(a.tag){case 27:var c=a.stateNode,o=Nc(l);gi(l,o,c,i);break;case 5:var v=a.stateNode;a.flags&
32&&(Ru(v,""),a.flags&=-33);var y=Nc(l);gi(l,y,v,i);break;case 3:case 4:var b=a.stateNode.containerInfo,m=Nc(l);Sf(l,m,b,i);break;default:throw Error(S(161))}}catch(h){
V(l,l.return,h)}l.flags&=-3}t&4096&&(l.flags&=-4097)}function d1(l){if(l.subtreeFlags&1024)for(l=l.child;l!==null;){var t=l;d1(t),t.tag===5&&t.flags&1024&&(t=t.
stateNode,ju=!0,t.reset(),ju=!1),l=l.sibling}}function iu(l,t){if(t.subtreeFlags&9270)for(t=t.child;t!==null;)m1(t,l),t=t.sibling;else a1(t,!1)}function m1(l,t){
var a=l.alternate;if(a===null)zf(l,!1);else switch(l.tag){case 3:if(Nf=bt=!1,Od(),iu(t,l),!bt&&!yi){if(l=Tt,l!==null)for(var u=0;u<l.length;u+=3){a=l[u];var e=l[u+
1];G1(a,l[u+2]),a=a.ownerDocument.documentElement,a!==null&&a.animate({opacity:[0,0],pointerEvents:["none","none"]},{duration:0,fill:"forwards",pseudoElement:"::view-transition-group("+e+")"})}l=t.containerInfo,l=l.nodeType===9?l.documentElement:l.ownerDocument.documentElement,l!==null&&l.style.viewTransitionName===""&&
(l.style.viewTransitionName="none",l.animate({opacity:[0,0],pointerEvents:["none","none"]},{duration:0,fill:"forwards",pseudoElement:"::view-transition-group(root)"}),l.animate({width:[0,0],height:[0,0]},{duration:0,fill:"forwards",pseudoElement:"::view-transition"})),Nf=!0}Tt=null;break;case 5:iu(t,l);break;case 4:u=bt,
bt=!1,iu(t,l),bt&&(yi=!0),bt=u;break;case 22:l.memoizedState===null&&(a.memoizedState!==null?zf(l,!1):iu(t,l));break;case 30:u=bt,e=Od(),bt=!1,iu(t,l),bt&&(l.flags|=
4);var n=l.memoizedProps,i=l.stateNode;t=Xt(n,i),i=Xt(a.memoizedProps,i);var c=Jt(n.default,n.update);c==="none"?t=!1:(n=a.memoizedState,a.memoizedState=null,a=
l.child,Cl=0,t=Uo(l,a,t,i,c,n,!0),Cl!==(n===null?0:n.length)&&(l.flags|=32)),(l.flags&4)!==0&&t?(Yu(l,l.memoizedProps.onUpdate),Tt=e):e!==null&&(e.push.apply(e,
Tt),Tt=e),bt=(l.flags&32)!==0?!0:u;break;default:iu(t,l)}}function St(l,t){if(t.subtreeFlags&8772)for(t=t.child;t!==null;)u1(l,t.alternate,t),t=t.sibling}function Pt(l,t){
for(l=l.child;l!==null;){var a=l,u=t;switch(a.tag){case 0:case 11:case 14:case 15:pa(4,a,a.return),Pt(a,u);break;case 1:vl(a,a.return);var e=a.stateNode;typeof e.
componentWillUnmount=="function"&&Wv(a,a.return,e),Pt(a,u);break;case 27:(u&2)!==0&&w1(a.stateNode,a.type,a.memoizedProps);case 5:vl(a,a.return),a.tag!==5&&a.tag!==
27||Oe(a),Pt(a,u);break;case 6:Oe(a);break;case 26:vl(a,a.return),e=a.stateNode,a.memoizedState!==null||e===null||G||e.parentNode.removeChild(e),Pt(a,u);break;case 22:
a.memoizedState===null&&Pt(a,u);break;case 30:vl(a,a.return),Pt(a,u);break;case 7:vl(a,a.return);default:Pt(a,u)}l=l.sibling}}function ft(l,t,a){for(a=(t.subtreeFlags&
8772)!==0?a:a&-2,t=t.child;t!==null;){var u=t.alternate,e=l,n=t,i=n.flags,c=(a&1)!==0;switch(n.tag){case 0:case 11:case 15:ft(e,n,a),Pe(4,n);break;case 1:if(ft(
e,n,a),u=n,e=u.stateNode,typeof e.componentDidMount=="function")try{e.componentDidMount()}catch(y){V(u,u.return,y)}if(u=n,e=u.updateQueue,e!==null){var o=u.stateNode;
try{var v=e.shared.hiddenCallbacks;if(v!==null)for(e.shared.hiddenCallbacks=null,e=0;e<v.length;e++)ev(v[e],o)}catch(y){V(u,u.return,y)}}c&&i&64&&Fv(n),zt(n,n.return);
break;case 27:(a&2)!==0&&Iv(n);case 5:n.tag!==5&&n.tag!==27||Ed(n),ft(e,n,a),c&&u===null&&i&4&&bf(n),zt(n,n.return);break;case 6:Ed(n);break;case 26:o=n.stateNode,
n.memoizedState!==null||o===null||fl||jf(Ve(o.ownerDocument),n.type,o),ft(e,n,a),c&&u===null&&i&4&&bf(n),zt(n,n.return);break;case 12:ft(e,n,a);break;case 31:ft(
e,n,a),c&&i&4&&c1(e,n);break;case 13:ft(e,n,a),c&&i&4&&f1(e,n);break;case 22:n.memoizedState===null&&ft(e,n,a),zt(n,n.return);break;case 30:ft(e,n,a),zt(n,n.return);
break;case 7:zt(n,n.return);default:ft(e,n,a)}t=t.sibling}}function Co(l,t){var a=null;l!==null&&l.memoizedState!==null&&l.memoizedState.cachePool!==null&&(a=l.
memoizedState.cachePool.pool),l=null,t.memoizedState!==null&&t.memoizedState.cachePool!==null&&(l=t.memoizedState.cachePool.pool),l!==a&&(l!=null&&l.refCount++,
a!=null&&$e(a))}function Ho(l,t){l=null,t.alternate!==null&&(l=t.alternate.memoizedState.cache),t=t.memoizedState.cache,t!==l&&(t.refCount++,l!=null&&$e(l))}function Wl(l,t,a,u){
var e=(a&335544064)===a;if(t.subtreeFlags&(e?10262:10256))for(t=t.child;t!==null;)v1(l,t,a,u),t=t.sibling;else e&&t1(t)}function v1(l,t,a,u){var e=(a&335544064)===
a;e&&t.alternate===null&&t.return!==null&&t.return.alternate!==null&&Zn(t);var n=t.flags;switch(t.tag){case 0:case 11:case 15:Wl(l,t,a,u),n&2048&&Pe(9,t);break;case 1:
Wl(l,t,a,u);break;case 3:Wl(l,t,a,u),e&&Nf&&(l=l.containerInfo,l=l.nodeType===9?l.body:l.nodeName==="HTML"?l.ownerDocument.body:l,l.style.viewTransitionName==="root"&&(l.style.viewTransitionName=""),l=l.ownerDocument.documentElement,l!==null&&l.style.viewTransitionName==="none"&&(l.style.viewTransitionName="")),n&2048&&
(n=null,t.alternate!==null&&(n=t.alternate.memoizedState.cache),t=t.memoizedState.cache,t!==n&&(t.refCount++,n!=null&&$e(n)));break;case 12:if(n&2048){Wl(l,t,a,
u),n=t.stateNode;try{var i=t.memoizedProps,c=i.id,o=i.onPostCommit;typeof o=="function"&&o(c,t.alternate===null?"mount":"update",n.passiveEffectDuration,-0)}catch(v){
V(t,t.return,v)}}else Wl(l,t,a,u);break;case 31:Wl(l,t,a,u);break;case 13:Wl(l,t,a,u);break;case 23:break;case 22:i=t.stateNode,c=t.alternate,t.memoizedState!==
null?(e&&c!==null&&c.memoizedState===null&&Zn(c),i._visibility&2?Wl(l,t,a,u):Ae(l,t)):(e&&c!==null&&c.memoizedState!==null&&Zn(t),i._visibility&2?Wl(l,t,a,u):(i.
_visibility|=2,fu(l,t,a,u,(t.subtreeFlags&10256)!==0||!1))),n&2048&&Co(c,t);break;case 24:Wl(l,t,a,u),n&2048&&Ho(t.alternate,t);break;case 30:e&&(n=t.alternate,
n!==null&&(_t(n.child,!0),_t(t.child,!0))),Wl(l,t,a,u);break;default:Wl(l,t,a,u)}}function fu(l,t,a,u,e){for(e=e&&((t.subtreeFlags&10256)!==0||!1),t=t.child;t!==
null;){var n=l,i=t,c=a,o=u,v=i.flags;switch(i.tag){case 0:case 11:case 15:fu(n,i,c,o,e),Pe(8,i);break;case 23:break;case 22:var y=i.stateNode;i.memoizedState!==
null?y._visibility&2?fu(n,i,c,o,e):Ae(n,i):(y._visibility|=2,fu(n,i,c,o,e)),e&&v&2048&&Co(i.alternate,i);break;case 24:fu(n,i,c,o,e),e&&v&2048&&Ho(i.alternate,i);
break;default:fu(n,i,c,o,e)}t=t.sibling}}function Ae(l,t){if(t.subtreeFlags&10256)for(t=t.child;t!==null;){var a=l,u=t,e=u.flags;switch(u.tag){case 22:Ae(a,u),e&
2048&&Co(u.alternate,u);break;case 24:Ae(a,u),e&2048&&Ho(u.alternate,u);break;default:Ae(a,u)}t=t.sibling}}var Ca=8192;function Da(l,t,a){if(l.subtreeFlags&Ca)for(l=
l.child;l!==null;)s1(l,t,a),l=l.sibling}function s1(l,t,a){switch(l.tag){case 26:Da(l,t,a),l.flags&Ca&&(l.memoizedState!==null?gy(a,ot,l.memoizedState,l.memoizedProps):
(l=l.stateNode,(t&335544128)===t&&Id(a,l)));break;case 5:Da(l,t,a),l.flags&Ca&&(l=l.stateNode,(t&335544128)===t&&Id(a,l));break;case 3:case 4:var u=ot;ot=Ve(l.stateNode.
containerInfo),Da(l,t,a),ot=u;break;case 22:l.memoizedState===null&&(u=l.alternate,u!==null&&u.memoizedState!==null?(u=Ca,Ca=16777216,Da(l,t,a),Ca=u):Da(l,t,a));
break;case 30:if((l.flags&Ca)!==0&&(u=l.memoizedProps.name,u!=null&&u!=="auto")){var e=l.stateNode;e.paired=null,Xl===null&&(Xl=new Map),Xl.set(u,e)}Da(l,t,a);break;default:
Da(l,t,a)}}function g1(l){var t=l.alternate;if(t!==null&&(l=t.child,l!==null)){t.child=null;do t=l.sibling,l.sibling=null,l=t;while(l!==null)}}function fe(l){var t=l.
deletions;if((l.flags&16)!==0){if(t!==null)for(var a=0;a<t.length;a++){var u=t[a];ol=u,y1(u,l)}g1(l)}if(l.subtreeFlags&10256)for(l=l.child;l!==null;)h1(l),l=l.sibling}
function h1(l){switch(l.tag){case 0:case 11:case 15:fe(l),l.flags&2048&&pa(9,l,l.return);break;case 3:fe(l);break;case 12:fe(l);break;case 22:var t=l.stateNode;
l.memoizedState!==null&&t._visibility&2&&(l.return===null||l.return.tag!==13)?(t._visibility&=-3,jn(l)):fe(l);break;default:fe(l)}}function jn(l){var t=l.deletions;
if((l.flags&16)!==0){if(t!==null)for(var a=0;a<t.length;a++){var u=t[a];ol=u,y1(u,l)}g1(l)}for(l=l.child;l!==null;){switch(t=l,t.tag){case 0:case 11:case 15:pa(
8,t,t.return),jn(t);break;case 22:a=t.stateNode,a._visibility&2&&(a._visibility&=-3,jn(t));break;default:jn(t)}l=l.sibling}}function y1(l,t){for(;ol!==null;){var a=ol;
switch(a.tag){case 0:case 11:case 15:pa(8,a,t);break;case 23:case 22:if(a.memoizedState!==null&&a.memoizedState.cachePool!==null){var u=a.memoizedState.cachePool.
pool;u!=null&&u.refCount++}break;case 24:$e(a.memoizedState.cache)}if(u=a.child,u!==null)u.return=a,ol=u;else l:for(a=l;ol!==null;){u=ol;var e=u.sibling,n=u.return;
if(n1(u),u===a){ol=null;break l}if(e!==null){e.return=n,ol=e;break l}ol=n}}}var mh={getCacheForType:function(l){var t=gl(ul),a=t.data.get(l);return a===void 0&&
(a=l(),t.data.set(l,a)),a},cacheSignal:function(){return gl(ul).controller.signal}},vh=typeof WeakMap=="function"?WeakMap:Map,B=0,j=null,C=null,H=0,Q=0,Yl=null,
ia=!1,Fu=!1,Ro=!1,Lt=0,ll=0,Ea=0,Qa=0,ri=0,Vl=0,qu=0,xe=null,Ul=null,xf=!1,Qi=0,r1=0,bi=1/0,Si=null,ha=null,I=0,mt=null,wa=null,xt=0,_f=0,Df=null,b1=null,Du=null,
Mu=null,Uu=null,_e=0,Ln=null;function Kl(){return(B&2)!==0&&H!==0?H&-H:x.T!==null?qo():pm()}function S1(){if(Vl===0)if((H&536870912)===0||D){var l=vn;vn<<=1,(vn&
3932160)===0&&(vn=262144),Vl=l}else Vl=536870912;return l=bl.current,l!==null&&(l.flags|=32),Vl}function Yu(l,t){if(t!=null){var a=l.stateNode,u=a.ref;u===null&&
(u=a.ref=X1(Xt(l.memoizedProps,a))),Mu===null&&(Mu=[]),Mu.push(t.bind(null,u))}}function Rl(l,t,a){(l===j&&(Q===2||Q===9)||l.cancelPendingCommit!==null)&&(Gu(l,
0),ca(l,H,Vl,!1)),ke(l,a),((B&2)===0||l!==j)&&(l===j&&((B&2)===0&&(Qa|=a),ll===4&&ca(l,H,Vl,!1)),Mt(l))}function z1(l,t,a){if((B&6)!==0)throw Error(S(327));var u=!a&&
(t&127)===0&&(t&l.expiredLanes)===0||we(l,t),e=u?hh(l,t):Ac(l,t,!0),n=u;do{if(e===0){Fu&&!u&&ca(l,t,0,!1);break}else{if(a=l.current.alternate,n&&!sh(a)){e=Ac(l,
t,!1),n=!1;continue}if(e===2){if(n=t,l.errorRecoveryDisabledLanes&n)var i=0;else i=l.pendingLanes&-536870913,i=i!==0?i:i&536870912?536870912:0;if(i!==0){t=i;l:{
var c=l;e=xe;var o=c.current.memoizedState.isDehydrated;if(o&&(Gu(c,i).flags|=256),i=Ac(c,i,!1),i!==2&&i!==6){if(Ro&&!o){c.errorRecoveryDisabledLanes|=n,Qa|=n,e=
4;break l}n=Ul,Ul=e,n!==null&&(Ul===null?Ul=n:Ul.push.apply(Ul,n))}e=i}if(n=!1,e!==2)continue}}if(e===1){Gu(l,0),ca(l,t,0,!0);break}l:{switch(u=l,n=e,n){case 0:case 1:
throw Error(S(345));case 4:if((t&4194048)!==t&&(t&62914560)!==t)break;case 6:ca(u,t,Vl,!ia);break l;case 2:Ul=null;break;case 3:case 5:break;default:throw Error(
S(329))}if((t&62914560)===t&&(e=Qi+300-Zl(),10<e)){if(ca(u,t,Vl,!ia),Oi(u,0,!0)!==0)break l;xt=t,u.timeoutHandle=Go(xd.bind(null,u,a,Ul,Si,xf,t,Vl,Qa,qu,ia,n,"Throttled",-0,0),e);break l}xd(u,a,Ul,Si,xf,t,Vl,Qa,qu,ia,n,null,-0,0)}}break}while(!0);Mt(l)}function xd(l,t,a,u,e,n,i,c,o,v,y,b,m,h){l.timeoutHandle=-1;var z=t.
subtreeFlags,p=(n&335544064)===n;if(b=null,(p||z&8192||(z&16785408)===16785408)&&(b={stylesheets:null,count:0,imgCount:0,imgBytes:0,suspenseyImages:[],waitingForImages:!0,
waitingForViewTransition:!1,unsuspend:Et},Xl=null,s1(t,n,b),p&&(z=b,p=l.containerInfo,p=(p.nodeType===9?p:p.ownerDocument).__reactViewTransition,p!=null&&(z.count++,
z.waitingForViewTransition=!0,z=Ze.bind(z),p.finished.then(z,z))),z=(n&62914560)===n?Qi-Zl():(n&4194048)===n?r1-Zl():0,z=hy(b,z),z!==null)){xt=n,l.cancelPendingCommit=
z(Dd.bind(null,l,t,n,a,u,e,i,c,o,v,y,b,null,m,h)),ca(l,n,i,!v);return}Dd(l,t,n,a,u,e,i,c,o,v,y,b)}function sh(l){for(var t=l;;){var a=t.tag;if((a===0||a===11||a===
15)&&t.flags&16384&&(a=t.updateQueue,a!==null&&(a=a.stores,a!==null)))for(var u=0;u<a.length;u++){var e=a[u],n=e.getSnapshot;e=e.value;try{if(!Jl(n(),e))return!1}catch{
return!1}}if(a=t.child,t.subtreeFlags&16384&&a!==null)a.return=t,t=a;else{if(t===l)break;for(;t.sibling===null;){if(t.return===null||t.return===l)return!0;t=t.return}
t.sibling.return=t.return,t=t.sibling}}return!0}function ca(l,t,a,u){t=rm(l,t),t&=~ri,t&=~Qa,l.suspendedLanes|=t,l.pingedLanes&=~t,u&&(l.warmLanes|=t),u=l.expirationTimes;
for(var e=t;0<e;){var n=31-Ll(e),i=1<<n;u[n]=-1,e&=~i}a!==0&&Sm(l,a,t)}function Xi(){return(B&6)===0?(ln(0,!1),!1):!0}function Bo(){if(C!==null){if(Q===0)var l=C.
return;else l=C,qt=Ia=null,bo(l),Au=null,Be=0,l=C;for(;l!==null;)kv(l.alternate,l),l=l.return;C=null}}function Gu(l,t){var a=l.timeoutHandle;return a!==-1&&(l.timeoutHandle=
-1,Bh(a)),a=l.cancelPendingCommit,a!==null&&(l.cancelPendingCommit=null,a()),xt=0,Bo(),j=l,C=a=Yt(l.current,null),H=t,Q=0,Yl=null,ia=!1,Fu=we(l,t),Ro=!1,qu=Vl=ri=
Qa=Ea=ll=0,Ul=xe=null,xf=!1,Lt=rm(l,t),Mi(),a}function T1(l,t){_=null,x.H=mi,t===wu||t===Hi?(t=ld(),Q=3):t===oo?(t=ld(),Q=4):Q=t===Ao?8:t!==null&&typeof t=="object"&&typeof t.then=="function"?6:1,Yl=t,C===null&&(ll=1,vi(l,tt(t,l.current)))}function p1(){var l=bl.current;return l===null?!0:(H&4194048)===H?pl===null:(H&62914560)===
H||(H&536870912)!==0?l===pl:!1}function E1(){var l=x.H;return x.H=mi,l===null?mi:l}function N1(){var l=x.A;return x.A=mh,l}function zi(){ll=4,ia||(H&4194048)!==
H&&bl.current!==null||(Fu=!0),(Ea&134217727)===0&&(Qa&134217727)===0||j===null||ca(j,H,Vl,!1)}function Ac(l,t,a){var u=B;B|=2;var e=E1(),n=N1();(j!==l||H!==t)&&
(Si=null,Gu(l,t)),t=!1;var i=ll;l:do try{if(Q!==0&&C!==null){var c=C,o=Yl;switch(Q){case 8:Bo(),i=6;break l;case 3:case 2:case 9:case 6:bl.current===null&&(t=!0);
var v=Q;if(Q=0,Yl=null,Tu(l,c,o,v),a&&Fu){i=0;break l}break;default:v=Q,Q=0,Yl=null,Tu(l,c,o,v)}}gh(),i=ll;break}catch(y){T1(l,y)}while(!0);return t&&l.shellSuspendCounter++,
qt=Ia=null,B=u,x.H=e,x.A=n,C===null&&(j=null,H=0,Mi()),i}function gh(){for(;C!==null;)O1(C)}function hh(l,t){var a=B;B|=2;var u=E1(),e=N1();j!==l||H!==t?(Si=null,
bi=Zl()+500,Gu(l,t)):Fu=we(l,t);l:do try{if(Q!==0&&C!==null){t=C;var n=Yl;t:switch(Q){case 1:Q=0,Yl=null,Tu(l,t,n,1);break;case 2:case 9:if(P0(n)){Q=0,Yl=null,_d(
t);break}t=function(){Q!==2&&Q!==9||j!==l||(Q=7),Mt(l)},n.then(t,t);break l;case 3:Q=7;break l;case 4:Q=5;break l;case 7:P0(n)?(Q=0,Yl=null,_d(t)):(Q=0,Yl=null,
Tu(l,t,n,7));break;case 5:var i=null;switch(C.tag){case 26:i=C.memoizedState;case 5:case 27:var c=C;if(i?W1(i):c.stateNode.complete){Q=0,Yl=null;var o=c.sibling;
if(o!==null)C=o;else{var v=c.return;v!==null?(C=v,Vi(v)):C=null}break t}}Q=0,Yl=null,Tu(l,t,n,5);break;case 6:Q=0,Yl=null,Tu(l,t,n,6);break;case 8:Bo(),ll=6;break l;default:
throw Error(S(462))}}yh();break}catch(y){T1(l,y)}while(!0);return qt=Ia=null,x.H=u,x.A=e,B=a,C!==null?0:(j=null,H=0,Mi(),ll)}function yh(){for(;C!==null&&!Hs();)
O1(C)}function O1(l){var t=wv(l.alternate,l,Lt);l.memoizedProps=l.pendingProps,t===null?Vi(l):C=t}function _d(l){var t=l,a=t.alternate;switch(t.tag){case 15:case 0:
t=yd(a,t,t.pendingProps,t.type,void 0,H);break;case 11:t=yd(a,t,t.pendingProps,t.type.render,t.ref,H);break;case 5:bo(t);var u=t;u===ml&&(D?(ei(u),u.tag===5&&u.
stateNode!=null&&(J=u.stateNode)):(ei(u),D=!0));default:kv(a,t),t=C=Fm(t,Lt),t=wv(a,t,Lt)}l.memoizedProps=l.pendingProps,t===null?Vi(l):C=t}function Tu(l,t,a,u){
qt=Ia=null,bo(t),Au=null,Be=0;var e=t.return;try{if(uh(l,e,t,a,H)){ll=1,vi(l,tt(a,l.current)),C=null;return}}catch(n){if(e!==null)throw C=e,n;ll=1,vi(l,tt(a,l.current)),
C=null;return}t.flags&32768?(D||u===1?l=!0:Fu||(H&536870912)!==0?l=!1:(ia=l=!0,(u===2||u===9||u===3||u===6)&&(u=bl.current,u!==null&&u.tag===13&&(u.flags|=16384))),
A1(t,l)):Vi(t)}function Vi(l){var t=l;do{if((t.flags&32768)!==0){A1(t,ia);return}l=t.return;var a=ch(t.alternate,t,Lt);if(a!==null){C=a;return}if(t=t.sibling,t!==
null){C=t;return}C=t=l}while(t!==null);ll===0&&(ll=5)}function A1(l,t){do{var a=fh(l.alternate,l);if(a!==null){a.flags&=32767,C=a;return}if(a=l.return,a!==null&&
(a.flags|=32768,a.subtreeFlags=0,a.deletions=null),!t&&(l=l.sibling,l!==null)){C=l;return}C=l=a}while(l!==null);ll=6,C=null}function Dd(l,t,a,u,e,n,i,c,o,v,y,b){
l.cancelPendingCommit=null;do Zi();while(I!==0);if((B&6)!==0)throw Error(S(327));if(t!==null){if(t===l.current)throw Error(S(177));l===j&&(C=j=null,H=0),wa=t,mt=
l,xt=a,Df=e,b1=u,rh(l,t,a,i,c,o,b)}}function rh(l,t,a,u,e,n,i){var c=t.lanes|t.childLanes;if(_f=c,c|=uo,js(l,a,c,u,e,n),Mu=null,(a&335544064)===a?(Uu=Kg(l),u=10262):
(Uu=null,u=10256),(t.subtreeFlags&u)!==0||(t.flags&u)!==0?(l.callbackNode=null,l.callbackPriority=0,Eh(Pn,function(){return Hf(),null})):(l.callbackNode=null,l.
callbackPriority=0),hi=!1,u=(t.flags&13878)!==0,(t.subtreeFlags&13878)!==0||u){u=x.T,x.T=null,e=q.p,q.p=2,n=B,B|=4;try{oh(l,t,a)}finally{B=n,q.p=e,x.T=u}}I=1,hi?
Du=Vh(i,l.containerInfo,Uu,Mf,Uf,Sh,Cf,Hf,bh,null,null):(Mf(),Uf(),Cf())}function bh(l){if(I!==0){var t=mt.onRecoverableError;t(l,{componentStack:null})}}function Sh(){
I===3&&(I=0,m1(wa,mt),I=4)}function Mf(){if(I===1){I=0;var l=mt,t=wa,a=xt,u=(t.flags&13878)!==0;if((t.subtreeFlags&13878)!==0||u){u=x.T,x.T=null;var e=q.p;q.p=2;
var n=B;B|=4;try{he=yi=!1,o1(t,l,a),a=Yf;var i=Vm(l.containerInfo),c=a.focusedElem,o=a.selectionRange;if(i!==c&&c&&c.ownerDocument&&Xm(c.ownerDocument.documentElement,
c)){if(o!==null&&ao(c)){var v=o.start,y=o.end;if(y===void 0&&(y=v),"selectionStart"in c)c.selectionStart=v,c.selectionEnd=Math.min(y,c.value.length);else{var b=c.
ownerDocument||document,m=b&&b.defaultView||window;if(m.getSelection){var h=m.getSelection(),z=c.textContent.length,p=Math.min(o.start,z),O=o.end===void 0?p:Math.
min(o.end,z);!h.extend&&p>O&&(i=O,O=p,p=i);var s=K0(c,p),d=K0(c,O);if(s&&d&&(h.rangeCount!==1||h.anchorNode!==s.node||h.anchorOffset!==s.offset||h.focusNode!==d.
node||h.focusOffset!==d.offset)){var f=b.createRange();f.setStart(s.node,s.offset),h.removeAllRanges(),p>O?(h.addRange(f),h.extend(d.node,d.offset)):(f.setEnd(d.
node,d.offset),h.addRange(f))}}}}for(b=[],h=c;h=h.parentNode;)h.nodeType===1&&b.push({element:h,left:h.scrollLeft,top:h.scrollTop});for(typeof c.focus=="function"&&c.focus(),c=0;c<b.length;c++){var g=b[c];g.element.scrollLeft=g.left,g.element.scrollTop=g.top}}ju=!!qf,Yf=qf=null}finally{B=n,q.p=e,x.T=u}}l.current=t,I=2}}
function Uf(){if(I===2){I=0;var l=mt,t=wa,a=(t.flags&8772)!==0;if((t.subtreeFlags&8772)!==0||a){a=x.T,x.T=null;var u=q.p;q.p=2;var e=B;B|=4;try{u1(l,t.alternate,
t)}finally{B=e,q.p=u,x.T=a}}I=3}}function Cf(){if(I===4||I===3){I=0;var l=Du;Du=null,Rs();var t=mt,a=wa,u=xt,e=b1,n=(u&335544064)===u?10262:10256;if((a.subtreeFlags&
n)!==0||(a.flags&n)!==0?I=5:(I=0,wa=mt=null,x1(t,t.pendingLanes)),n=t.pendingLanes,n===0&&(ha=null),Wf(u),a=a.stateNode,jl&&typeof jl.onCommitFiberRoot=="function")try{jl.onCommitFiberRoot(Je,a,void 0,(a.current.flags&128)===128)}catch{}if(e!==null){a=x.T,n=q.p,q.p=2,x.T=null;try{for(var i=t.onRecoverableError,c=0;c<e.
length;c++){var o=e[c];i(o.value,{componentStack:o.stack})}}finally{x.T=a,q.p=n}}if(e=Mu,i=Uu,Uu=null,e!==null&&(Mu=null,i===null&&(i=[]),l!==null))for(o=0;o<e.
length;o++)a=(0,e[o])(i),a!==void 0&&l.finished.finally(a);(xt&3)!==0&&Zi(),Mt(t),n=t.pendingLanes,(u&261930)!==0&&(n&42)!==0?t===Ln?_e++:(_e=0,Ln=t):(_e=0,Ln=null),
ln(0,!1)}}function x1(l,t){(l.pooledCacheLanes&=t)===0&&(t=l.pooledCache,t!=null&&(l.pooledCache=null,$e(t)))}function Zi(){return Du!==null&&(Du.skipTransition(),
Du=null),Mf(),Uf(),Cf(),Hf()}function Hf(){if(I!==5)return!1;var l=mt,t=_f;_f=0;var a=Wf(xt),u=x.T,e=q.p;try{q.p=32>a?32:a,x.T=null,a=Df,Df=null;var n=mt,i=xt;if(I=
0,wa=mt=null,xt=0,(B&6)!==0)throw Error(S(331));var c=B;if(B|=4,h1(n.current),v1(n,n.current,i,a),B=c,ln(0,!1),jl&&typeof jl.onPostCommitFiberRoot=="function")try{
jl.onPostCommitFiberRoot(Je,n)}catch{}return!0}finally{q.p=e,x.T=u,x1(l,t)}}function Md(l,t,a){t=tt(a,t),t=vf(l.stateNode,t,2),l=va(l,t,2),l!==null&&(ke(l,2),Mt(
l))}function V(l,t,a){if(l.tag===3)Md(l,l,a);else for(;t!==null;){if(t.tag===3){Md(t,l,a);break}else if(t.tag===1){var u=t.stateNode;if(typeof t.type.getDerivedStateFromError==
"function"||typeof u.componentDidCatch=="function"&&(ha===null||!ha.has(u))){l=tt(a,l),a=Zv(2),u=va(t,a,2),u!==null&&(jv(a,u,t,l),ke(u,2),Mt(u));break}}t=t.return}}
function xc(l,t,a){var u=l.pingCache;if(u===null){u=l.pingCache=new vh;var e=new Set;u.set(t,e)}else e=u.get(t),e===void 0&&(e=new Set,u.set(t,e));e.has(a)||(Ro=
!0,e.add(a),l=zh.bind(null,l,t,a),t.then(l,l))}function zh(l,t,a){var u=l.pingCache;u!==null&&u.delete(t),l.pingedLanes|=l.suspendedLanes&a,l.warmLanes&=~a,j===
l&&(H&a)===a&&((ll===4||ll===3&&(H&62914560)===H&&300>Zl()-Qi)&&(B&2)===0?Gu(l,0):ri|=a,qu===H&&(qu=0)),Mt(l)}function _1(l,t){t===0&&(t=bm()),l=$a(l,t),l!==null&&
(ke(l,t),Mt(l))}function Th(l){var t=l.memoizedState,a=0;t!==null&&(a=t.retryLane),_1(l,a)}function ph(l,t){var a=0;switch(l.tag){case 31:case 13:var u=l.stateNode,
e=l.memoizedState;e!==null&&(a=e.retryLane);break;case 19:u=l.stateNode;break;case 22:u=l.stateNode._retryCache;break;default:throw Error(S(314))}u!==null&&u.delete(
t),_1(l,a)}function Eh(l,t){return kf(l,t)}var Qu=null,ou=null,Rf=!1,Ti=!1,_c=!1,fa=0;function Mt(l){l!==ou&&l.next===null&&(ou===null?Qu=ou=l:ou=ou.next=l),Ti=
!0,Rf||(Rf=!0,Oh())}function ln(l,t){if(!_c&&Ti){_c=!0;do for(var a=!1,u=Qu;u!==null;){if(!t)if(l!==0){var e=u.pendingLanes;if(e===0)var n=0;else{var i=u.suspendedLanes,
c=u.pingedLanes;n=(1<<31-Ll(42|l)+1)-1,n&=e&~(i&~c),n=n&201326741?n&201326741|1:n?n|2:0}n!==0&&(a=!0,Ud(u,n))}else n=H,n=Oi(u,u===j?n:0,u.cancelPendingCommit!==
null||u.timeoutHandle!==-1),(n&3)===0||we(u,n)||(a=!0,Ud(u,n));u=u.next}while(a);_c=!1}}function Nh(){D1()}function D1(){Ti=Rf=!1;var l=0;fa!==0&&Rh()&&(l=fa);for(var t=Zl(),
a=null,u=Qu;u!==null;){var e=u.next,n=M1(u,t);n===0?(u.next=null,a===null?Qu=e:a.next=e,e===null&&(ou=a)):(a=u,(l!==0||(n&3)!==0)&&(Ti=!0)),u=e}I!==0&&I!==5||ln(
l,!1),fa!==0&&(fa=0)}function M1(l,t){for(var a=l.suspendedLanes,u=l.pingedLanes,e=l.expirationTimes,n=l.pendingLanes&-62914561;0<n;){var i=31-Ll(n),c=1<<i,o=e[i];
o===-1?((c&a)===0||(c&u)!==0)&&(e[i]=Zs(c,t)):o<=t&&(l.expiredLanes|=c),n&=~c}if(t=j,a=H,a=Oi(l,l===t?a:0,l.cancelPendingCommit!==null||l.timeoutHandle!==-1),u=
l.callbackNode,a===0||l===t&&(Q===2||Q===9)||l.cancelPendingCommit!==null)return u!==null&&u!==null&&ic(u),l.callbackNode=null,l.callbackPriority=0;if((a&3)===0||
we(l,a)){if(t=a&-a,t===l.callbackPriority)return t;switch(u!==null&&ic(u),Wf(a)){case 2:case 8:a=hm;break;case 32:a=Pn;break;case 268435456:a=ym;break;default:a=
Pn}return u=U1.bind(null,l),a=kf(a,u),l.callbackPriority=t,l.callbackNode=a,t}return u!==null&&u!==null&&ic(u),l.callbackPriority=2,l.callbackNode=null,2}function U1(l,t){
if(I!==0&&I!==5)return l.callbackNode=null,l.callbackPriority=0,null;var a=l.callbackNode;if(Zi()&&l.callbackNode!==a)return null;var u=H;return u=Oi(l,l===j?u:
0,l.cancelPendingCommit!==null||l.timeoutHandle!==-1),u===0?null:(z1(l,u,t),M1(l,Zl()),l.callbackNode!=null&&l.callbackNode===a?U1.bind(null,l):null)}function Ud(l,t){
if(Zi())return null;z1(l,t,!0)}function Oh(){qh(function(){(B&6)!==0?kf(gm,Nh):D1()})}function qo(){if(fa===0){var l=ja;l===0&&(l=mn,mn<<=1,(mn&261888)===0&&(mn=
256)),fa=l}return fa}function Cd(l){return l==null||typeof l=="symbol"||typeof l=="boolean"?null:typeof l=="function"?l:Cn(l)}function Ah(l,t,a,u,e){if(t==="submit"&&a&&a.stateNode===e){var n=Cd((e[ql]||null).action),i=u.submitter;i&&(t=(t=i[ql]||null)?Cd(t.formAction):i.getAttribute("formAction"),t!==null&&(n=t,i=null));
var c=new xi("action","action",null,u,e);l.push({event:c,listeners:[{instance:null,listener:function(){if(u.defaultPrevented){if(fa!==0){var o=new FormData(e,i);
df(a,{pending:!0,data:o,method:e.method,action:n},null,o)}}else typeof n=="function"&&(c.preventDefault(),o=new FormData(e,i),df(a,{pending:!0,data:o,method:e.method,
action:n},n,o))},currentTarget:e}]})}}for(An=0;An<Ic.length;An++)xn=Ic[An],Hd=xn.toLowerCase(),Rd=xn[0].toUpperCase()+xn.slice(1),vt(Hd,"on"+Rd);var xn,Hd,Rd,An;
vt(jm,"onAnimationEnd");vt(Lm,"onAnimationIteration");vt(Km,"onAnimationStart");vt("dblclick","onDoubleClick");vt("focusin","onFocus");vt("focusout","onBlur");vt(
Yg,"onTransitionRun");vt(Gg,"onTransitionStart");vt(Qg,"onTransitionCancel");vt(Jm,"onTransitionEnd");Hu("onMouseEnter",["mouseout","mouseover"]);Hu("onMouseLeave",["mouseout","mouseover"]);Hu("onPointerEnter",["pointerout","pointerover"]);Hu("onPointerLeave",["pointerout","pointerover"]);Fa("onChange","change click focusin focusout input keydown keyup selectionchange".split(" "));Fa("onSelect","focusout contextmenu dragend focusin keydown keyup mousedown mouseup selectionchange".split(" "));Fa("onBeforeInput",["compositionend","keypress","textInput","paste"]);Fa("onCompositionEnd","compositionend focusout keydown keypress keyup mousedown".split(" "));Fa("onCompositionStart","compositionstart focusout keydown keypress keyup mousedown".split(" "));Fa("onCompositionUpdate","compositionupdate focusout keydown keypress keyup mousedown".split(" "));var Ge="abort canplay canplaythrough durationchange emptied encrypted ended error loadeddata loadedmetadata loadstart pause play playing progress ratechange resize seeked seeking stalled suspend timeupdate volumechange waiting".split(" "),xh=new Set("beforetoggle cancel close invalid load scroll scrollend toggle".split(" ").concat(Ge));function C1(l,t){t=(t&4)!==0;for(var a=0;a<l.length;a++){var u=l[a],e=u.event;u=u.listeners;
l:{var n=void 0;if(t)for(var i=u.length-1;0<=i;i--){var c=u[i],o=c.instance,v=c.currentTarget;if(c=c.listener,o!==n&&e.isPropagationStopped())break l;n=c,e.currentTarget=
v;try{n(e)}catch(y){ti(y)}e.currentTarget=null,n=o}else for(i=0;i<u.length;i++){if(c=u[i],o=c.instance,v=c.currentTarget,c=c.listener,o!==n&&e.isPropagationStopped())
break l;n=c,e.currentTarget=v;try{n(e)}catch(y){ti(y)}e.currentTarget=null,n=o}}}}function U(l,t){var a=t[_0];a===void 0&&(a=t[_0]=new Set);var u=l+"__bubble";a.
has(u)||(H1(t,l,2,!1),a.add(u))}function Dc(l,t,a){var u=0;t&&(u|=4),H1(a,l,u,t)}var _n="_reactListening"+Math.random().toString(36).slice(2);function Yo(l){if(!l[_n]){
l[_n]=!0,Nm.forEach(function(a){a!=="selectionchange"&&(xh.has(a)||Dc(a,!1,l),Dc(a,!0,l))});var t=l.nodeType===9?l:l.ownerDocument;t===null||t[_n]||(t[_n]=!0,Dc(
"selectionchange",!1,t))}}function H1(l,t,a,u){switch(us(t)){case 2:var e=Sy;break;case 8:e=zy;break;default:e=Lo}a=e.bind(null,t,a,l),e=void 0,!kc||t!=="touchstart"&&t!=="touchmove"&&t!=="wheel"||(e=!0),u?e!==void 0?l.addEventListener(t,a,{capture:!0,passive:e}):l.addEventListener(t,a,!0):e!==void 0?l.addEventListener(
t,a,{passive:e}):l.addEventListener(t,a,!1)}function Mc(l,t,a,u,e){var n=u;if((t&1)===0&&(t&2)===0&&u!==null)l:for(;;){if(u===null)return;var i=u.tag;if(i===3||
i===4){var c=u.stateNode.containerInfo;if(c===e)break;if(i===4)for(i=u.return;i!==null;){var o=i.tag;if((o===3||o===4)&&i.stateNode.containerInfo===e)return;i=i.
return}for(;c!==null;){if(i=Ha(c),i===null)return;if(o=i.tag,o===5||o===6||o===26||o===27){u=n=i;continue l}c=c.parentNode}}u=u.return}Cm(function(){var v=n,y=If(
a),b=[];l:{var m=wm.get(l);if(m!==void 0){var h=xi,z=l;switch(l){case"keypress":if(Rn(a)===0)break l;case"keydown":case"keyup":h=sg;break;case"focusin":z="focus",
h=vc;break;case"focusout":z="blur",h=vc;break;case"beforeblur":case"afterblur":h=vc;break;case"click":if(a.button===2)break l;case"auxclick":case"dblclick":case"mousedown":case"mousemove":case"mouseup":case"mouseout":case"mouseover":case"contextmenu":h=q0;break;case"drag":case"dragend":case"dragenter":case"dragexit":case"dragleave":case"dragover":case"dragstart":case"drop":h=tg;break;case"touchcancel":case"touchend":case"touchmove":case"touchstart":h=bg;break;case jm:case Lm:case Km:
h=eg;break;case Jm:h=zg;break;case"scroll":case"scrollend":h=Ps;break;case"wheel":h=pg;break;case"copy":case"cut":case"paste":h=ig;break;case"gotpointercapture":case"lostpointercapture":case"pointercancel":case"pointerdown":case"pointermove":case"pointerout":case"pointerover":case"pointerup":h=G0;break;case"submit":h=yg;break;case"toggle":case"beforetoggle":h=Ng}var p=(t&4)!==0,O=!p&&(l==="scroll"||l==="scrollend"),s=p?m!==null?m+"Capture":null:m;p=[];for(var d=v,f;d!==null;){var g=d;if(f=
g.stateNode,g=g.tag,g!==5&&g!==26&&g!==27||f===null||s===null||(g=Me(d,s),g!=null&&p.push(Qe(d,g,f))),O)break;d=d.return}0<p.length&&(m=new h(m,z,null,a,y),b.push(
{event:m,listeners:p}))}}if((t&7)===0){l:{if(h=l==="mouseover"||l==="pointerover",m=l==="mouseout"||l==="pointerout",h&&a!==wc&&(z=a.relatedTarget||a.fromElement)&&
(Ha(z)||z[Ku]))break l;(m||h)&&(z=y.window===y?y:(h=y.ownerDocument)?h.defaultView||h.parentWindow:window,m?(h=a.relatedTarget||a.toElement,m=v,h=h?Ha(h):null,h!==
null&&(O=Ke(h),p=h.tag,h!==O||p!==5&&p!==27&&p!==6)&&(h=null)):(m=null,h=v),m!==h&&(p=q0,g="onMouseLeave",s="onMouseEnter",d="mouse",(l==="pointerout"||l==="pointerover")&&(p=G0,g="onPointerLeave",s="onPointerEnter",d="pointer"),O=m==null?z:se(m),f=h==null?z:se(h),z=new p(g,d+"leave",m,a,y),z.target=O,z.relatedTarget=f,
g=null,Ha(y)===v&&(p=new p(s,d+"enter",h,a,y),p.target=f,p.relatedTarget=O,g=p),O=g,p=m&&h?Bc(m,h,_h):null,m!==null&&Bd(b,z,m,p,!1),h!==null&&O!==null&&Bd(b,O,h,
p,!0)))}l:{if(m=v?se(v):window,h=m.nodeName&&m.nodeName.toLowerCase(),h==="select"||h==="input"&&m.type==="file")var T=Z0;else if(V0(m))if(Gm)T=Rg;else{T=Cg;var N=Ug}else
h=m.nodeName,!h||h.toLowerCase()!=="input"||m.type!=="checkbox"&&m.type!=="radio"?v&&$f(v.elementType)&&(T=Z0):T=Hg;if(T&&(T=T(l,v))){Ym(b,T,a,y);break l}N&&N(l,
m,v)}switch(N=v?se(v):window,l){case"focusin":(V0(N)||N.contentEditable==="true")&&(hu=N,Wc=v,be=null);break;case"focusout":be=Wc=hu=null;break;case"mousedown":
$c=!0;break;case"contextmenu":case"mouseup":case"dragend":$c=!1,J0(b,a,y);break;case"selectionchange":if(qg)break;case"keydown":case"keyup":J0(b,a,y)}var E;if(to)
l:{switch(l){case"compositionstart":var A="onCompositionStart";break l;case"compositionend":A="onCompositionEnd";break l;case"compositionupdate":A="onCompositionUpdate";break l}A=void 0}else gu?Bm(l,a)&&(A="onCompositionEnd"):l==="keydown"&&a.keyCode===229&&(A="onCompositionStart");A&&(Rm&&a.locale!=="ko"&&(gu||A!=="onCompositionStart"?A==="onCompositionEnd"&&gu&&(E=Hm()):(ea=y,Pf="value"in ea?ea.value:ea.textContent,gu=!0)),N=pi(v,A),0<N.length&&(A=new Y0(A,l,null,a,y),b.push(
{event:A,listeners:N}),E?A.data=E:(E=qm(a),E!==null&&(A.data=E)))),(E=Ag?xg(l,a):_g(l,a))&&(A=pi(v,"onBeforeInput"),0<A.length&&(N=new Y0("onBeforeInput","beforeinput",null,a,y),b.push({event:N,listeners:A}),N.data=E)),Ah(b,l,v,a,y)}C1(b,t)})}function Qe(l,t,a){return{instance:l,listener:t,currentTarget:a}}function pi(l,t){
for(var a=t+"Capture",u=[];l!==null;){var e=l,n=e.stateNode;if(e=e.tag,e!==5&&e!==26&&e!==27||n===null||(e=Me(l,a),e!=null&&u.unshift(Qe(l,e,n)),e=Me(l,t),e!=null&&
u.push(Qe(l,e,n))),l.tag===3)return u;l=l.return}return[]}function _h(l){if(l===null)return null;do l=l.return;while(l&&l.tag!==5&&l.tag!==27);return l||null}function Bd(l,t,a,u,e){
for(var n=t._reactName,i=[];a!==null&&a!==u;){var c=a,o=c.alternate,v=c.stateNode;if(c=c.tag,o!==null&&o===u)break;c!==5&&c!==26&&c!==27||v===null||(o=v,e?(v=Me(
a,n),v!=null&&i.unshift(Qe(a,v,o))):e||(v=Me(a,n),v!=null&&i.push(Qe(a,v,o)))),a=a.return}i.length!==0&&l.push({event:t,listeners:i})}var Dh=/\r\n?/g,Mh=/\u0000|\uFFFD/g;
function qd(l){return(typeof l=="string"?l:""+l).replace(Dh,`
`).replace(Mh,"")}function R1(l,t){return t=qd(t),qd(l)===t}function X(l,t,a,u,e,n){switch(a){case"children":if(typeof u=="string")t==="body"||t==="textarea"&&u===
""||Ru(l,u);else if(typeof u=="number"||typeof u=="bigint")t!=="body"&&Ru(l,""+u);else return;break;case"className":gn(l,"class",u);break;case"tabIndex":gn(l,"tabindex",u);break;case"dir":case"role":case"viewBox":case"width":case"height":gn(l,a,u);break;case"style":Um(l,u,n);return;case"data":if(t!=="object"){gn(l,"data",u);break}case"src":case"href":if(u===""&&(t!=="a"||a!=="href")){l.removeAttribute(a);break}if(u==null||typeof u=="function"||typeof u=="symbol"||typeof u=="boolean"){l.removeAttribute(a);break}u=Cn(u),l.setAttribute(a,u);break;case"action":case"formAction":if(typeof u=="function"){l.setAttribute(a,"javascript:throw new Error('A React form was unexpectedly submitted. If you called form.submit() manually, consider using form.requestSubmit() instead. If you\\'re trying to use event.stopPropagation() in a submit event handler, consider also calling event.preventDefault().')");break}else typeof n=="function"&&(a==="formAction"?(t!=="input"&&X(l,t,"name",e.name,e,null),X(l,t,"formEncType",e.formEncType,e,null),X(l,t,"formMethod",e.formMethod,e,null),X(l,t,"formTarget",e.formTarget,e,null)):(X(
l,t,"encType",e.encType,e,null),X(l,t,"method",e.method,e,null),X(l,t,"target",e.target,e,null)));if(u==null||typeof u=="symbol"||typeof u=="boolean"){l.removeAttribute(
a);break}u=Cn(u),l.setAttribute(a,u);break;case"onClick":u!=null&&(l.onclick=Et);return;case"onScroll":u!=null&&U("scroll",l);return;case"onScrollEnd":u!=null&&
U("scrollend",l);return;case"dangerouslySetInnerHTML":if(u!=null){if(typeof u!="object"||!("__html"in u))throw Error(S(61));if(a=u.__html,a!=null){if(e.children!=
null)throw Error(S(60));n?.__html!==a&&(l.innerHTML=a)}}break;case"multiple":l.multiple=u&&typeof u!="function"&&typeof u!="symbol";break;case"muted":l.muted=u&&
typeof u!="function"&&typeof u!="symbol";break;case"suppressContentEditableWarning":case"suppressHydrationWarning":case"defaultValue":case"defaultChecked":case"innerHTML":case"ref":break;case"autoFocus":break;case"xlinkHref":if(u==null||typeof u=="function"||typeof u=="boolean"||typeof u=="symbol"){l.removeAttribute("xlink:href");break}a=Cn(u),l.setAttributeNS("http://www.w3.org/1999/xlink","xlink:href",a);break;case"contentEditable":case"spellCheck":case"draggable":case"value":case"autoReverse":case"externalResourcesRequired":case"focusable":case"preserveAlpha":u!=null&&typeof u!="function"&&typeof u!="symbol"?l.setAttribute(a,u):l.
removeAttribute(a);break;case"inert":case"allowFullScreen":case"async":case"autoPlay":case"controls":case"credentialless":case"default":case"defer":case"disabled":case"disablePictureInPicture":case"disableRemotePlayback":case"formNoValidate":case"hidden":case"loop":case"noModule":case"noValidate":case"open":case"playsInline":case"readOnly":case"required":case"reversed":case"scoped":case"seamless":case"itemScope":u&&typeof u!="function"&&typeof u!="symbol"?l.setAttribute(a,""):
l.removeAttribute(a);break;case"capture":case"download":u===!0?l.setAttribute(a,""):u!==!1&&u!=null&&typeof u!="function"&&typeof u!="symbol"?l.setAttribute(a,u):
l.removeAttribute(a);break;case"cols":case"rows":case"size":case"span":u!=null&&typeof u!="function"&&typeof u!="symbol"&&!isNaN(u)&&1<=u?l.setAttribute(a,u):l.
removeAttribute(a);break;case"rowSpan":case"start":u==null||typeof u=="function"||typeof u=="symbol"||isNaN(u)?l.removeAttribute(a):l.setAttribute(a,u);break;case"popover":U("beforetoggle",l),U("toggle",l),Un(l,"popover",u);break;case"xlinkActuate":Ht(l,"http://www.w3.org/1999/xlink","xlink:actuate",u);break;case"xlinkArcrole":Ht(l,"http://www.w3.org/1999/xlink","xlink:arcrole",u);break;case"xlinkRole":Ht(l,"http://www.w3.org/1999/xlink","xlink:role",u);break;case"xlinkShow":Ht(
l,"http://www.w3.org/1999/xlink","xlink:show",u);break;case"xlinkTitle":Ht(l,"http://www.w3.org/1999/xlink","xlink:title",u);break;case"xlinkType":Ht(l,"http://www.w3.org/1999/xlink","xlink:type",u);break;case"xmlBase":Ht(l,"http://www.w3.org/XML/1998/namespace","xml:base",u);break;case"xmlLang":Ht(l,"http://www.w3.org/XML/1998/namespace","xml:lang",u);break;case"xmlSpace":Ht(l,"http://www.w3.org/XML/1998/namespace","xml:space",u);break;case"is":Un(l,"is",u);break;case"innerText":case"textContent":return;default:if(!(2<a.length)||a[0]!=="o"&&a[0]!=="O"||a[1]!=="n"&&a[1]!=="N")a=$s.get(a)||a,Un(l,a,u);else return}R=!0}function Bf(l,t,a,u,e,n){
switch(a){case"style":Um(l,u,n);return;case"dangerouslySetInnerHTML":if(u!=null){if(typeof u!="object"||!("__html"in u))throw Error(S(61));if(a=u.__html,a!=null){
if(e.children!=null)throw Error(S(60));n?.__html!==a&&(l.innerHTML=a)}}break;case"children":if(typeof u=="string")Ru(l,u);else if(typeof u=="number"||typeof u==
"bigint")Ru(l,""+u);else return;break;case"onScroll":u!=null&&U("scroll",l);return;case"onScrollEnd":u!=null&&U("scrollend",l);return;case"onClick":u!=null&&(l.
onclick=Et);return;case"suppressContentEditableWarning":case"suppressHydrationWarning":case"innerHTML":case"ref":return;case"innerText":case"textContent":return;default:
if(!Om.hasOwnProperty(a))l:{if(a[0]==="o"&&a[1]==="n"&&(e=a.endsWith("Capture"),n=a.slice(2,e?a.length-7:void 0),t=l[ql]||null,t=t!=null?t[a]:null,typeof t=="function"&&l.removeEventListener(n,t,e),typeof u=="function")){typeof t!="function"&&t!==null&&(a in l?l[a]=null:l.hasAttribute(a)&&l.removeAttribute(a)),l.addEventListener(
n,u,e);break l}R=!0,a in l?l[a]=u:u===!0?l.setAttribute(a,""):Un(l,a,u)}return}R=!0}function rl(l,t,a){switch(t){case"div":case"span":case"svg":case"path":case"a":case"g":case"p":case"li":break;case"img":U("error",l),U("load",l);var u=!1,e=!1,n;for(n in a)if(a.hasOwnProperty(n)){var i=a[n];if(i!=null)switch(n){case"src":
u=!0;break;case"srcSet":e=!0;break;case"children":case"dangerouslySetInnerHTML":throw Error(S(137,t));default:X(l,t,n,i,a,null)}}e&&X(l,t,"srcSet",a.srcSet,a,null),
u&&X(l,t,"src",a.src,a,null);return;case"input":U("invalid",l);var c=n=i=e=null,o=null,v=null;for(u in a)if(a.hasOwnProperty(u)){var y=a[u];if(y!=null)switch(u){case"name":e=y;break;case"type":i=y;break;case"checked":o=y;break;case"defaultChecked":v=y;break;case"value":n=y;break;case"defaultValue":c=y;break;case"children":case"dangerouslySetInnerHTML":if(y!=null)throw Error(S(137,t));break;default:X(l,t,u,y,a,null)}}_m(l,n,c,o,v,i,e,!1);return;case"select":U("invalid",l),u=i=n=null;for(e in a)
if(a.hasOwnProperty(e)&&(c=a[e],c!=null))switch(e){case"value":n=c;break;case"defaultValue":i=c;break;case"multiple":u=c;default:X(l,t,e,c,a,null)}t=n,a=i,l.multiple=
!!u,t!=null?Eu(l,!!u,t,!1):a!=null&&Eu(l,!!u,a,!0);return;case"textarea":U("invalid",l),n=e=u=null;for(i in a)if(a.hasOwnProperty(i)&&(c=a[i],c!=null))switch(i){case"value":u=c;break;case"defaultValue":e=c;break;case"children":n=c;break;case"dangerouslySetInnerHTML":if(c!=null)throw Error(S(91));break;default:X(l,t,i,c,a,null)}
Mm(l,u,e,n);return;case"option":for(o in a)a.hasOwnProperty(o)&&(u=a[o],u!=null)&&(o==="selected"?l.selected=u&&typeof u!="function"&&typeof u!="symbol":X(l,t,o,
u,a,null));return;case"dialog":U("beforetoggle",l),U("toggle",l),U("cancel",l),U("close",l);break;case"iframe":case"object":U("load",l);break;case"video":case"audio":for(u=0;u<Ge.length;u++)U(Ge[u],l);break;case"image":U("error",l),U("load",l);break;case"details":U("toggle",l);break;case"embed":case"source":case"link":
U("error",l),U("load",l);case"area":case"base":case"br":case"col":case"hr":case"keygen":case"meta":case"param":case"track":case"wbr":case"menuitem":for(v in a)if(a.
hasOwnProperty(v)&&(u=a[v],u!=null))switch(v){case"children":case"dangerouslySetInnerHTML":throw Error(S(137,t));default:X(l,t,v,u,a,null)}return;default:if($f(
t)){for(y in a)a.hasOwnProperty(y)&&(u=a[y],u!==void 0&&Bf(l,t,y,u,a,void 0));return}}for(c in a)a.hasOwnProperty(c)&&(u=a[c],u!=null&&X(l,t,c,u,a,null))}var Uh={};
function Ch(l,t,a,u){switch(t){case"div":case"span":case"svg":case"path":case"a":case"g":case"p":case"li":break;case"input":var e=null,n=null,i=null,c=null,o=null,
v=null,y=null;for(h in a){var b=a[h];if(a.hasOwnProperty(h)&&b!=null)switch(h){case"checked":break;case"value":break;case"defaultValue":o=b;default:u.hasOwnProperty(
h)||X(l,t,h,null,u,b)}}for(var m in u){var h=u[m];if(b=a[m],u.hasOwnProperty(m)&&(h!=null||b!=null))switch(m){case"type":h!==b&&(R=!0),n=h;break;case"name":h!==
b&&(R=!0),e=h;break;case"checked":h!==b&&(R=!0),v=h;break;case"defaultChecked":h!==b&&(R=!0),y=h;break;case"value":h!==b&&(R=!0),i=h;break;case"defaultValue":h!==
b&&(R=!0),c=h;break;case"children":case"dangerouslySetInnerHTML":if(h!=null)throw Error(S(137,t));break;default:h!==b&&X(l,t,m,h,u,b)}}Jc(l,i,c,o,v,y,n,e);return;case"select":h=i=c=m=null;for(n in a)if(o=a[n],a.hasOwnProperty(n)&&o!=null)switch(n){case"value":break;case"multiple":h=o;default:u.hasOwnProperty(n)||X(l,t,n,null,
u,o)}for(e in u)if(n=u[e],o=a[e],u.hasOwnProperty(e)&&(n!=null||o!=null))switch(e){case"value":n!==o&&(R=!0),m=n;break;case"defaultValue":n!==o&&(R=!0),c=n;break;case"multiple":n!==o&&(R=!0),i=n;default:n!==o&&X(l,t,e,n,u,o)}t=c,a=i,u=h,m!=null?Eu(l,!!a,m,!1):!!u!=!!a&&(t!=null?Eu(l,!!a,t,!0):Eu(l,!!a,a?[]:"",!1));return;case"textarea":h=m=null;for(c in a)if(e=a[c],a.hasOwnProperty(c)&&e!=null&&!u.hasOwnProperty(c))switch(c){case"value":break;case"children":break;default:X(l,t,c,null,
u,e)}for(i in u)if(e=u[i],n=a[i],u.hasOwnProperty(i)&&(e!=null||n!=null))switch(i){case"value":e!==n&&(R=!0),m=e;break;case"defaultValue":e!==n&&(R=!0),h=e;break;case"children":break;case"dangerouslySetInnerHTML":if(e!=null)throw Error(S(91));break;default:e!==n&&X(l,t,i,e,u,n)}Dm(l,m,h);return;case"option":for(var z in a)m=a[z],
a.hasOwnProperty(z)&&m!=null&&!u.hasOwnProperty(z)&&(z==="selected"?l.selected=!1:X(l,t,z,null,u,m));for(o in u)m=u[o],h=a[o],u.hasOwnProperty(o)&&m!==h&&(m!=null||
h!=null)&&(o==="selected"?(m!==h&&(R=!0),l.selected=m&&typeof m!="function"&&typeof m!="symbol"):X(l,t,o,m,u,h));return;case"img":case"link":case"area":case"base":case"br":case"col":case"embed":case"hr":case"keygen":case"meta":case"param":case"source":case"track":case"wbr":case"menuitem":for(var p in a)m=a[p],a.hasOwnProperty(
p)&&m!=null&&!u.hasOwnProperty(p)&&X(l,t,p,null,u,m);for(v in u)if(m=u[v],h=a[v],u.hasOwnProperty(v)&&m!==h&&(m!=null||h!=null))switch(v){case"children":case"dangerouslySetInnerHTML":if(m!=null)throw Error(S(137,t));break;default:X(l,t,v,m,u,h)}return;default:if($f(t)){for(var O in a)m=a[O],a.hasOwnProperty(O)&&m!==void 0&&
!u.hasOwnProperty(O)&&Bf(l,t,O,void 0,u,m);for(y in u)m=u[y],h=a[y],!u.hasOwnProperty(y)||m===h||m===void 0&&h===void 0||Bf(l,t,y,m,u,h);return}}for(var s in a)
m=a[s],a.hasOwnProperty(s)&&m!=null&&!u.hasOwnProperty(s)&&X(l,t,s,null,u,m);for(b in u)m=u[b],h=a[b],!u.hasOwnProperty(b)||m===h||m==null&&h==null||X(l,t,b,m,u,
h)}function Yd(l){switch(l){case"css":case"script":case"font":case"img":case"image":case"input":case"link":return!0;default:return!1}}function Hh(){if(typeof performance.
getEntriesByType=="function"){for(var l=0,t=0,a=performance.getEntriesByType("resource"),u=0;u<a.length;u++){var e=a[u],n=e.transferSize,i=e.initiatorType,c=e.duration;
if(n&&c&&Yd(i)){for(i=0,c=e.responseEnd,u+=1;u<a.length;u++){var o=a[u],v=o.startTime;if(v>c)break;var y=o.transferSize,b=o.initiatorType;y&&Yd(b)&&(o=o.responseEnd,
i+=y*(o<c?1:(c-v)/(o-v)))}if(--u,t+=8*(n+i)/(e.duration/1e3),l++,10<l)break}}if(0<l)return t/l/1e6}return navigator.connection&&(l=navigator.connection.downlink,
typeof l=="number")?l:5}var qf=null,Yf=null;function Xe(l){return l.nodeType===9?l:l.ownerDocument}function Gd(l){switch(l){case"http://www.w3.org/2000/svg":return 1;case"http://www.w3.org/1998/Math/MathML":return 2;default:return 0}}function B1(l,t){if(l===0)switch(t){case"svg":return 1;case"math":return 2;default:return 0}return l===
1&&t==="foreignObject"?0:l}function q1(l,t,a,u){return a=Xe(a).createElement(l),a[sl]=u,a[ql]=t,rl(a,l,t),dl(a),a}function Gf(l,t){return l==="textarea"||l==="noscript"||typeof t.children=="string"||typeof t.children=="number"||typeof t.children=="bigint"||typeof t.dangerouslySetInnerHTML=="object"&&t.dangerouslySetInnerHTML!==
null&&t.dangerouslySetInnerHTML.__html!=null}var Uc=null;function Rh(){var l=window.event;return l&&l.type==="popstate"?l===Uc?!1:(Uc=l,!0):(Uc=null,!1)}var Go=typeof setTimeout==
"function"?setTimeout:void 0,Bh=typeof clearTimeout=="function"?clearTimeout:void 0,Qd=typeof Promise=="function"?Promise:void 0,Xd=typeof requestAnimationFrame==
"function"?requestAnimationFrame:Go,qh=typeof queueMicrotask=="function"?queueMicrotask:typeof Qd<"u"?function(l){return Qd.resolve(null).then(l).catch(Yh)}:Go;
function Yh(l){setTimeout(function(){throw l})}function Oa(l){return l==="head"}function Vd(l,t){var a=t,u=0;do{var e=a.nextSibling;if(l.removeChild(a),e&&e.nodeType===
8)if(a=e.data,a==="/$"||a==="/&"){if(u===0){l.removeChild(e),Lu(t);return}u--}else if(a==="$"||a==="$?"||a==="$~"||a==="$!"||a==="&")u++;else if(a==="html")Hc(l.
ownerDocument.documentElement);else if(a==="head"){a=l.ownerDocument.head,Hc(a);for(var n=a.firstChild;n;){var i=n.nextSibling,c=n.nodeName;n[Fe]||c==="SCRIPT"||
c==="STYLE"||c==="LINK"&&n.rel.toLowerCase()==="stylesheet"||a.removeChild(n),n=i}}else a==="body"&&Hc(l.ownerDocument.body);a=e}while(a);Lu(t)}function Zd(l,t){
var a=l;l=0;do{var u=a.nextSibling;if(a.nodeType===1?t?(a._stashedDisplay=a.style.display,a.style.display="none"):(a.style.display=a._stashedDisplay||"",a.getAttribute(
"style")===""&&a.removeAttribute("style")):a.nodeType===3&&(t?(a._stashedText=a.nodeValue,a.nodeValue=""):a.nodeValue=a._stashedText||""),u&&u.nodeType===8)if(a=
u.data,a==="/$"){if(l===0)break;l--}else a!=="$"&&a!=="$?"&&a!=="$~"&&a!=="$!"||l++;a=u}while(a)}function Y1(l,t,a){if(t=CSS.escape(t)!==t?"r-"+btoa(t).replace(
/=/g,""):t,l.style.viewTransitionName=t,a!=null&&(l.style.viewTransitionClass=a),a=getComputedStyle(l),a.display==="inline"){if(t=l.getClientRects(),t.length===
1)var u=1;else for(var e=u=0;e<t.length;e++){var n=t[e];0<n.width&&0<n.height&&u++}u===1&&(l=l.style,l.display=t.length===1?"inline-block":"block",l.marginTop="-"+a.paddingTop,l.marginBottom="-"+a.paddingBottom)}}function G1(l,t){l=l.style,t=t.style;var a=t!=null?t.hasOwnProperty("viewTransitionName")?t.viewTransitionName:
t.hasOwnProperty("view-transition-name")?t["view-transition-name"]:null:null;l.viewTransitionName=a==null||typeof a=="boolean"?"":(""+a).trim(),a=t!=null?t.hasOwnProperty(
"viewTransitionClass")?t.viewTransitionClass:t.hasOwnProperty("view-transition-class")?t["view-transition-class"]:null:null,l.viewTransitionClass=a==null||typeof a==
"boolean"?"":(""+a).trim(),l.display==="inline-block"&&(t==null?l.display=l.margin="":(a=t.display,l.display=a==null||typeof a=="boolean"?"":a,a=t.margin,a!=null?
l.margin=a:(a=t.hasOwnProperty("marginTop")?t.marginTop:t["margin-top"],l.marginTop=a==null||typeof a=="boolean"?"":a,t=t.hasOwnProperty("marginBottom")?t.marginBottom:
t["margin-bottom"],l.marginBottom=t==null||typeof t=="boolean"?"":t)))}function Q1(l,t,a){return a=a.ownerDocument.defaultView,{rect:l,abs:t.position==="absolute"||t.position==="fixed",clip:t.clipPath!=="none"||t.overflow!=="visible"||t.filter!=="none"||t.mask!=="none"||t.mask!=="none"||t.borderRadius!=="0px",view:0<=l.
bottom&&0<=l.right&&l.top<=a.innerHeight&&l.left<=a.innerWidth}}function Qf(l){var t=l.getBoundingClientRect(),a=getComputedStyle(l);return Q1(t,a,l)}function Gh(l){
var t=l.getBoundingClientRect();t=new DOMRect(t.x+2e4,t.y+2e4,t.width,t.height);var a=getComputedStyle(l);return Q1(t,a,l)}function Qh(l){return l.documentElement.
clientHeight}function Xh(l){this.addEventListener("load",l),this.addEventListener("error",l)}function Vh(l,t,a,u,e,n,i,c,o){var v=t.nodeType===9?t:t.ownerDocument;
try{var y=v.startViewTransition({update:function(){var m=v.defaultView,h=m.navigation&&m.navigation.transition,z=v.fonts.status;u();var p=[];if(z==="loaded"&&(Qh(
v),v.fonts.status==="loading"&&p.push(v.fonts.ready)),z=p.length,l!==null)for(var O=l.suspenseyImages,s=0,d=0;d<O.length;d++){var f=O[d];if(!f.complete){var g=f.
getBoundingClientRect();if(0<g.bottom&&0<g.right&&g.top<m.innerHeight&&g.left<m.innerWidth){if(s+=$1(f),s>wn){p.length=z;break}f=new Promise(Xh.bind(f)),p.push(
f)}}}if(0<p.length)return m=Promise.race([Promise.all(p),new Promise(function(T){return setTimeout(T,500)})]).then(e,e),(h?Promise.allSettled([h.finished,m]):m).
then(n,n);if(e(),h)return h.finished.then(n,n);n()},types:a});v.__reactViewTransition=y;var b=[];return y.ready.then(function(){for(var m=v.documentElement.getAnimations(
{subtree:!0}),h=0;h<m.length;h++){var z=m[h],p=z.effect,O=p.pseudoElement;if(O!=null&&O.startsWith("::view-transition")){b.push(z),z=p.getKeyframes();for(var s=O=
void 0,d=!0,f=0;f<z.length;f++){var g=z[f],T=g.width;if(O===void 0)O=T;else if(O!==T){d=!1;break}if(T=g.height,s===void 0)s=T;else if(s!==T){d=!1;break}delete g.
width,delete g.height,g.transform==="none"&&delete g.transform}d&&O!==void 0&&s!==void 0&&(p.setKeyframes(z),d=getComputedStyle(p.target,p.pseudoElement),d.width!==
O||d.height!==s)&&(d=z[0],d.width=O,d.height=s,d=z[z.length-1],d.width=O,d.height=s,p.setKeyframes(z))}}i()},function(m){v.__reactViewTransition===y&&(v.__reactViewTransition=
null);try{typeof m=="object"&&m!==null&&m.name==="InvalidStateError"&&(m.message==="View transition was skipped because document visibility state is hidden."||m.
message==="Skipping view transition because document visibility state has become hidden."||m.message==="Skipping view transition because viewport size changed."||
m.message==="Transition was aborted because of invalid state")&&(m=null),m!==null&&o(m)}finally{u(),e(),i()}}),y.finished.finally(function(){for(var m=0;m<b.length;m++)
b[m].cancel();v.__reactViewTransition===y&&(v.__reactViewTransition=null),c()}),y}catch{return u(),e(),i(),null}}function Ra(l,t){this._scope=document.documentElement,
this._selector="::view-transition-"+l+"("+t+")"}Ra.prototype.animate=function(l,t){return t=typeof t=="number"?{duration:t}:L({},t),t.pseudoElement=this._selector,
this._scope.animate(l,t)};Ra.prototype.getAnimations=function(){for(var l=this._scope,t=this._selector,a=l.getAnimations({subtree:!0}),u=[],e=0;e<a.length;e++){
var n=a[e].effect;n!==null&&n.target===l&&n.pseudoElement===t&&u.push(a[e])}return u};Ra.prototype.getComputedStyle=function(){return getComputedStyle(this._scope,
this._selector)};function X1(l){return{name:l,group:new Ra("group",l),imagePair:new Ra("image-pair",l),old:new Ra("old",l),new:new Ra("new",l)}}function wl(l){this.
_fragmentFiber=l,this._observers=this._eventListeners=null}wl.prototype.addEventListener=function(l,t,a){var u=null,e=null;if(!(a!=null&&typeof a!="boolean"&&(u=
a.signal||null,u!==null&&u.aborted))){this._eventListeners===null&&(this._eventListeners=[]);var n=this._eventListeners;if(V1(n,l,t,a)===-1){var i=this,c=t;a!=null&&
typeof a!="boolean"&&a.once===!0&&(c=function(o){i.removeEventListener(l,t,a),typeof t=="function"?t.call(this,o):t.handleEvent(o)}),u!==null&&(e=i.removeEventListener.
bind(i,l,t,a),u.addEventListener("abort",e,{once:!0}),e=u.removeEventListener.bind(u,"abort",e)),u=Xu(a),n.push({type:l,listener:t,optionsOrUseCapture:a,attachedListener:c,
cleanup:e}),Bl(this._fragmentFiber.child,!1,Zh,l,c,u)}this._eventListeners=n}};function Zh(l,t,a,u){return il(l).addEventListener(t,a,u),!1}wl.prototype.removeEventListener=
function(l,t,a){var u=this._eventListeners;if(u!==null&&(t=V1(u,l,t,a),t!==-1)){var e=u[t];a=e.attachedListener;var n=e.cleanup;e=Xu(e.optionsOrUseCapture),Bl(this.
_fragmentFiber.child,!1,jh,l,a,e),u.splice(t,1),n!==null&&n()}};function jh(l,t,a,u){return il(l).removeEventListener(t,a,u),!1}function Xu(l){return l!=null&&typeof l!=
"boolean"&&(l.once===!0||l.signal instanceof AbortSignal)?{capture:l.capture,passive:l.passive}:l}function jd(l){return l==null?"c=0":typeof l=="boolean"?"c="+(l?
"1":"0"):"c="+(l.capture?"1":"0")}function V1(l,t,a,u){if(l.length===0)return-1;u=jd(u);for(var e=0;e<l.length;e++){var n=l[e];if(n.type===t&&n.listener===a&&jd(
n.optionsOrUseCapture)===u)return e}return-1}wl.prototype.dispatchEvent=function(l){var t=ka(this._fragmentFiber);if(t===null)return!0;t=il(t);var a=this._eventListeners;
if(a!==null&&0<a.length||!l.bubbles){var u=t.nodeType===9?t.createComment(""):document.createTextNode("");if(a)for(var e=0;e<a.length;e++){var n=a[e];u.addEventListener(
n.type,n.attachedListener,Xu(n.optionsOrUseCapture))}if(t.appendChild(u),l=u.dispatchEvent(l),a)for(e=0;e<a.length;e++)n=a[e],u.removeEventListener(n.type,n.attachedListener,
Xu(n.optionsOrUseCapture));return t.removeChild(u),l}return t.dispatchEvent(l)};wl.prototype.focus=function(l){Bl(this._fragmentFiber.child,!0,Z1,l,void 0,void 0)};
function Z1(l,t){return l.tag===6?!1:(l=il(l),ty(l,t))}wl.prototype.focusLast=function(l){var t=[];Bl(this._fragmentFiber.child,!0,Qo,t,void 0,void 0);for(var a=t.
length-1;0<=a&&!Z1(t[a],l);a--);};function Qo(l,t){return t.push(l),!1}wl.prototype.blur=function(){var l=ka(this._fragmentFiber);l!==null&&(l=il(l),l=Xe(l).activeElement,
l!==null&&Bl(this._fragmentFiber.child,!1,Lh,l,void 0,void 0))};function Lh(l,t){return l.tag===6?!1:(l=il(l),l===t||l.contains(t)?(t.blur(),!0):!1)}wl.prototype.
observeUsing=function(l){this._observers===null&&(this._observers=new Set),this._observers.add(l),Bl(this._fragmentFiber.child,!1,Kh,l,void 0,void 0)};function Kh(l,t){
return l.tag===6||(l=il(l),t.observe(l)),!1}wl.prototype.unobserveUsing=function(l){var t=this._observers;if(t!==null&&t.has(l)){t.delete(l),Bl(this._fragmentFiber.
child,!1,Jh,l,void 0,void 0);for(var a=t=0;a<dt.length;a++){var u=dt[a];u.fragmentInstance===this&&u.observer===l?l.unobserve(u.instance):dt[t++]=u}dt.length=t}};
function Jh(l,t){return l.tag===6||(l=il(l),t.unobserve(l)),!1}var dt=[],Cc=!1;function wh(l,t,a){dt.push({fragmentInstance:l,observer:t,instance:a}),Cc||(Cc=!0,
ay(function(){Cc=!1;var u=dt;dt=[];for(var e=0;e<u.length;e++){var n=u[e];n.observer.unobserve(n.instance)}}))}wl.prototype.getClientRects=function(){var l=[];return Bl(
this._fragmentFiber.child,!1,kh,l,void 0,void 0),l};function kh(l,t){if(l.tag===6){l=l.stateNode;var a=l.ownerDocument.createRange();a.selectNodeContents(l),t.push.
apply(t,a.getClientRects())}else l=il(l),t.push.apply(t,l.getClientRects());return!1}wl.prototype.getRootNode=function(l){var t=ka(this._fragmentFiber);return t===
null?this:il(t).getRootNode(l)};wl.prototype.compareDocumentPosition=function(l){var t=ka(this._fragmentFiber);if(t===null)return Node.DOCUMENT_POSITION_DISCONNECTED;
var a=[];Bl(this._fragmentFiber.child,!1,Qo,a,void 0,void 0);var u=il(t);if(a.length===0){if(a=u,p0(this._fragmentFiber)){l:{for(t=this._fragmentFiber.return;t!==
null;){if(t.tag===4){t=t.stateNode.containerInfo;break l}if(t.tag===3||t.tag===5||t.tag===27)break;t=t.return}t=null}t!=null&&(a=t)}t=this._fragmentFiber;var e=u=
a.compareDocumentPosition(l);return a===l?e=Node.DOCUMENT_POSITION_CONTAINS:u&Node.DOCUMENT_POSITION_CONTAINED_BY&&(a=dm(t)[1],a===null?e=Node.DOCUMENT_POSITION_PRECEDING:
(l=il(a).compareDocumentPosition(l),e=l===0||l&Node.DOCUMENT_POSITION_FOLLOWING?Node.DOCUMENT_POSITION_FOLLOWING:Node.DOCUMENT_POSITION_PRECEDING)),e|=Node.DOCUMENT_POSITION_IMPLEMENTATION_SPECIFIC}
t=il(a[0]),e=il(a[a.length-1]);var n=p0(this._fragmentFiber)?t.parentElement:u;if(n==null)return Node.DOCUMENT_POSITION_DISCONNECTED;u=n.compareDocumentPosition(
t)&Node.DOCUMENT_POSITION_CONTAINED_BY,n=n.compareDocumentPosition(e)&Node.DOCUMENT_POSITION_CONTAINED_BY;var i=t.compareDocumentPosition(l),c=e.compareDocumentPosition(
l),o=i&Node.DOCUMENT_POSITION_CONTAINED_BY||c&Node.DOCUMENT_POSITION_CONTAINED_BY;return c=u&&n&&i&Node.DOCUMENT_POSITION_FOLLOWING&&c&Node.DOCUMENT_POSITION_PRECEDING,
t=u&&t===l||n&&e===l||o||c?Node.DOCUMENT_POSITION_CONTAINED_BY:!u&&t===l||!n&&e===l?Node.DOCUMENT_POSITION_IMPLEMENTATION_SPECIFIC:i,t&Node.DOCUMENT_POSITION_DISCONNECTED||
t&Node.DOCUMENT_POSITION_IMPLEMENTATION_SPECIFIC||Fh(t,this._fragmentFiber,a[0],a[a.length-1],l)?t:Node.DOCUMENT_POSITION_IMPLEMENTATION_SPECIFIC};function Fh(l,t,a,u,e){
var n=Ha(e);if(l&Node.DOCUMENT_POSITION_CONTAINED_BY){if(a=!!n)l:{for(;n!==null;){if(n.tag===7&&(n===t||n.alternate===t)){a=!0;break l}n=n.return}a=!1}return a}
if(l&Node.DOCUMENT_POSITION_CONTAINS){if(n===null)return n=e.ownerDocument,e===n||e===n.documentElement||e===n.body;l:{for(n=t,t=ka(t);n!==null;){if(!(n.tag!==5&&
n.tag!==3&&n.tag!==27||n!==t&&n.alternate!==t)){n=!0;break l}n=n.return}n=!1}return n}return l&Node.DOCUMENT_POSITION_PRECEDING?((t=!!n)&&!(t=n===a)&&(t=Bc(a,n,
E0),t===null?t=!1:(Bl(t,!0,Os,n,a),n=du,du=null,t=n!==null)),t):l&Node.DOCUMENT_POSITION_FOLLOWING?((t=!!n)&&!(t=n===u)&&(t=Bc(u,n,E0),t===null?t=!1:(Bl(t,!0,As,
n,u),n=du,Rc=du=null,t=n!==null)),t):!1}function Ld(l,t){var a=l.ownerDocument.createRange();a.selectNodeContents(l),l=a.getBoundingClientRect(),window.scrollTo(
window.scrollX+l.left,t?window.scrollY+l.top:window.scrollY+l.bottom-window.innerHeight)}wl.prototype.scrollIntoView=function(l){if(typeof l=="object")throw Error(
S(566));var t=[];Bl(this._fragmentFiber.child,!1,Qo,t,void 0,void 0);var a=l!==!1;if(t.length===0){var u=dm(this._fragmentFiber);if(u=a?u[1]||u[0]||ka(this._fragmentFiber):
u[0]||u[1],u===null)return;if(u.tag===6){l=il(u),Ld(l,a);return}if(u=il(u),u.nodeType!==9){if(u.nodeType===11){a="host"in u?u.host:null,a!==null&&a.scrollIntoView(
l);return}u.scrollIntoView(l)}}for(u=a?t.length-1:0;u!==(a?-1:t.length);){var e=t[u];e.tag===6?(e=il(e),Ld(e,a)):il(e).scrollIntoView(l),u+=a?-1:1}};function Wh(l,t){
return l=il(l),j1(l,t),!1}function j1(l,t){l.reactFragments==null&&(l.reactFragments=new Set),l.reactFragments.add(t)}function L1(l,t){var a=t._eventListeners;if(a!==
null)for(var u=0;u<a.length;u++){var e=a[u];l.addEventListener(e.type,e.attachedListener,Xu(e.optionsOrUseCapture))}l.nodeType!==3&&(a=t._observers,a!==null&&a.
forEach(function(n){for(var i=0,c=0;c<dt.length;c++){var o=dt[c];(o.fragmentInstance!==t||o.observer!==n||o.instance!==l)&&(dt[i++]=o)}dt.length=i,n.observe(l)}),
j1(l,t))}function $h(l,t){var a=t._eventListeners;if(a!==null)for(var u=0;u<a.length;u++){var e=a[u];l.removeEventListener(e.type,e.attachedListener,Xu(e.optionsOrUseCapture))}
l.nodeType!==3&&(a=t._observers,a!==null&&a.forEach(function(n){typeof n.rootMargin=="string"?wh(t,n,l):n.unobserve(l)}),l.reactFragments!=null&&l.reactFragments.
delete(t))}function Xf(l){var t=l.firstChild;for(t&&t.nodeType===10&&(t=t.nextSibling);t;){var a=t;switch(t=t.nextSibling,a.nodeName){case"HTML":case"HEAD":case"BODY":Xf(a),Ai(a);continue;case"SCRIPT":case"STYLE":continue;case"LINK":if(a.rel.toLowerCase()==="stylesheet")continue}l.removeChild(a)}}function Ih(l,t,a,u){for(;l.
nodeType===1;){var e=a;if(l.nodeName.toLowerCase()!==t.toLowerCase()){if(!u&&(l.nodeName!=="INPUT"||l.type!=="hidden"))break}else if(u){if(!l[Fe])switch(t){case"meta":if(!l.hasAttribute("itemprop"))break;return l;case"link":if(n=l.getAttribute("rel"),n==="stylesheet"&&l.hasAttribute("data-precedence"))break;if(n!==e.rel||
l.getAttribute("href")!==(e.href==null||e.href===""?null:e.href)||l.getAttribute("crossorigin")!==(e.crossOrigin==null?null:e.crossOrigin)||l.getAttribute("title")!==(e.title==null?null:e.title))break;return l;case"style":if(l.hasAttribute("data-precedence"))break;return l;case"script":if(n=l.getAttribute("src"),(n!==(e.
src==null?null:e.src)||l.getAttribute("type")!==(e.type==null?null:e.type)||l.getAttribute("crossorigin")!==(e.crossOrigin==null?null:e.crossOrigin))&&n&&l.hasAttribute(
"async")&&!l.hasAttribute("itemprop"))break;return l;default:return l}}else if(t==="input"&&l.type==="hidden"){var n=e.name==null?null:""+e.name;if(e.type==="hidden"&&l.getAttribute("name")===n)return l}else return l;if(l=ut(l.nextSibling),l===null)break}return null}function Ph(l,t,a){if(t==="")return null;for(;l.nodeType!==
3;)if((l.nodeType!==1||l.nodeName!=="INPUT"||l.type!=="hidden")&&!a||(l=ut(l.nextSibling),l===null))return null;return l}function K1(l,t){for(;l.nodeType!==8;)if((l.
nodeType!==1||l.nodeName!=="INPUT"||l.type!=="hidden")&&!t||(l=ut(l.nextSibling),l===null))return null;return l}function Vf(l){return l.data==="$?"||l.data==="$~"}function Xo(l){return l.data==="$!"||l.data==="$?"&&l.ownerDocument.readyState!=="loading"}function ly(l,t){var a=l.ownerDocument;if(l.data==="$~")l._reactRetry=
t;else if(l.data!=="$?"||a.readyState!=="loading")t();else{var u=function(){t(),a.removeEventListener("DOMContentLoaded",u)};a.addEventListener("DOMContentLoaded",u),l._reactRetry=u}}function ut(l){for(;l!=null;l=l.nextSibling){var t=l.nodeType;if(t===1||t===3)break;if(t===8){if(t=l.data,t==="$"||t==="$!"||t==="$?"||t===
"$~"||t==="&"||t==="F!"||t==="F")break;if(t==="/$"||t==="/&")return null}}return l}var Zf=null;function Kd(l){l=l.nextSibling;for(var t=0;l;){if(l.nodeType===8){
var a=l.data;if(a==="/$"||a==="/&"){if(t===0)return ut(l.nextSibling);t--}else a!=="$"&&a!=="$!"&&a!=="$?"&&a!=="$~"&&a!=="&"||t++}l=l.nextSibling}return null}function Jd(l){
l=l.previousSibling;for(var t=0;l;){if(l.nodeType===8){var a=l.data;if(a==="$"||a==="$!"||a==="$?"||a==="$~"||a==="&"){if(t===0)return l;t--}else a!=="/$"&&a!==
"/&"||t++}l=l.previousSibling}return null}function ty(l,t){function a(){u=!0}if(l.ownerDocument.activeElement===l)return!0;var u=!1;try{l.ownerDocument.addEventListener(
"focus",a,!0),(l.focus||HTMLElement.prototype.focus).call(l,t)}finally{l.ownerDocument.removeEventListener("focus",a,!0)}return u}function ay(l){Xd(function(){Xd(
function(t){return l(t)})})}function J1(l,t,a){switch(t=Xe(a),l){case"html":if(l=t.documentElement,!l)throw Error(S(452));return l;case"head":if(l=t.head,!l)throw Error(
S(453));return l;case"body":if(l=t.body,!l)throw Error(S(454));return l;default:throw Error(S(451))}}function w1(l,t,a){for(var u in a){var e=a[u];a.hasOwnProperty(
u)&&e!=null&&X(l,t,u,null,Uh,e)}a.dangerouslySetInnerHTML!=null&&(l.textContent=""),l.onclick===Et&&(l.onclick=null),Ai(l)}function Hc(l){for(var t=l.attributes;t.
length;)l.removeAttributeNode(t[0]);Ai(l)}var et=new Map,wd=new Set;function Ve(l){if(typeof l.getRootNode=="function"){var t=l.getRootNode();if(t.nodeType===9||
t.nodeType===11)return t}return l.nodeType===9?l:l.ownerDocument}var wt=q.d;q.d={f:uy,r:ey,D:ny,C:iy,L:cy,m:fy,X:dy,S:oy,M:my};function uy(){var l=wt.f(),t=Xi();
return l||t}function ey(l){var t=Ju(l);t!==null&&t.tag===5&&t.type==="form"?Uv(t):wt.r(l)}var Wu=typeof document>"u"?null:document;function k1(l,t,a){var u=Wu;if(u&&
typeof t=="string"&&t){var e=lt(t);e='link[rel="'+l+'"][href="'+e+'"]',typeof a=="string"&&(e+='[crossorigin="'+a+'"]'),wd.has(e)||(wd.add(e),l={rel:l,crossOrigin:a,
href:t},u.querySelector(e)===null&&(t=u.createElement("link"),rl(t,"link",l),dl(t),u.head.appendChild(t)))}}function ny(l){wt.D(l),k1("dns-prefetch",l,null)}function iy(l,t){
wt.C(l,t),k1("preconnect",l,t)}function cy(l,t,a){wt.L(l,t,a);var u=Wu;if(u&&l&&t){var e='link[rel="preload"][as="'+lt(t)+'"]';t==="image"&&a&&a.imageSrcSet?(e+=
'[imagesrcset="'+lt(a.imageSrcSet)+'"]',typeof a.imageSizes=="string"&&(e+='[imagesizes="'+lt(a.imageSizes)+'"]')):e+='[href="'+lt(l)+'"]';var n=e;switch(t){case"style":n=Vu(l);break;case"script":n=$u(l)}if(!(et.has(n)||(l=L({rel:"preload",href:t==="image"&&a&&a.imageSrcSet?void 0:l,as:t},a),et.set(n,l),u.querySelector(e)!==
null||t==="style"&&u.querySelector(tn(n))||t==="script"&&u.querySelector(an(n))))){var i=u.createElement("link");rl(i,"link",l),t==="style"&&(i[li]=!0,i.onload=
i.onerror=function(){Em(i)}),dl(i),u.head.appendChild(i)}}}function fy(l,t){wt.m(l,t);var a=Wu;if(a&&l){var u=t&&typeof t.as=="string"?t.as:"script",e='link[rel="modulepreload"][as="'+lt(u)+'"][href="'+lt(l)+'"]',n=e;switch(u){case"audioworklet":case"paintworklet":case"serviceworker":case"sharedworker":case"worker":case"script":n=$u(l)}if(!et.has(n)&&(l=L({rel:"modulepreload",href:l},t),et.set(n,l),a.querySelector(e)===null)){switch(u){case"audioworklet":case"paintworklet":case"serviceworker":case"sharedworker":case"worker":case"script":if(a.querySelector(an(n)))return}u=a.createElement("link"),rl(u,"link",l),dl(u),a.head.appendChild(u)}}}
function oy(l,t,a){wt.S(l,t,a);var u=Wu;if(u&&l){var e=pu(u).hoistableStyles,n=Vu(l);t=t||"default";var i=e.get(n);if(!i){var c={loading:0,preload:null};if(i=u.
querySelector(tn(n)))c.loading=5;else{l=L({rel:"stylesheet",href:l,"data-precedence":t},a),(a=et.get(n))&&Vo(l,a);var o=i=u.createElement("link");dl(o),rl(o,"link",l),o._p=new Promise(function(v,y){o.onload=v,o.onerror=y}),o.addEventListener("load",function(){c.loading|=1}),o.addEventListener("error",function(){c.loading|=
2}),c.loading|=4,Kn(i,t,u)}i={type:"stylesheet",instance:i,count:1,state:c},e.set(n,i)}}}function dy(l,t){wt.X(l,t);var a=Wu;if(a&&l){var u=pu(a).hoistableScripts,
e=$u(l),n=u.get(e);n||(n=a.querySelector(an(e)),n||(l=L({src:l,async:!0},t),(t=et.get(e))&&Zo(l,t),n=a.createElement("script"),dl(n),rl(n,"link",l),a.head.appendChild(
n)),n={type:"script",instance:n,count:1,state:null},u.set(e,n))}}function my(l,t){wt.M(l,t);var a=Wu;if(a&&l){var u=pu(a).hoistableScripts,e=$u(l),n=u.get(e);n||
(n=a.querySelector(an(e)),n||(l=L({src:l,async:!0,type:"module"},t),(t=et.get(e))&&Zo(l,t),n=a.createElement("script"),dl(n),rl(n,"link",l),a.head.appendChild(n)),
n={type:"script",instance:n,count:1,state:null},u.set(e,n))}}function kd(l,t,a,u){var e=(e=oa.current)?Ve(e):null;if(!e)throw Error(S(446));switch(l){case"meta":case"title":return null;case"style":return typeof a.precedence=="string"&&typeof a.href=="string"?(a=Vu(a.href),t=pu(e).hoistableStyles,u=t.get(a),u||(u={type:"style",
instance:null,count:0,state:null},t.set(a,u)),u):{type:"void",instance:null,count:0,state:null};case"link":if(a.rel==="stylesheet"&&typeof a.href=="string"&&typeof a.
precedence=="string"){l=Vu(a.href);var n=pu(e).hoistableStyles,i=n.get(l);if(i||(e=e.ownerDocument||e,i={type:"stylesheet",instance:null,count:0,state:{loading:0,
preload:null}},n.set(l,i),(n=e.querySelector(tn(l)))?n._p||(i.instance=n,i.state.loading=5):(n=et.get(l),n||(n={rel:"preload",as:"style",href:a.href,crossOrigin:a.
crossOrigin,integrity:a.integrity,media:a.media,hrefLang:a.hrefLang,referrerPolicy:a.referrerPolicy},et.set(l,n)),vy(e,l,n,i.state))),t&&u===null)throw Error(S(
528,""));return i}if(t&&u!==null)throw Error(S(529,""));return null;case"script":return t=a.async,a=a.src,typeof a=="string"&&t&&typeof t!="function"&&typeof t!=
"symbol"?(a=$u(a),t=pu(e).hoistableScripts,u=t.get(a),u||(u={type:"script",instance:null,count:0,state:null},t.set(a,u)),u):{type:"void",instance:null,count:0,state:null};default:
throw Error(S(444,l))}}function Vu(l){return'href="'+lt(l)+'"'}function tn(l){return'link[rel="stylesheet"]['+l+"]"}function F1(l){return L({},l,{"data-precedence":l.precedence,precedence:null})}function vy(l,t,a,u){if(t=l.querySelector('link[rel="preload"][as="style"]['+t+"]")){if(t[li]!==!0){u.loading=1;return}}else t=
l.createElement("link"),t[li]=!0,t.onload=t.onerror=Em.bind(null,t),rl(t,"link",a),dl(t),l.head.appendChild(t);u.preload=t,t.addEventListener("load",function(){
return u.loading|=1}),t.addEventListener("error",function(){return u.loading|=2})}function $u(l){return'[src="'+lt(l)+'"]'}function an(l){return"script[async]"+
l}function Fd(l,t,a){if(t.count++,t.instance===null)switch(t.type){case"style":var u=l.querySelector('style[data-href~="'+lt(a.href)+'"]');if(u)return t.instance=
u,dl(u),u;var e=L({},a,{"data-href":a.href,"data-precedence":a.precedence,href:null,precedence:null});return u=(l.ownerDocument||l).createElement("style"),dl(u),
rl(u,"style",e),Kn(u,a.precedence,l),t.instance=u;case"stylesheet":e=Vu(a.href);var n=l.querySelector(tn(e));if(n)return t.state.loading|=4,t.instance=n,dl(n),n;
u=F1(a),(e=et.get(e))&&Vo(u,e),n=(l.ownerDocument||l).createElement("link"),dl(n);var i=n;return i._p=new Promise(function(c,o){i.onload=c,i.onerror=o}),rl(n,"link",u),t.state.loading|=4,Kn(n,a.precedence,l),t.instance=n;case"script":return n=$u(a.src),(e=l.querySelector(an(n)))?(t.instance=e,dl(e),e):(u=a,(e=et.get(n))&&
(u=L({},a),Zo(u,e)),l=l.ownerDocument||l,e=l.createElement("script"),dl(e),rl(e,"link",u),l.head.appendChild(e),t.instance=e);case"void":return null;default:throw Error(
S(443,t.type))}else t.type==="stylesheet"&&(t.state.loading&4)===0&&(u=t.instance,t.state.loading|=4,Kn(u,a.precedence,l));return t.instance}function Kn(l,t,a){
for(var u=a.querySelectorAll('link[rel="stylesheet"][data-precedence],style[data-precedence]'),e=u.length?u[u.length-1]:null,n=e,i=0;i<u.length;i++){var c=u[i];
if(c.dataset.precedence===t)n=c;else if(n!==e)break}n?n.parentNode.insertBefore(l,n.nextSibling):(t=a.nodeType===9?a.head:a,t.insertBefore(l,t.firstChild))}function Vo(l,t){
l.crossOrigin==null&&(l.crossOrigin=t.crossOrigin),l.referrerPolicy==null&&(l.referrerPolicy=t.referrerPolicy),l.title==null&&(l.title=t.title)}function Zo(l,t){
l.crossOrigin==null&&(l.crossOrigin=t.crossOrigin),l.referrerPolicy==null&&(l.referrerPolicy=t.referrerPolicy),l.integrity==null&&(l.integrity=t.integrity)}var Jn=null;
function Wd(l,t,a){if(Jn===null){var u=new Map,e=Jn=new Map;e.set(a,u)}else e=Jn,u=e.get(a),u||(u=new Map,e.set(a,u));if(u.has(l))return u;for(u.set(l,null),a=a.
getElementsByTagName(l),e=0;e<a.length;e++){var n=a[e];if(!(n[Fe]||n[sl]||l==="link"&&n.getAttribute("rel")==="stylesheet")&&n.namespaceURI!=="http://www.w3.org/2000/svg"){var i=n.getAttribute(t)||"";i=l+i;var c=u.get(i);c?c.push(n):u.set(i,[n])}}return u}function jf(l,t,a){l=l.ownerDocument||l,l.head.insertBefore(a,t===
"title"?l.querySelector("head > title"):null)}function sy(l,t,a){if(a===1||t.itemProp!=null)return!1;switch(l){case"meta":case"title":return!0;case"style":if(typeof t.
precedence!="string"||typeof t.href!="string"||t.href==="")break;return!0;case"link":if(typeof t.rel!="string"||typeof t.href!="string"||t.href===""||t.onLoad||
t.onError)break;return t.rel==="stylesheet"?(l=t.disabled,typeof t.precedence=="string"&&l==null):!0;case"script":if(t.async&&typeof t.async!="function"&&typeof t.
async!="symbol"&&!t.onLoad&&!t.onError&&t.src&&typeof t.src=="string")return!0}return!1}function $d(l,t){return l==="img"&&t.src!=null&&t.src!==""&&t.onLoad==null&&
t.loading!=="lazy"}function W1(l){return!(l.type==="stylesheet"&&(l.state.loading&3)===0)}function $1(l){return(l.width||100)*(l.height||100)*(typeof devicePixelRatio==
"number"?devicePixelRatio:1)*.25}function Id(l,t){typeof t.decode=="function"&&(l.imgCount++,t.complete||(l.imgBytes+=$1(t),l.suspenseyImages.push(t)),l=yy.bind(
l),t.decode().then(l,l))}function gy(l,t,a,u){if(a.type==="stylesheet"&&(typeof u.media!="string"||matchMedia(u.media).matches!==!1)&&(a.state.loading&4)===0){if(a.
instance===null){var e=Vu(u.href),n=t.querySelector(tn(e));if(n){t=n._p,t!==null&&typeof t=="object"&&typeof t.then=="function"&&(l.count++,l=Ze.bind(l),t.then(
l,l)),a.state.loading|=4,a.instance=n,dl(n);return}n=t.ownerDocument||t,u=F1(u),(e=et.get(e))&&Vo(u,e),n=n.createElement("link"),dl(n);var i=n;i._p=new Promise(
function(c,o){i.onload=c,i.onerror=o}),rl(n,"link",u),a.instance=n}l.stylesheets===null&&(l.stylesheets=new Map),l.stylesheets.set(a,t),(t=a.state.preload)&&(a.
state.loading&3)===0&&(l.count++,a=Ze.bind(l),t.addEventListener("load",a),t.addEventListener("error",a))}}var wn=0;function hy(l,t){return l.stylesheets&&l.count===
0&&kn(l,l.stylesheets),0<l.count||0<l.imgCount?function(a){var u=setTimeout(function(){if(l.stylesheets&&kn(l,l.stylesheets),l.unsuspend){var n=l.unsuspend;l.unsuspend=
null,n()}},6e4+t);0<l.imgBytes&&wn===0&&(wn=62500*Hh());var e=setTimeout(function(){if(l.waitingForImages=!1,l.count===0&&(l.stylesheets&&kn(l,l.stylesheets),l.
unsuspend)){var n=l.unsuspend;l.unsuspend=null,n()}},(l.imgBytes>wn?50:800)+t);return l.unsuspend=a,function(){l.unsuspend=null,clearTimeout(u),clearTimeout(e)}}:
null}function I1(l){if(l.count===0&&(l.imgCount===0||!l.waitingForImages)){if(l.stylesheets)kn(l,l.stylesheets);else if(l.unsuspend){var t=l.unsuspend;l.unsuspend=
null,t()}}}function Ze(){this.count--,I1(this)}function yy(){this.imgCount--,I1(this)}var Ei=null;function kn(l,t){l.stylesheets=null,l.unsuspend!==null&&(l.count++,
Ei=new Map,t.forEach(ry,l),Ei=null,Ze.call(l))}function ry(l,t){if(!(t.state.loading&4)){var a=Ei.get(l);if(a)var u=a.get(null);else{a=new Map,Ei.set(l,a);for(var e=l.
querySelectorAll("link[data-precedence],style[data-precedence]"),n=0;n<e.length;n++){var i=e[n];(i.nodeName==="LINK"||i.getAttribute("media")!=="not all")&&(a.set(
i.dataset.precedence,i),u=i)}u&&a.set(null,u)}e=t.instance,i=e.getAttribute("data-precedence"),n=a.get(i)||u,n===u&&a.set(null,e),a.set(i,e),this.count++,u=Ze.bind(
this),e.addEventListener("load",u),e.addEventListener("error",u),n?n.parentNode.insertBefore(e,n.nextSibling):(l=l.nodeType===9?l.head:l,l.insertBefore(e,l.firstChild)),
t.state.loading|=4}}var Zu={$$typeof:pt,Provider:null,Consumer:null,_currentValue:Ba,_currentValue2:Ba,_threadCount:0};function by(l,t,a,u,e,n,i,c,o){this.tag=1,
this.containerInfo=l,this.pingCache=this.current=this.pendingChildren=null,this.timeoutHandle=-1,this.callbackNode=this.next=this.pendingContext=this.context=this.
cancelPendingCommit=null,this.callbackPriority=0,this.expirationTimes=cc(-1),this.entangledLanes=this.shellSuspendCounter=this.errorRecoveryDisabledLanes=this.expiredLanes=
this.warmLanes=this.pingedLanes=this.suspendedLanes=this.pendingLanes=0,this.entanglements=cc(0),this.hiddenUpdates=cc(null),this.identifierPrefix=u,this.onUncaughtError=
e,this.onCaughtError=n,this.onRecoverableError=i,this.pooledCache=null,this.pooledCacheLanes=0,this.formState=o,this.transitionTypes=null,this.incompleteTransitions=
new Map}function P1(l,t,a,u,e,n,i,c,o,v,y,b){return l=new by(l,t,a,i,o,v,y,b,c),t=1,n===!0&&(t|=24),n=Hl(3,null,null,t),l.current=n,n.stateNode=l,t=co(),t.refCount++,
l.pooledCache=t,t.refCount++,n.memoizedState={element:u,isDehydrated:a,cache:t},mo(n),l}function ls(l){return l?(l=bu,l):bu}function ts(l,t,a,u,e,n){e=ls(e),u.context===
null?u.context=e:u.pendingContext=e,u=ma(t),u.payload={element:a},n=n===void 0?null:n,n!==null&&(u.callback=n),a=va(l,u,t),a!==null&&(Rl(a,l,t),ze(a,l,t))}function Pd(l,t){
if(l=l.memoizedState,l!==null&&l.dehydrated!==null){var a=l.retryLane;l.retryLane=a!==0&&a<t?a:t}}function jo(l,t){Pd(l,t),(l=l.alternate)&&Pd(l,t)}function as(l){
if(l.tag===13||l.tag===31){var t=$a(l,67108864);t!==null&&Rl(t,l,67108864),jo(l,67108864)}}function lm(l){if(l.tag===13||l.tag===31){var t=Kl();t=Ff(t);var a=$a(
l,t);a!==null&&Rl(a,l,t),jo(l,t)}}var ju=!0;function Sy(l,t,a,u){var e=x.T;x.T=null;var n=q.p;try{q.p=2,Lo(l,t,a,u)}finally{q.p=n,x.T=e}}function zy(l,t,a,u){var e=x.
T;x.T=null;var n=q.p;try{q.p=8,Lo(l,t,a,u)}finally{q.p=n,x.T=e}}function Lo(l,t,a,u){if(ju){var e=Lf(u);if(e===null)Mc(l,t,u,Ni,a),tm(l,u);else if(py(e,l,t,a,u))
u.stopPropagation();else if(tm(l,u),t&4&&-1<Ty.indexOf(l)){for(;e!==null;){var n=Ju(e);if(n!==null)switch(n.tag){case 3:if(n=n.stateNode,n.current.memoizedState.
isDehydrated){var i=Ma(n.pendingLanes);if(i!==0){var c=n;for(c.pendingLanes|=2,c.entangledLanes|=2;i;){var o=1<<31-Ll(i);c.entanglements[1]|=o,i&=~o}Mt(n),(B&6)===
0&&(bi=Zl()+500,ln(0,!1))}}break;case 31:case 13:c=$a(n,2),c!==null&&Rl(c,n,2),Xi(),jo(n,2)}if(n=Lf(u),n===null&&Mc(l,t,u,Ni,a),n===e)break;e=n}e!==null&&u.stopPropagation()}else
Mc(l,t,u,null,a)}}function Lf(l){return l=If(l),Ko(l)}var Ni=null;function Ko(l){if(Ni=null,l=Ha(l),l!==null){var t=Ke(l);if(t===null)l=null;else{var a=t.tag;if(a===
13){if(l=cm(t),l!==null)return l;l=null}else if(a===31){if(l=fm(t),l!==null)return l;l=null}else if(a===3){if(t.stateNode.current.memoizedState.isDehydrated)return t.
tag===3?t.stateNode.containerInfo:null;l=null}else t!==l&&(l=null)}}return Ni=l,null}function us(l){switch(l){case"beforetoggle":case"cancel":case"click":case"close":case"contextmenu":case"copy":case"cut":case"auxclick":case"dblclick":case"dragend":case"dragstart":case"drop":case"focusin":case"focusout":case"input":case"invalid":case"keydown":case"keypress":case"keyup":case"mousedown":case"mouseup":case"paste":case"pause":case"play":case"pointercancel":case"pointerdown":case"pointerup":case"ratechange":case"reset":case"seeked":case"submit":case"toggle":case"touchcancel":case"touchend":case"touchstart":case"volumechange":case"change":case"selectionchange":case"textInput":case"compositionstart":case"compositionend":case"compositionupdate":case"beforeblur":case"afterblur":case"beforeinput":case"blur":case"fullscreenchange":case"fullscreenerror":case"focus":case"hashchange":case"popstate":case"select":case"selectstart":return 2;case"drag":case"dragenter":case"dragexit":case"dragleave":case"dragover":case"mousemove":case"mouseout":case"mouseover":case"pointermove":case"pointerout":case"pointerover":case"resize":case"scroll":case"touchmove":case"wheel":case"mouseenter":case"mouseleave":case"pointerenter":case"pointerleave":return 8;case"message":switch(Bs()){case gm:return 2;case hm:
return 8;case Pn:case qs:return 32;case ym:return 268435456;default:return 32}default:return 32}}var Kf=!1,ya=null,ra=null,ba=null,je=new Map,Le=new Map,aa=[],Ty="mousedown mouseup touchcancel touchend touchstart auxclick dblclick pointercancel pointerdown pointerup dragend dragstart drop compositionend compositionstart keydown keypress keyup input textInput copy cut paste click change contextmenu reset".split(" ");function tm(l,t){switch(l){case"focusin":case"focusout":ya=null;
break;case"dragenter":case"dragleave":ra=null;break;case"mouseover":case"mouseout":ba=null;break;case"pointerover":case"pointerout":je.delete(t.pointerId);break;case"gotpointercapture":case"lostpointercapture":Le.delete(t.pointerId)}}function oe(l,t,a,u,e,n){return l===null||l.nativeEvent!==n?(l={blockedOn:t,domEventName:a,eventSystemFlags:u,
nativeEvent:n,targetContainers:[e]},t!==null&&(t=Ju(t),t!==null&&as(t)),l):(l.eventSystemFlags|=u,t=l.targetContainers,e!==null&&t.indexOf(e)===-1&&t.push(e),l)}
function py(l,t,a,u,e){switch(t){case"focusin":return ya=oe(ya,l,t,a,u,e),!0;case"dragenter":return ra=oe(ra,l,t,a,u,e),!0;case"mouseover":return ba=oe(ba,l,t,a,
u,e),!0;case"pointerover":var n=e.pointerId;return je.set(n,oe(je.get(n)||null,l,t,a,u,e)),!0;case"gotpointercapture":return n=e.pointerId,Le.set(n,oe(Le.get(n)||
null,l,t,a,u,e)),!0}return!1}function es(l){var t=Ha(l.target);if(t!==null){var a=Ke(t);if(a!==null){if(t=a.tag,t===13){if(t=cm(a),t!==null){l.blockedOn=t,x0(l.
priority,function(){lm(a)});return}}else if(t===31){if(t=fm(a),t!==null){l.blockedOn=t,x0(l.priority,function(){lm(a)});return}}else if(t===3&&a.stateNode.current.
memoizedState.isDehydrated){l.blockedOn=a.tag===3?a.stateNode.containerInfo:null;return}}}l.blockedOn=null}function Fn(l){if(l.blockedOn!==null)return!1;for(var t=l.
targetContainers;0<t.length;){var a=Lf(l.nativeEvent);if(a===null){a=l.nativeEvent;var u=new a.constructor(a.type,a);wc=u,a.target.dispatchEvent(u),wc=null}else
return t=Ju(a),t!==null&&as(t),l.blockedOn=a,!1;t.shift()}return!0}function am(l,t,a){Fn(l)&&a.delete(t)}function Ey(){Kf=!1,ya!==null&&Fn(ya)&&(ya=null),ra!==null&&
Fn(ra)&&(ra=null),ba!==null&&Fn(ba)&&(ba=null),je.forEach(am),Le.forEach(am)}function Dn(l,t){l.blockedOn===t&&(l.blockedOn=null,Kf||(Kf=!0,cl.unstable_scheduleCallback(
cl.unstable_NormalPriority,Ey)))}var Mn=null;function um(l){Mn!==l&&(Mn=l,cl.unstable_scheduleCallback(cl.unstable_NormalPriority,function(){Mn===l&&(Mn=null);for(var t=0;t<
l.length;t+=3){var a=l[t],u=l[t+1],e=l[t+2];if(typeof u!="function"){if(Ko(u||a)===null)continue;break}var n=Ju(a);n!==null&&(l.splice(t,3),t-=3,df(n,{pending:!0,
data:e,method:a.method,action:u},u,e))}}))}function Lu(l){function t(o){return Dn(o,l)}ya!==null&&Dn(ya,l),ra!==null&&Dn(ra,l),ba!==null&&Dn(ba,l),je.forEach(t),
Le.forEach(t);for(var a=0;a<aa.length;a++){var u=aa[a];u.blockedOn===l&&(u.blockedOn=null)}for(;0<aa.length&&(a=aa[0],a.blockedOn===null);)es(a),a.blockedOn===null&&
aa.shift();if(a=(l.ownerDocument||l).$$reactFormReplay,a!=null)for(u=0;u<a.length;u+=3){var e=a[u],n=a[u+1],i=e[ql]||null;if(typeof n=="function")i||um(a);else if(i){
var c=null;if(n&&n.hasAttribute("formAction")){if(e=n,i=n[ql]||null)c=i.formAction;else if(Ko(e)!==null)continue}else c=i.action;typeof c=="function"?a[u+1]=c:(a.
splice(u,3),u-=3),um(a)}}}function ns(){function l(n){n.canIntercept&&n.info==="react-transition"&&n.intercept({handler:function(){return new Promise(function(i){
return e=i})},focusReset:"manual",scroll:"manual"})}function t(){e!==null&&(e(),e=null),u||setTimeout(a,20)}function a(){if(!u&&!navigation.transition){var n=navigation.
currentEntry;n&&n.url!=null&&navigation.navigate(n.url,{state:n.getState(),info:"react-transition",history:"replace"})}}if(typeof navigation=="object"){var u=!1,
e=null;return navigation.addEventListener("navigate",l),navigation.addEventListener("navigatesuccess",t),navigation.addEventListener("navigateerror",t),setTimeout(
a,100),function(){u=!0,navigation.removeEventListener("navigate",l),navigation.removeEventListener("navigatesuccess",t),navigation.removeEventListener("navigateerror",t),e!==null&&(e(),e=null)}}}function Jo(l){this._internalRoot=l}ji.prototype.render=Jo.prototype.render=function(l){var t=this._internalRoot;if(t===null)
throw Error(S(409));var a=t.current,u=Kl();ts(a,u,l,t,null,null)};ji.prototype.unmount=Jo.prototype.unmount=function(){var l=this._internalRoot;if(l!==null){this.
_internalRoot=null;var t=l.containerInfo;ts(l.current,2,null,l,null,null),Xi(),t[Ku]=null}};function ji(l){this._internalRoot=l}ji.prototype.unstable_scheduleHydration=
function(l){if(l){var t=pm();l={blockedOn:null,target:l,priority:t};for(var a=0;a<aa.length&&t!==0&&t<aa[a].priority;a++);aa.splice(a,0,l),a===0&&es(l)}};var em=nm.
version;if(em!=="19.3.1")throw Error(S(527,em,"19.3.1"));q.findDOMNode=function(l){var t=l._reactInternals;if(t===void 0)throw typeof l.render=="function"?Error(
S(188)):(l=Object.keys(l).join(","),Error(S(268,l)));return l=Ns(t),l=l!==null?om(l):null,l=l===null?null:l.stateNode,l};var Ny={bundleType:0,version:"19.3.1",rendererPackageName:"react-dom",currentDispatcherRef:x,reconcilerVersion:"19.3.1"};if(typeof __REACT_DEVTOOLS_GLOBAL_HOOK__<"u"&&(de=__REACT_DEVTOOLS_GLOBAL_HOOK__,!de.isDisabled&&de.
supportsFiber))try{Je=de.inject(Ny),jl=de}catch{}var de;Li.createRoot=function(l,t){if(!im(l))throw Error(S(299));var a=!1,u="",e=Qv,n=Xv,i=Vv;return t!=null&&(t.
unstable_strictMode===!0&&(a=!0),t.identifierPrefix!==void 0&&(u=t.identifierPrefix),t.onUncaughtError!==void 0&&(e=t.onUncaughtError),t.onCaughtError!==void 0&&
(n=t.onCaughtError),t.onRecoverableError!==void 0&&(i=t.onRecoverableError)),t=P1(l,1,!1,null,null,a,u,null,e,n,i,ns),l[Ku]=t.current,Yo(l),new Jo(t)};Li.hydrateRoot=
function(l,t,a){if(!im(l))throw Error(S(299));var u=!1,e="",n=Qv,i=Xv,c=Vv,o=null;return a!=null&&(a.unstable_strictMode===!0&&(u=!0),a.identifierPrefix!==void 0&&
(e=a.identifierPrefix),a.onUncaughtError!==void 0&&(n=a.onUncaughtError),a.onCaughtError!==void 0&&(i=a.onCaughtError),a.onRecoverableError!==void 0&&(c=a.onRecoverableError),
a.formState!==void 0&&(o=a.formState)),t=P1(l,1,!0,t,a??null,u,e,o,n,i,c,ns),t.context=ls(null),a=t.current,u=Kl(),u=Ff(u),e=ma(u),e.callback=null,va(a,e,u),a=u,
t.current.lanes=a,ke(t,a),Mt(t),l[Ku]=t.current,Yo(l),new ji(t)};Li.version="19.3.1"});var os=Pa((Xy,fs)=>{"use strict";function cs(){if(!(typeof __REACT_DEVTOOLS_GLOBAL_HOOK__>"u"||typeof __REACT_DEVTOOLS_GLOBAL_HOOK__.checkDCE!="function"))try{__REACT_DEVTOOLS_GLOBAL_HOOK__.
checkDCE(cs)}catch(l){console.error(l)}}cs(),fs.exports=is()});var Ut=st(Iu()),ys=st(os());var ko=st(Iu());var $=st(Iu());var r=st(lu()),ds=["\u0646\u0633\u0627\u0626\u064A","\u0623\u0637\u0641\u0627\u0644","\u0631\u062C\u0627\u0644\u064A","\u0623\u062E\u0631\u0649"],ms=["\u0625\u064A\u062C\u0627\u0631",
"\u0643\u0647\u0631\u0628\u0627\u0621","\u0645\u0631\u062A\u0628\u0627\u062A","\u0646\u0642\u0644","\u062A\u063A\u0644\u064A\u0641","\u0623\u062E\u0631\u0649"],
Ki=()=>Date.now().toString(36)+Math.random().toString(36).slice(2,7),Ji=()=>new Date().toLocaleDateString("en-CA"),un=l=>l.slice(0,7),nt=l=>l.toLocaleString("ar-EG",{maximumFractionDigits:2}),Sl=l=>nt(Math.round(l*100)/100)+" \u062C.\u0645",wo=l=>new Date(l+"T12:00:00").toLocaleDateString("ar-EG",{day:"numeric",month:"short"}),Aa=l=>{let t=l.replace(/[٠-٩]/g,u=>"\u0660\u0661\u0662\u0663\u0664\u0665\u0666\u0667\u0668\u0669".indexOf(u).toString()).replace(/[٬,]/g,"").replace(
/٫/g,"."),a=parseFloat(t);return isFinite(a)?a:NaN};function xa({label:l,value:t,onChange:a}){return(0,r.jsxs)("label",{className:"mh-field",children:[(0,r.jsx)(
"span",{children:l}),(0,r.jsx)("input",{dir:"ltr",inputMode:"decimal",value:t,onChange:u=>a(u.target.value)})]})}function Oy({products:l,sales:t,purchases:a,expenses:u}){
let[e,n]=(0,$.useState)("");$.default.useEffect(()=>{import("./chunk-W6D3T76N.js").then(N=>n(N.default))},[]);let i=Ji(),c=un(i),o=t.filter(N=>un(N.d)===c),
v=u.filter(N=>un(N.d)===c),y=t.filter(N=>N.d===i),b=y.reduce((N,E)=>N+E.qty*E.price,0),m=y.reduce((N,E)=>N+E.qty,0),h=o.reduce((N,E)=>N+E.qty*E.price,0),z=o.reduce(
(N,E)=>N+E.qty*E.cost,0),p=h-z,O=v.reduce((N,E)=>N+E.amount,0),s=p-O,d=N=>N.stock+a.filter(E=>E.pid===N.id).reduce((E,A)=>E+A.qty,0)-t.filter(E=>E.pid===N.id).reduce(
(E,A)=>E+A.qty,0),f=l.reduce((N,E)=>N+Math.max(0,d(E))*E.cost,0),g=l.filter(N=>d(N)<=2),T=[];for(let N=13;N>=0;N--){let E=new Date(Date.now()-N*864e5).toLocaleDateString(
"en-CA"),A=t.filter(k=>k.d===E).reduce((k,M)=>k+M.qty*M.price,0);T.push({label:wo(E),value:Math.round(A),valueLabel:nt(Math.round(A))})}return(0,r.jsxs)(r.Fragment,
{children:[e&&(0,r.jsx)(l0,{label:"\u0645\u062D\u0644 \u0623\u062D\u0630\u064A\u0629",items:[{src:e,alt:"\u0631\u0633\u0645 \u062A\u0648\u0636\u064A\u062D\u064A \u0644\u0645\u062D\u0644 \u0623\u062D\u0630\u064A\u0629: \u0631\u0641\u0648\u0641 \u0639\u0644\u064A\u0647\u0627 \u0623\u062D\u0630\u064A\u0629 \u0646\u0633\u0627\u0626\u064A\u0629 \u0648\u0623\u0637\u0641\u0627\u0644"}]}),
(0,r.jsx)(it,{children:"\u0627\u0644\u0635\u0648\u0631\u0629 \u0631\u0633\u0645 \u062A\u0648\u0636\u064A\u062D\u064A \u0645\u0634 \u0635\u0648\u0631\u0629 \u0645\u062D\u0644 \u062D\u0642\u064A\u0642\u064A."}),
l.length===0&&(0,r.jsx)(le,{title:"\u0627\u0628\u062F\u0623 \u0645\u0646 \u0647\u0646\u0627",tone:"warning",children:"\u0636\u064A\u0641 \u0645\u0646\u062A\u062C\u0627\u062A\u0643 \u0645\u0646 \u062A\u0628\u0648\u064A\u0628 \xAB\u0645\u062E\u0632\u0648\u0646\xBB\u060C \u0648\u0628\u0639\u062F\u064A\u0646 \u0633\u062C\u0651\u0644 \u0627\u0644\u0645\u0634\u062A\u0631\u064A\u0627\u062A \u0648\u0627\u0644\u0645\u0628\u064A\u0639\u0627\u062A. \u0627\u0644\u0645\u062E\u0632\u0648\u0646 \u0628\u064A\u062A\u062D\u0633\u0628 \u062A\u0644\u0642\u0627\u0626\u064A."}),
(0,r.jsx)(El,{label:"\u0627\u0644\u0646\u0647\u0627\u0631\u062F\u0629",heading:!0,children:(0,r.jsx)(wi,{items:[{label:"\u0645\u0628\u064A\u0639\u0627\u062A \u0627\u0644\u0646\u0647\u0627\u0631\u062F\u0629",
value:Sl(b)},{label:"\u0642\u0637\u0639 \u0627\u062A\u0628\u0627\u0639\u062A",value:nt(m)},{label:"\u0642\u064A\u0645\u0629 \u0627\u0644\u0645\u062E\u0632\u0648\u0646 \u0628\u0627\u0644\u062A\u0643\u0644\u0641\u0629",
value:Sl(f)}]})}),(0,r.jsx)(El,{label:"\u0627\u0644\u0634\u0647\u0631 \u062F\u0647",heading:!0,children:(0,r.jsx)(wi,{items:[{label:"\u0625\u062C\u0645\u0627\u0644\u064A \u0627\u0644\u0645\u0628\u064A\u0639\u0627\u062A",
value:Sl(h)},{label:"\u062A\u0643\u0644\u0641\u0629 \u0627\u0644\u0628\u0636\u0627\u0639\u0629 \u0627\u0644\u0645\u0628\u0627\u0639\u0629",value:Sl(z)},{label:"\u0645\u062C\u0645\u0644 \u0627\u0644\u0631\u0628\u062D",value:Sl(p)},{label:"\u0627\u0644\u0645\u0635\u0631\u0648\u0641\u0627\u062A",value:Sl(O)},{label:"\u0635\u0627\u0641\u064A \u0627\u0644\u0631\u0628\u062D",value:Sl(s)}]})}),T.some(N=>N.value>0)&&(0,r.jsx)(El,{label:"\u0645\u0628\u064A\u0639\u0627\u062A \u0622\u062E\u0631 \u0661\u0664 \u064A\u0648\u0645",
heading:!0,children:(0,r.jsx)(t0,{label:"\u0645\u0628\u064A\u0639\u0627\u062A \u0622\u062E\u0631 \u0661\u0664 \u064A\u0648\u0645 \u0628\u0627\u0644\u062C\u0646\u064A\u0647",
data:T})}),g.length>0&&(0,r.jsxs)(El,{label:"\u0645\u062E\u0632\u0648\u0646 \u0642\u0644\u064A\u0644",heading:!0,children:[(0,r.jsx)(le,{title:"\u0646\u0648\u0627\u0642\u0635",
tone:"warning",children:"\u0627\u0644\u0645\u0646\u062A\u062C\u0627\u062A \u062F\u064A \u0641\u0627\u0636\u0644 \u0645\u0646\u0647\u0627 \u0642\u0637\u0639\u062A\u064A\u0646 \u0623\u0648 \u0623\u0642\u0644. \u0633\u062C\u0651\u0644 \u0634\u0631\u0627\u0647\u0627 \u0645\u0646 \u062A\u0628\u0648\u064A\u0628 \xAB\u0645\u0634\u062A\u0631\u064A\u0627\u062A\xBB."}),
g.map(N=>(0,r.jsxs)("div",{className:"mh-row",children:[(0,r.jsxs)("div",{children:[(0,r.jsx)("div",{className:"mh-name",children:N.name}),(0,r.jsx)("div",{className:"mh-detail",children:[N.cat,N.size&&"\u0645\u0642\u0627\u0633 "+N.size,N.color].filter(Boolean).join(" \xB7 ")})]}),(0,r.jsx)("div",{className:"mh-value",children:(0,r.jsx)(
"bdi",{children:nt(d(N))})})]},N.id))]})]})}function MhEdit({fields:fs,onSave:sv,onCancel:cn}){let[v,setV]=(0,$.useState)(()=>fs.map(f=>String(f.value))),[er,setEr]=(0,$.useState)(""),up=(i,x)=>setV(v.map((y,j)=>j===i?x:y));return(0,r.jsxs)("div",{className:"mh-row",style:{display:"block"},children:[(0,r.jsx)("div",{className:"mh-grid",children:fs.map((f,i)=>f.date?(0,r.jsxs)("label",{className:"mh-field",children:[(0,r.jsx)("span",{children:f.label}),(0,r.jsx)("input",{dir:"ltr",type:"date",value:v[i],onChange:e=>up(i,e.target.value)})]},i):f.options?(0,r.jsx)(ki,{label:f.label,options:f.options.map(d=>({value:d,label:d})),value:v[i],onChange:x=>up(i,x)},i):f.text?(0,r.jsx)(tu,{label:f.label,value:v[i],onChange:x=>up(i,x)},i):(0,r.jsx)(xa,{label:f.label,value:v[i],onChange:x=>up(i,x)},i))}),(0,r.jsxs)("div",{className:"mh-actions",children:[(0,r.jsx)(kl,{variant:"primary",compact:!0,onClick:()=>{let o=sv(v);o?setEr(o):0},children:"احفظ التعديل"}),(0,r.jsx)(kl,{variant:"ghost",compact:!0,onClick:cn,children:"إلغاء"})]}),er?(0,r.jsx)(it,{children:er}):null]})}
function Ay({products:l,sales:t,setSales:a,purchases:u,ready:e}){let n=Ji(),i=f=>f.stock+u.filter(g=>g.pid===f.id).reduce(
(g,T)=>g+T.qty,0)-t.filter(g=>g.pid===f.id).reduce((g,T)=>g+T.qty,0),[c,o]=(0,$.useState)(""),[v,y]=(0,$.useState)("1"),[b,m]=(0,$.useState)(""),[h,z]=(0,$.useState)(""),[edS,setEdS]=(0,$.useState)(null),p=l.find(f=>f.id===c),O=t.filter(f=>f.d===n).slice().reverse(),s=f=>{o(f);let g=l.find(T=>T.id===f);g&&m(String(g.price))},d=()=>{if(!e)return;let f=Aa(v),g=Aa(
b);if(!p){z("\u0627\u062E\u062A\u0627\u0631 \u0645\u0646\u062A\u062C \u0627\u0644\u0623\u0648\u0644.");return}if(!(f>0)){z("\u0627\u0644\u0643\u0645\u064A\u0629 \u0644\u0627\u0632\u0645 \u062A\u0643\u0648\u0646 \u0623\u0643\u0628\u0631 \u0645\u0646 \u0635\u0641\u0631.");
return}if(!(g>=0)){z("\u0627\u0643\u062A\u0628 \u0633\u0639\u0631 \u0627\u0644\u0628\u064A\u0639.");return}if(f>i(p)){z("\u0627\u0644\u0645\u062E\u0632\u0648\u0646 \u0645\u0634 \u0643\u0641\u0627\u064A\u0629: \u0627\u0644\u0645\u062A\u0627\u062D \u0645\u0646 \u0627\u0644\u0645\u0646\u062A\u062C \u062F\u0647 "+
nt(i(p))+" \u0628\u0633.");return}a([...t,{id:Ki(),d:n,pid:p.id,qty:f,price:g,cost:p.cost}]),z("\u0627\u062A\u0633\u062C\u0644 \u0627\u0644\u0628\u064A\u0639: "+
nt(f)+" \xD7 "+p.name+" \u0628\u0640 "+Sl(f*g)),y("1")};return(0,r.jsxs)(r.Fragment,{children:[(0,r.jsx)(El,{label:"\u0633\u062C\u0651\u0644 \u0628\u064A\u0639 \u062C\u062F\u064A\u062F",
heading:!0,children:l.length===0?(0,r.jsx)(le,{title:"\u0645\u0641\u064A\u0634 \u0645\u0646\u062A\u062C\u0627\u062A",tone:"warning",children:"\u0636\u064A\u0641 \u0645\u0646\u062A\u062C\u0627\u062A\u0643 \u0645\u0646 \u062A\u0628\u0648\u064A\u0628 \xAB\u0645\u062E\u0632\u0648\u0646\xBB \u0627\u0644\u0623\u0648\u0644."}):(0,r.jsxs)(r.Fragment,{children:[(0,r.jsxs)("label",{className:"mh-field",
children:[(0,r.jsx)("span",{children:"\u0627\u0644\u0645\u0646\u062A\u062C"}),(0,r.jsxs)("select",{value:c,onChange:f=>s(f.target.value),children:[(0,r.jsx)("option",{value:"",children:"\u0627\u062E\u062A\u0627\u0631 \u0645\u0646\u062A\u062C\u2026"}),l.map(f=>(0,r.jsxs)("option",{value:f.id,children:[f.name,f.size?" \u2014 \u0645\u0642\u0627\u0633 "+f.size:"",f.color?" \u2014 "+f.color:""," (\u0645\u062A\u0627\u062D: ",nt(i(f)),")"]},f.id))]})]}),(0,r.jsxs)("div",{className:"mh-grid",children:[(0,r.jsx)(xa,{label:"\u0627\u0644\u0643\u0645\u064A\u0629",value:v,onChange:y}),(0,r.jsx)(xa,{label:"\u0633\u0639\u0631 \u0627\u0644\u0628\u064A\u0639 \u0644\u0644\u0642\u0637\u0639\u0629",
value:b,onChange:m})]}),(0,r.jsx)(kl,{variant:"primary",onClick:d,disabled:!e,children:"\u0633\u062C\u0651\u0644 \u0627\u0644\u0628\u064A\u0639"}),h&&(0,r.jsx)(
it,{children:h})]})}),O.length>0&&(0,r.jsx)(El,{label:"\u0645\u0628\u064A\u0639\u0627\u062A \u0627\u0644\u0646\u0647\u0627\u0631\u062F\u0629",heading:!0,children:O.map(f=>{let g=l.find(T=>T.id===f.pid);if(edS===f.id)return(0,r.jsx)(MhEdit,{fields:[{label:"الكمية",value:f.qty},{label:"سعر البيع للقطعة",value:f.price}],onSave:v=>{let q=Aa(v[0]),pr=Aa(v[1]);if(!(q>0))return"الكمية لازم تكون أكبر من صفر.";if(!(pr>=0))return"اكتب سعر البيع.";if(g&&q>i(g)+f.qty)return"المخزون مش كفاية: المتاح "+nt(i(g)+f.qty)+" بس.";a(t.map(T=>T.id===f.id?{...T,qty:q,price:pr}:T));z("اتعدّل البيع.");setEdS(null)},onCancel:()=>setEdS(null)},f.id);return(0,r.jsxs)("div",{className:"mh-row",children:[(0,r.jsxs)("div",{children:[(0,r.jsx)("div",{className:"mh-name",children:g?
g.name:"\u0645\u0646\u062A\u062C \u0645\u062D\u0630\u0648\u0641"}),(0,r.jsxs)("div",{className:"mh-detail",children:[(0,r.jsx)("bdi",{children:nt(f.qty)})," \xD7 ",
(0,r.jsx)("bdi",{children:Sl(f.price)})]})]}),(0,r.jsxs)("div",{className:"mh-side",children:[(0,r.jsx)("span",{className:"mh-value",children:(0,r.jsx)("bdi",{children:Sl(
f.qty*f.price)})}),(0,r.jsx)(kl,{variant:"ghost",compact:!0,onClick:()=>setEdS(f.id),children:"تعديل"}),(0,r.jsx)(kl,{variant:"ghost",compact:!0,onClick:()=>a(t.filter(T=>T.id!==f.id)),children:"\u062D\u0630\u0641"})]})]},f.id)})})]})}function PhotoPick({value:v,onChange:oc}){let[m,sm]=(0,$.useState)(""),cam=(0,$.useRef)(null),gal=(0,$.useRef)(null),go=async f=>{if(!f)return;sm("\u0628\u062C\u0647\u0651\u0632 \u0627\u0644\u0635\u0648\u0631\u0629\u2026");try{let u=URL.createObjectURL(f),im=await new Promise((ok,no)=>{let i=new Image;i.onload=()=>ok(i);i.onerror=()=>no(new Error("ImageLoadError"));i.src=u}),mx=480,d="",q=.7;for(let k=0;k<3;k++){let s=Math.min(1,mx/Math.max(im.naturalWidth,im.naturalHeight)),cv=document.createElement("canvas");cv.width=Math.max(1,Math.round(im.naturalWidth*s));cv.height=Math.max(1,Math.round(im.naturalHeight*s));let cx=cv.getContext("2d");cx.fillStyle="#fff";cx.fillRect(0,0,cv.width,cv.height);cx.drawImage(im,0,0,cv.width,cv.height);q=.7;d=cv.toDataURL("image/jpeg",q);while(d.length>55e3&&q>.35){q-=.1;d=cv.toDataURL("image/jpeg",q)}if(d.length<=55e3)break;mx=Math.round(mx*.75)}URL.revokeObjectURL(u);oc(d);sm("\u0627\u0644\u0635\u0648\u0631\u0629 \u062C\u0627\u0647\u0632\u0629\u060C \u062D\u062C\u0645\u0647\u0627 "+Math.round(d.length/1024)+" KB. \u062F\u0648\u0633 \u00AB\u0636\u064A\u0641 \u0627\u0644\u0645\u0646\u062A\u062C\u00BB \u0623\u0648 \u00AB\u0627\u062D\u0641\u0638 \u0627\u0644\u062A\u0639\u062F\u064A\u0644\u00BB \u0639\u0634\u0627\u0646 \u062A\u062A\u062D\u0641\u0638.")}catch(x){sm("\u0645\u0642\u062F\u0631\u062A\u0634 \u0623\u0642\u0631\u0623 \u0627\u0644\u0635\u0648\u0631\u0629: "+(x&&x.name?x.name:x))}};return(0,r.jsxs)("div",{className:"mh-field",children:[(0,r.jsx)("span",{children:"\u0635\u0648\u0631\u0629 \u0627\u0644\u0645\u0646\u062A\u062C (\u0627\u062E\u062A\u064A\u0627\u0631\u064A)"}),v?(0,r.jsx)("img",{src:v,alt:"",style:{width:96,height:96,objectFit:"cover",borderRadius:10,display:"block",marginBottom:8}}):null,(0,r.jsxs)("div",{className:"mh-actions",children:[(0,r.jsx)(kl,{variant:"secondary",compact:!0,onClick:()=>cam.current&&cam.current.click(),children:"\u0635\u0648\u0651\u0631 \u0628\u0627\u0644\u0643\u0627\u0645\u064A\u0631\u0627"}),(0,r.jsx)(kl,{variant:"secondary",compact:!0,onClick:()=>gal.current&&gal.current.click(),children:"\u0627\u062E\u062A\u0627\u0631 \u0645\u0646 \u0627\u0644\u0645\u0639\u0631\u0636"}),v?(0,r.jsx)(kl,{variant:"ghost",compact:!0,onClick:()=>{oc("");sm("")},children:"\u0634\u064A\u0644 \u0627\u0644\u0635\u0648\u0631\u0629"}):null]}),(0,r.jsx)("input",{ref:cam,type:"file",accept:"image/*",capture:"environment",hidden:!0,"data-ph":"cam",onChange:e=>{go(e.target.files&&e.target.files[0]);e.target.value=""}}),(0,r.jsx)("input",{ref:gal,type:"file",accept:"image/*",hidden:!0,"data-ph":"gal",onChange:e=>{go(e.target.files&&e.target.files[0]);e.target.value=""}}),m?(0,r.jsx)(it,{children:m}):null]})}
function xy({
products:l,setProducts:t,sales:a,purchases:u,ready:e}){let n={name:"",cat:ds[0],size:"",color:"",cost:"",price:"",stock:"",img:""},[i,c]=(0,$.useState)(n),[o,v]=(0,$.useState)(
""),[y,b]=(0,$.useState)(""),[m,h]=(0,$.useState)(""),z=f=>f.stock+u.filter(g=>g.pid===f.id).reduce((g,T)=>g+T.qty,0)-a.filter(g=>g.pid===f.id).reduce((g,T)=>g+
T.qty,0),p=()=>{if(!e)return;let f=Aa(i.cost),g=Aa(i.price),T=i.stock.trim()===""?0:Aa(i.stock);if(!i.name.trim()){b("\u0627\u0643\u062A\u0628 \u0627\u0633\u0645 \u0627\u0644\u0645\u0646\u062A\u062C.");
return}if(!(f>=0)){b("\u0627\u0643\u062A\u0628 \u0633\u0639\u0631 \u0627\u0644\u062A\u0643\u0644\u0641\u0629.");return}if(!(g>=0)){b("\u0627\u0643\u062A\u0628 \u0633\u0639\u0631 \u0627\u0644\u0628\u064A\u0639.");
return}if(!(T>=0)){b("\u0627\u0644\u0631\u0635\u064A\u062F \u0627\u0644\u0627\u0641\u062A\u062A\u0627\u062D\u064A \u0645\u0634 \u0635\u062D.");return}o?(t(l.map(
N=>N.id===o?{...N,name:i.name.trim(),cat:i.cat,size:i.size.trim(),color:i.color.trim(),cost:f,price:g,stock:T,img:i.img||""}:N)),b("\u0627\u062A\u062D\u0641\u0638 \u0627\u0644\u062A\u0639\u062F\u064A\u0644.")):
(t([...l,{id:Ki(),name:i.name.trim(),cat:i.cat,size:i.size.trim(),color:i.color.trim(),cost:f,price:g,stock:T,img:i.img||""}]),b("\u0627\u062A\u0636\u0627\u0641 \u0627\u0644\u0645\u0646\u062A\u062C \xAB"+
i.name.trim()+"\xBB.")),c(n),v("")},O=f=>{c({name:f.name,cat:f.cat,size:f.size,color:f.color,cost:String(f.cost),price:String(f.price),stock:String(f.stock),img:f.img||""}),v(
f.id),b("\u0628\u062A\u0639\u062F\u0651\u0644 \xAB"+f.name+"\xBB. \u0627\u0644\u0631\u0635\u064A\u062F \u0627\u0644\u0627\u0641\u062A\u062A\u0627\u062D\u064A \u0647\u0648 \u0627\u0644\u0644\u064A \u0643\u0627\u0646 \u0639\u0644\u064A\u0647 \u0627\u0644\u0645\u062E\u0632\u0648\u0646 \u0623\u0648\u0644 \u0645\u0627 \u0633\u062C\u0644\u062A\u0647 \u0647\u0646\u0627.")},
s=f=>{if(a.some(g=>g.pid===f.id)||u.some(g=>g.pid===f.id)){b("\u0627\u0644\u0645\u0646\u062A\u062C \xAB"+f.name+"\xBB \u0639\u0644\u064A\u0647 \u062D\u0631\u0643\u0629 \u0628\u064A\u0639 \u0623\u0648 \u0634\u0631\u0627\u0621\u060C \u0645\u064A\u0646\u0641\u0639\u0634 \u064A\u062A\u0645\u0633\u062D. \u0639\u062F\u0651\u0644 \u0628\u064A\u0627\u0646\u0627\u062A\u0647 \u0644\u0648 \u062D\u0627\u0628\u0628.");return}t(l.filter(g=>g.id!==f.id)),b("\u0627\u062A\u0645\u0633\u062D \xAB"+f.name+"\xBB.")},d=l.
filter(f=>!m.trim()||(f.name+" "+f.size+" "+f.color+" "+f.cat).includes(m.trim()));return(0,r.jsxs)(r.Fragment,{children:[(0,r.jsxs)(El,{label:o?"\u062A\u0639\u062F\u064A\u0644 \u0645\u0646\u062A\u062C":
"\u0636\u064A\u0641 \u0645\u0646\u062A\u062C \u062C\u062F\u064A\u062F",heading:!0,children:[(0,r.jsx)(tu,{label:"\u0627\u0633\u0645 \u0627\u0644\u0645\u0646\u062A\u062C",
value:i.name,onChange:f=>c({...i,name:f})}),(0,r.jsx)(PhotoPick,{value:i.img,onChange:f=>c(g=>({...g,img:f}))}),(0,r.jsx)(ki,{label:"\u0627\u0644\u0642\u0633\u0645",options:ds.map(f=>({value:f,label:f})),value:i.cat,onChange:f=>c(
{...i,cat:f})}),(0,r.jsxs)("div",{className:"mh-grid",children:[(0,r.jsx)(tu,{label:"\u0627\u0644\u0645\u0642\u0627\u0633",value:i.size,onChange:f=>c({...i,size:f})}),
(0,r.jsx)(tu,{label:"\u0627\u0644\u0644\u0648\u0646",value:i.color,onChange:f=>c({...i,color:f})}),(0,r.jsx)(xa,{label:"\u0633\u0639\u0631 \u0627\u0644\u062A\u0643\u0644\u0641\u0629",
value:i.cost,onChange:f=>c({...i,cost:f})}),(0,r.jsx)(xa,{label:"\u0633\u0639\u0631 \u0627\u0644\u0628\u064A\u0639",value:i.price,onChange:f=>c({...i,price:f})}),
(0,r.jsx)(xa,{label:"\u0627\u0644\u0631\u0635\u064A\u062F \u0627\u0644\u0627\u0641\u062A\u062A\u0627\u062D\u064A",value:i.stock,onChange:f=>c({...i,stock:f})})]}),
(0,r.jsxs)("div",{className:"mh-actions",children:[(0,r.jsx)(kl,{variant:"primary",onClick:p,disabled:!e,children:o?"\u0627\u062D\u0641\u0638 \u0627\u0644\u062A\u0639\u062F\u064A\u0644":
"\u0636\u064A\u0641 \u0627\u0644\u0645\u0646\u062A\u062C"}),o&&(0,r.jsx)(kl,{variant:"ghost",onClick:()=>{v(""),c(n),b("")},children:"\u0625\u0644\u063A\u0627\u0621"})]}),
y&&(0,r.jsx)(it,{children:y})]}),(0,r.jsxs)(El,{label:"\u0627\u0644\u0645\u0646\u062A\u062C\u0627\u062A ("+nt(l.length)+")",heading:!0,children:[(0,r.jsx)(tu,{label:"\u062F\u0648\u0651\u0631 \u0641\u064A \u0627\u0644\u0645\u0646\u062A\u062C\u0627\u062A",value:m,onChange:h}),d.map(f=>{let g=z(f);return(0,r.jsxs)("div",{className:"mh-row",children:[f.img&&(0,r.jsx)("img",{src:f.img,alt:"",style:{width:52,height:52,objectFit:"cover",borderRadius:8,flex:"none",marginInlineEnd:10}}),(0,r.jsxs)("div",{children:[(0,r.jsx)("div",{className:"mh-name",children:f.name}),(0,r.jsx)("div",{className:"mh-detail",children:[f.cat,f.size&&
"\u0645\u0642\u0627\u0633 "+f.size,f.color].filter(Boolean).join(" \xB7 ")}),(0,r.jsxs)("div",{className:"mh-detail",children:["\u062A\u0643\u0644\u0641\u0629 ",
(0,r.jsx)("bdi",{children:Sl(f.cost)})," \xB7 \u0628\u064A\u0639 ",(0,r.jsx)("bdi",{children:Sl(f.price)})]})]}),(0,r.jsxs)("div",{className:"mh-side",children:[
(0,r.jsxs)("span",{className:"mh-value"+(g<=0?" mh-zero":""),children:[(0,r.jsx)("bdi",{children:nt(g)})," \u0642\u0637\u0639\u0629"]}),(0,r.jsx)(kl,{variant:"ghost",compact:!0,onClick:()=>O(f),children:"\u062A\u0639\u062F\u064A\u0644"}),(0,r.jsx)(kl,{variant:"ghost",compact:!0,onClick:()=>s(f),children:"\u062D\u0630\u0641"})]})]},
f.id)}),d.length===0&&(0,r.jsx)(it,{children:"\u0645\u0641\u064A\u0634 \u0645\u0646\u062A\u062C\u0627\u062A \u0645\u0637\u0627\u0628\u0642\u0629."})]})]})}function _y({products:l,purchases:t,setPurchases:a,sales:sx=[],ready:u}){let e=Ji(),[n,i]=(0,$.useState)(""),[c,o]=(0,$.useState)(""),[v,y]=(0,$.useState)(""),[b,m]=(0,$.useState)(e),[h,z]=(0,$.useState)(""),[edP,setEdP]=(0,$.useState)(null),p=l.find(f=>f.id===n),O=f=>{i(f);let g=l.find(T=>T.id===f);g&&y(String(g.cost))},s=()=>{if(!u)return;let f=Aa(c),g=Aa(v);if(!p){z("\u0627\u062E\u062A\u0627\u0631 \u0645\u0646\u062A\u062C \u0627\u0644\u0623\u0648\u0644.");return}if(!(f>0)){z("\u0627\u0644\u0643\u0645\u064A\u0629 \u0644\u0627\u0632\u0645 \u062A\u0643\u0648\u0646 \u0623\u0643\u0628\u0631 \u0645\u0646 \u0635\u0641\u0631.");
return}if(!(g>=0)){z("\u0627\u0643\u062A\u0628 \u062A\u0643\u0644\u0641\u0629 \u0627\u0644\u0642\u0637\u0639\u0629.");return}if(!b){z("\u0627\u0643\u062A\u0628 \u0627\u0644\u062A\u0627\u0631\u064A\u062E.");
return}a([...t,{id:Ki(),d:b,pid:p.id,qty:f,cost:g}]),z("\u0627\u062A\u0633\u062C\u0644\u062A \u0634\u0631\u0627\u0621 "+nt(f)+" \xD7 "+p.name+"\u060C \u0648\u0627\u0644\u0645\u062E\u0632\u0648\u0646 \u0632\u0627\u062F \u062A\u0644\u0642\u0627\u0626\u064A."),o("")},d=t.slice().reverse().slice(0,20);return(0,r.jsxs)(r.Fragment,{children:[(0,r.jsx)(El,{label:"\u0633\u062C\u0651\u0644 \u0634\u0631\u0627\u0621 \u062C\u062F\u064A\u062F",
heading:!0,children:l.length===0?(0,r.jsx)(le,{title:"\u0645\u0641\u064A\u0634 \u0645\u0646\u062A\u062C\u0627\u062A",tone:"warning",children:"\u0636\u064A\u0641 \u0645\u0646\u062A\u062C\u0627\u062A\u0643 \u0645\u0646 \u062A\u0628\u0648\u064A\u0628 \xAB\u0645\u062E\u0632\u0648\u0646\xBB \u0627\u0644\u0623\u0648\u0644."}):(0,r.jsxs)(r.Fragment,{children:[(0,r.jsxs)("label",{className:"mh-field",
children:[(0,r.jsx)("span",{children:"\u0627\u0644\u0645\u0646\u062A\u062C"}),(0,r.jsxs)("select",{value:n,onChange:f=>O(f.target.value),children:[(0,r.jsx)("option",{value:"",children:"\u0627\u062E\u062A\u0627\u0631 \u0645\u0646\u062A\u062C\u2026"}),l.map(f=>(0,r.jsxs)("option",{value:f.id,children:[f.name,f.size?" \u2014 \u0645\u0642\u0627\u0633 "+f.size:"",f.color?" \u2014 "+f.color:""]},f.id))]})]}),(0,r.jsxs)("div",{className:"mh-grid",children:[(0,r.jsx)(xa,{label:"\u0627\u0644\u0643\u0645\u064A\u0629",
value:c,onChange:o}),(0,r.jsx)(xa,{label:"\u062A\u0643\u0644\u0641\u0629 \u0627\u0644\u0642\u0637\u0639\u0629",value:v,onChange:y}),(0,r.jsxs)("label",{className:"mh-field",children:[(0,r.jsx)("span",{children:"\u0627\u0644\u062A\u0627\u0631\u064A\u062E"}),(0,r.jsx)("input",{dir:"ltr",type:"date",value:b,onChange:f=>m(f.target.
value)})]})]}),(0,r.jsx)(kl,{variant:"primary",onClick:s,disabled:!u,children:"\u0633\u062C\u0651\u0644 \u0627\u0644\u0634\u0631\u0627\u0621"}),h&&(0,r.jsx)(it,
{children:h})]})}),d.length>0&&(0,r.jsx)(El,{label:"\u0622\u062E\u0631 \u0627\u0644\u0645\u0634\u062A\u0631\u064A\u0627\u062A",heading:!0,children:d.map(f=>{let g=l.find(T=>T.id===f.pid);if(edP===f.id)return(0,r.jsx)(MhEdit,{fields:[{label:"الكمية",value:f.qty},{label:"تكلفة القطعة",value:f.cost},{label:"التاريخ",value:f.d,date:1}],onSave:v=>{let q=Aa(v[0]),c2=Aa(v[1]);if(!(q>0))return"الكمية لازم تكون أكبر من صفر.";if(!(c2>=0))return"اكتب تكلفة القطعة.";if(!v[2])return"اكتب التاريخ.";if((g?Number(g.stock)||0:0)+t.filter(T=>T.pid===f.pid&&T.id!==f.id).reduce((s0,T)=>s0+T.qty,0)+q-sx.filter(T=>T.pid===f.pid).reduce((s0,T)=>s0+T.qty,0)<0)return"التعديل ده هيخلي المخزون بالسالب.";a(t.map(T=>T.id===f.id?{...T,qty:q,cost:c2,d:v[2]}:T));z("اتعدّلت الشراء.");setEdP(null)},onCancel:()=>setEdP(null)},f.id);return(0,r.jsxs)("div",{className:"mh-row",children:[(0,r.jsxs)("div",{children:[(0,r.jsx)("div",{className:"mh-name",children:g?g.name:"\u0645\u0646\u062A\u062C \u0645\u062D\u0630\u0648\u0641"}),(0,r.jsxs)("div",{className:"mh-detail",children:[(0,r.jsx)("bdi",{children:wo(f.d)})," \xB7 ",(0,r.jsx)("bdi",{children:nt(f.qty)})," \xD7 ",(0,r.jsx)("bdi",{children:Sl(f.cost)})]})]}),(0,r.jsxs)("div",{className:"mh-side",children:[(0,r.jsx)("span",{className:"mh-value",children:(0,r.jsx)("bdi",{children:Sl(f.qty*f.cost)})}),(0,r.jsx)(kl,{variant:"ghost",compact:!0,onClick:()=>setEdP(f.id),children:"تعديل"}),(0,r.jsx)(kl,{variant:"ghost",compact:!0,onClick:()=>a(t.filter(T=>T.id!==f.id)),children:"\u062D\u0630\u0641"})]})]},
f.id)})})]})}function Dy({expenses:l,setExpenses:t,ready:a}){let u=Ji(),[e,n]=(0,$.useState)(""),[i,c]=(0,$.useState)(ms[0]),[o,v]=(0,$.useState)(""),[y,b]=(0,$.useState)(
u),[m,h]=(0,$.useState)(""),[edE,setEdE]=(0,$.useState)(null),z=un(u),p=l.filter(d=>un(d.d)===z),O=p.reduce((d,f)=>d+f.amount,0),s=()=>{if(!a)return;let d=Aa(e);if(!(d>0)){h("\u0627\u0643\u062A\u0628 \u0627\u0644\u0645\u0628\u0644\u063A.");
return}if(!y){h("\u0627\u0643\u062A\u0628 \u0627\u0644\u062A\u0627\u0631\u064A\u062E.");return}t([...l,{id:Ki(),d:y,amount:d,cat:i,note:o.trim()}]),h("\u0627\u062A\u0633\u062C\u0644 \u0645\u0635\u0631\u0648\u0641 "+Sl(d)+" ("+i+")."),n(""),v("")};return(0,r.jsxs)(r.Fragment,{children:[(0,r.jsxs)(El,{label:"\u0633\u062C\u0651\u0644 \u0645\u0635\u0631\u0648\u0641",
heading:!0,children:[(0,r.jsx)(xa,{label:"\u0627\u0644\u0645\u0628\u0644\u063A",value:e,onChange:n}),(0,r.jsx)(ki,{label:"\u0627\u0644\u0646\u0648\u0639",options:ms.
map(d=>({value:d,label:d})),value:i,onChange:c}),(0,r.jsxs)("div",{className:"mh-grid",children:[(0,r.jsx)(tu,{label:"\u0645\u0644\u0627\u062D\u0638\u0629 (\u0627\u062E\u062A\u064A\u0627\u0631\u064A)",
value:o,onChange:v}),(0,r.jsxs)("label",{className:"mh-field",children:[(0,r.jsx)("span",{children:"\u0627\u0644\u062A\u0627\u0631\u064A\u062E"}),(0,r.jsx)("input",{dir:"ltr",type:"date",value:y,onChange:d=>b(d.target.value)})]})]}),(0,r.jsx)(kl,{variant:"primary",onClick:s,disabled:!a,children:"\u0633\u062C\u0651\u0644 \u0627\u0644\u0645\u0635\u0631\u0648\u0641"}),
m&&(0,r.jsx)(it,{children:m})]}),(0,r.jsxs)(El,{label:"\u0645\u0635\u0631\u0648\u0641\u0627\u062A \u0627\u0644\u0634\u0647\u0631 ("+Sl(O)+")",heading:!0,children:[
p.length===0&&(0,r.jsx)(it,{children:"\u0645\u0641\u064A\u0634 \u0645\u0635\u0631\u0648\u0641\u0627\u062A \u0645\u0633\u062C\u0644\u0629 \u0627\u0644\u0634\u0647\u0631 \u062F\u0647."}),
p.slice().reverse().map(d=>edE===d.id?(0,r.jsx)(MhEdit,{fields:[{label:"المبلغ",value:d.amount},{label:"النوع",value:d.cat,options:ms},{label:"ملاحظة (اختياري)",value:d.note||"",text:1},{label:"التاريخ",value:d.d,date:1}],onSave:v=>{let am=Aa(v[0]);if(!(am>0))return"اكتب المبلغ.";if(!v[3])return"اكتب التاريخ.";t(l.map(x=>x.id===d.id?{...x,amount:am,cat:v[1],note:v[2].trim(),d:v[3]}:x));h("اتعدّل المصروف.");setEdE(null)},onCancel:()=>setEdE(null)},d.id):(0,r.jsxs)("div",{className:"mh-row",children:[(0,r.jsxs)("div",{children:[(0,r.jsx)("div",{className:"mh-name",children:d.cat}),(0,r.jsxs)(
"div",{className:"mh-detail",children:[(0,r.jsx)("bdi",{children:wo(d.d)}),d.note?" \xB7 "+d.note:""]})]}),(0,r.jsxs)("div",{className:"mh-side",children:[(0,r.jsx)(
"span",{className:"mh-value",children:(0,r.jsx)("bdi",{children:Sl(d.amount)})}),(0,r.jsx)(kl,{variant:"ghost",compact:!0,onClick:()=>setEdE(d.id),children:"تعديل"}),(0,r.jsx)(kl,{variant:"ghost",compact:!0,onClick:()=>t(l.filter(f=>f.id!==d.id)),
children:"\u062D\u0630\u0641"})]})]},d.id))]})]})}function My({products:l,sales:t,purchases:a,expenses:u,setAll:e,ready:n}){let[i,c]=(0,$.useState)(""),[o,v]=(0,$.useState)(
""),__full=JSON.stringify({products:l,sales:t,purchases:a,expenses:u}),__big=__full.length>15e5,y=__big?JSON.stringify({products:l.map(p=>{let{img:_i,...q}=p;return q}),sales:t,purchases:a,expenses:u}):__full;return(0,r.jsxs)(r.Fragment,{children:[(0,r.jsxs)(El,{label:"\u0646\u0633\u062E\u0629 \u0627\u062D\u062A\u064A\u0627\u0637\u064A\u0629",
heading:!0,children:[(0,r.jsx)(it,{children:"\u0628\u064A\u0627\u0646\u0627\u062A\u0643 \u0645\u062A\u062E\u0632\u0646\u0629 \u0639\u0644\u0649 \u062C\u0647\u0627\u0632\u0643 \u0628\u0633. \u0627\u0639\u0645\u0644 \u0646\u0633\u062E\u0629 \u0627\u062D\u062A\u064A\u0627\u0637\u064A\u0629 \u0643\u0644 \u0641\u062A\u0631\u0629\u060C \u062E\u0635\u0648\u0635\u064B\u0627 \u0642\u0628\u0644 \u0645\u0627 \u062A\u0645\u0633\u062D \u0628\u064A\u0627\u0646\u0627\u062A \u0627\u0644\u0645\u062A\u0635\u0641\u062D \u0623\u0648 \u062A\u063A\u064A\u0651\u0631 \u062C\u0647\u0627\u0632\u0643."}),
__big&&(0,r.jsx)(it,{children:"\u0627\u0644\u0635\u0648\u0631 \u0645\u0634 \u062F\u0627\u062E\u0644\u0629 \u0641\u064A \u0627\u0644\u0646\u0633\u062E\u0629 \u062F\u064A \u0644\u0623\u0646 \u062D\u062C\u0645\u0647\u0627 \u0643\u0628\u064A\u0631. \u0635\u0648\u0631 \u0627\u0644\u0645\u0646\u062A\u062C\u0627\u062A \u0641\u0627\u0636\u0644\u0629 \u0639\u0644\u0649 \u0627\u0644\u062C\u0647\u0627\u0632\u060C \u0628\u0633 \u0627\u0644\u0646\u0633\u062E\u0629 \u062F\u064A \u0645\u0646 \u063A\u064A\u0631 \u0635\u0648\u0631."}),(0,r.jsx)(a0,{text:y,label:"\u0627\u0646\u0633\u062E \u0643\u0644 \u0627\u0644\u0628\u064A\u0627\u0646\u0627\u062A"})]}),(0,r.jsxs)(El,{label:"\u0627\u0633\u062A\u0631\u062C\u0627\u0639 \u0646\u0633\u062E\u0629",
heading:!0,children:[(0,r.jsxs)("label",{className:"mh-field",children:[(0,r.jsx)("span",{children:"\u0627\u0644\u0632\u0642 \u0627\u0644\u0646\u0633\u062E\u0629 \u0627\u0644\u0627\u062D\u062A\u064A\u0627\u0637\u064A\u0629 \u0647\u0646\u0627"}),
(0,r.jsx)("textarea",{rows:5,value:i,onChange:m=>c(m.target.value)})]}),(0,r.jsx)(kl,{variant:"secondary",onClick:()=>{if(n)try{let m=JSON.parse(i);if(!Array.isArray(
m.products)||!Array.isArray(m.sales)||!Array.isArray(m.purchases)||!Array.isArray(m.expenses))throw new Error("bad");e({products:m.products.map(p=>{if(p&&p.img)return p;let o=l.find(x=>x.id===(p&&p.id));return o&&o.img?{...p,img:o.img}:p}),sales:m.sales,purchases:m.
purchases,expenses:m.expenses}),v("\u0627\u062A\u0631\u062C\u0639\u062A \u0627\u0644\u0646\u0633\u062E\u0629 \u0627\u0644\u0627\u062D\u062A\u064A\u0627\u0637\u064A\u0629 \u0628\u0646\u062C\u0627\u062D."),
c("")}catch{v("\u0627\u0644\u0646\u0635 \u0627\u0644\u0644\u064A \u0644\u0632\u0642\u062A\u0647 \u0645\u0634 \u0646\u0633\u062E\u0629 \u0627\u062D\u062A\u064A\u0627\u0637\u064A\u0629 \u0635\u062D\u064A\u062D\u0629.")}},
disabled:!n||!i.trim(),children:"\u0627\u0633\u062A\u0631\u062C\u0639 \u0627\u0644\u0646\u0633\u062E\u0629"}),o&&(0,r.jsx)(it,{children:o})]})]})}function vs(){
let[l,t,a]=Pu("products.v1",[]),[u,e,n]=Pu("sales.v1",[]),[i,c,o]=Pu("purchases.v1",[]),[v,y,b]=Pu("expenses.v1",[]),m=a.ready&&n.ready&&o.ready&&b.ready,h=[...new Set(
[a,n,o,b].map(p=>p.message).filter(Boolean))].join(" ");return(0,r.jsxs)(r.Fragment,{children:[(0,r.jsxs)("nav",{className:"file-nav","aria-label":"\u0623\u0642\u0633\u0627\u0645 \u0627\u0644\u062A\u0637\u0628\u064A\u0642",children:[(0,r.jsx)(ht,{to:"/",end:!0,children:"\u0627\u0644\u0631\u0626\u064A\u0633\u064A\u0629"}),(0,r.jsx)(ht,{to:"/sell",children:"\u0628\u064A\u0639"}),
(0,r.jsx)(ht,{to:"/inventory",children:"\u0645\u062E\u0632\u0648\u0646"}),(0,r.jsx)(ht,{to:"/purchases",children:"\u0645\u0634\u062A\u0631\u064A\u0627\u062A"}),
(0,r.jsx)(ht,{to:"/expenses",children:"\u0645\u0635\u0631\u0648\u0641\u0627\u062A"}),(0,r.jsx)(ht,{to:"/backup",children:"\u0646\u0633\u062E \u0627\u062D\u062A\u064A\u0627\u0637\u064A"})]}),
h&&(0,r.jsx)(it,{children:h}),(0,r.jsxs)(en,{children:[(0,r.jsx)(gt,{path:"/",element:(0,r.jsx)(Oy,{products:l,sales:u,purchases:i,expenses:v})}),(0,r.jsx)(gt,{
path:"/sell",element:(0,r.jsx)(Ay,{products:l,sales:u,setSales:e,purchases:i,ready:m})}),(0,r.jsx)(gt,{path:"/inventory",element:(0,r.jsx)(xy,{products:l,setProducts:t,
sales:u,purchases:i,ready:m})}),(0,r.jsx)(gt,{path:"/purchases",element:(0,r.jsx)(_y,{products:l,purchases:i,setPurchases:c,sales:u,ready:m})}),(0,r.jsx)(gt,{path:"/expenses",element:(0,r.jsx)(Dy,{expenses:v,setExpenses:y,ready:m})}),(0,r.jsx)(gt,{path:"/backup",element:(0,r.jsx)(My,{products:l,sales:u,purchases:i,expenses:v,setAll:p=>{
t(p.products),e(p.sales),c(p.purchases),y(p.expenses)},ready:m})})]})]})}var Dl=st(lu()),Uy=ko.default.lazy(()=>import("./chunk-QJRGRNMH.js").then(l=>({default:l.HomeApp})));function ss(){return(0,Dl.jsxs)($o,{lang:"ar",dir:"rtl",children:[(0,Dl.jsx)(Io,{title:"\u0645\u062D\u0644\u0651\u064A \u0648\u0641\u0644\u0648\u0633\u064A",intro:"\u0625\u062F\u0627\u0631\u0629 \u0627\u0644\u0645\u062D\u0644 \u0648\u0645\u0635\u0627\u0631\u064A\u0641 \u0627\u0644\u0628\u064A\u062A \u0648\u0627\u0633\u062A\u062B\u0645\u0627\u0631\u0627\u062A\u0643 \u0641\u064A \u062A\u0637\u0628\u064A\u0642 \u0648\u0627\u062D\u062F. \u0628\u064A\u0627\u0646\u0627\u062A \u0643\u0644 \u0642\u0633\u0645 \u0645\u0646\u0641\u0635\u0644\u0629\u060C \u0648\u0643\u0644 \u062D\u0627\u062C\u0629 \u0628\u062A\u062A\u062E\u0632\u0646 \u0639\u0644\u0649 \u062C\u0647\u0627\u0632\u0643 \u0628\u0633."}),
(0,Dl.jsxs)("nav",{className:"wh-sections","aria-label":"\u0623\u0642\u0633\u0627\u0645 \u0627\u0644\u062A\u0637\u0628\u064A\u0642",children:[(0,Dl.jsx)(ht,{to:"/",end:!0,children:"\u0627\u0644\u0645\u062D\u0644"}),(0,Dl.jsx)(ht,{to:"/home",children:"\u0627\u0644\u0628\u064A\u062A"})]}),(0,Dl.jsxs)(en,{children:[(0,Dl.jsx)(
gt,{path:"/home/*",element:(0,Dl.jsx)(ko.default.Suspense,{fallback:(0,Dl.jsx)("p",{className:"file-caption",children:"\u0627\u0633\u062A\u0646\u0649 \u0644\u062D\u0638\u0629..."}),
children:(0,Dl.jsx)(Uy,{})})}),(0,Dl.jsx)(gt,{path:"/*",element:(0,Dl.jsx)(vs,{})})]}),(0,Dl.jsx)(Po,{children:"\u0627\u0644\u0628\u064A\u0627\u0646\u0627\u062A \u062F\u064A \u0639\u0644\u0649 \u062C\u0647\u0627\u0632\u0643 \u0628\u0633 \u0648\u0645\u0634 \u0628\u062A\u062A\u0634\u0627\u0631\u0643 \u0645\u0639 \u062D\u062F. \u0643\u0644 \u0642\u0633\u0645 \u0644\u0647 \u0646\u0633\u062E\u0629 \u0627\u062D\u062A\u064A\u0627\u0637\u064A\u0629 \u0644\u0648\u062D\u062F\u0647 \u0641\u064A \u062A\u0628\u0648\u064A\u0628 \xAB\u0646\u0633\u062E \u0627\u062D\u062A\u064A\u0627\u0637\u064A\xBB \u0628\u062A\u0627\u0639\u0647."})]})}var Y=st(lu()),Fo="mahalli.lock.v1",Cy=new TextEncoder;async function gs(l){let t=await crypto.subtle.digest("SHA-256",Cy.encode(l));return Array.from(new Uint8Array(
t)).map(a=>a.toString(16).padStart(2,"0")).join("")}function Hy(){try{let l=localStorage.getItem(Fo);return l?JSON.parse(l):null}catch{return null}}function hs({
onDigit:l,onBack:t,value:a}){let u=["1","2","3","4","5","6","7","8","9","","0","\u232B"];return(0,Y.jsxs)("div",{className:"lock-padwrap",children:[(0,Y.jsx)("div",{className:"lock-dots","aria-label":a.length+" \u0623\u0631\u0642\u0627\u0645",children:[0,1,2,3,4,5,6,7].map(e=>(0,Y.jsx)("span",{className:e<a.length?"lock-dot on":"lock-dot",style:{display:e<Math.max(4,a.length)?"inline-block":"none"}},e))}),(0,Y.jsx)("div",{className:"lock-pad",children:u.map((e,n)=>e===""?(0,Y.jsx)(
"span",{},n):(0,Y.jsx)("button",{type:"button",className:"lock-key",onClick:()=>e==="\u232B"?t():l(e),children:e},n))})]})}function Ry(){let[l,t]=(0,Ut.useState)(
"loading"),[a,u]=(0,Ut.useState)("enter"),[e,n]=(0,Ut.useState)(""),[i,c]=(0,Ut.useState)(""),[o,v]=(0,Ut.useState)(""),[y,b]=(0,Ut.useState)(!1),[m,h]=(0,Ut.useState)(
!1);(0,Ut.useEffect)(()=>{let f=Hy();t(f),u(f?"enter":"create")},[]);let z=async(f,g)=>{await gs(g.salt+":"+f)===g.hash?b(!0):(v("\u0627\u0644\u0631\u0642\u0645 \u063A\u0644\u0637\u060C \u062C\u0631\u0651\u0628 \u062A\u0627\u0646\u064A"),
n(""))},p=f=>{if(v(""),e.length>=8)return;let g=e+f;if(n(g),a==="enter"&&l&&l!=="loading"&&g.length>=4)z(g,l);else if(a==="create"&&g.length===4)c(g),n(""),u("confirm");else if(a==="confirm"&&g.length===4)if(g===i){let T=Math.random().toString(36).slice(2)+Date.now().toString(36);gs(T+":"+g).then(N=>{localStorage.setItem(
Fo,JSON.stringify({salt:T,hash:N})),b(!0)})}else v("\u0627\u0644\u0631\u0642\u0645\u064A\u0646 \u0645\u0634 \u0632\u064A \u0628\u0639\u0636\u060C \u0627\u0628\u062F\u0623 \u0645\u0646 \u0627\u0644\u0623\u0648\u0644"),
n(""),c(""),u("create")},O=()=>n(f=>f.slice(0,-1));return y?(0,Y.jsx)(Wo,{children:(0,Y.jsx)(ss,{})}):l==="loading"?(0,Y.jsx)("div",{className:"lock-screen",dir:"rtl",lang:"ar",children:(0,Y.jsx)("div",{className:"lock-box",children:"..."})}):(0,Y.jsx)("div",{className:"lock-screen",dir:"rtl",lang:"ar",children:(0,Y.jsxs)(
"div",{className:"lock-box",children:[(0,Y.jsx)("div",{className:"lock-logo","aria-hidden":!0,children:"\u{1F3EA}"}),(0,Y.jsx)("h1",{className:"lock-title",children:a===
"enter"?"\u0645\u062D\u0644\u0651\u064A \u0648\u0641\u0644\u0648\u0633\u064A":"\u0627\u0639\u0645\u0644 \u0631\u0642\u0645 \u0633\u0631\u064A"}),(0,Y.jsx)("p",{
className:"lock-sub",children:a==="enter"?"\u0627\u0643\u062A\u0628 \u0627\u0644\u0631\u0642\u0645 \u0627\u0644\u0633\u0631\u064A \u0639\u0634\u0627\u0646 \u062A\u0641\u062A\u062D":
a==="create"?"\u0627\u062E\u062A\u0627\u0631 \u0631\u0642\u0645 \u0633\u0631\u064A \u0645\u0646 \u0664 \u0623\u0631\u0642\u0627\u0645 \u064A\u0641\u062A\u062D \u0627\u0644\u062A\u0637\u0628\u064A\u0642":
"\u0627\u0643\u062A\u0628 \u0646\u0641\u0633 \u0627\u0644\u0631\u0642\u0645 \u062A\u0627\u0646\u064A \u0644\u0644\u062A\u0623\u0643\u064A\u062F"}),a==="enter"?(0,Y.jsxs)(
Y.Fragment,{children:[(0,Y.jsx)(hs,{onDigit:p,onBack:O,value:e}),(0,Y.jsx)("div",{className:"lock-alt",children:m?(0,Y.jsxs)(Y.Fragment,{children:[(0,Y.jsx)("span",{children:"\u0647\u0646\u0634\u064A\u0644 \u0627\u0644\u0642\u0641\u0644 \u0648\u062A\u0639\u0645\u0644 \u0631\u0642\u0645 \u062C\u062F\u064A\u062F\u060C \u0628\u064A\u0627\u0646\u0627\u062A\u0643 \u0647\u062A\u0641\u0636\u0644 \u0632\u064A \u0645\u0627 \u0647\u064A."}),
(0,Y.jsx)("button",{type:"button",className:"file-btn file-btn-ghost file-btn-compact",onClick:()=>{localStorage.removeItem(Fo),t(null),u("create"),n(""),v(""),
h(!1)},children:"\u0623\u0643\u064A\u062F\u060C \u0634\u064A\u0644 \u0627\u0644\u0642\u0641\u0644"}),(0,Y.jsx)("button",{type:"button",className:"file-btn file-btn-ghost file-btn-compact",onClick:()=>h(!1),children:"\u0631\u062C\u0648\u0639"})]}):(0,Y.jsx)("button",{type:"button",className:"file-btn file-btn-ghost file-btn-compact",onClick:()=>h(!0),children:"\u0646\u0633\u064A\u062A \u0627\u0644\u0631\u0642\u0645\u061F"})})]}):(0,Y.jsx)(hs,{onDigit:p,onBack:O,value:e}),o?(0,Y.jsx)(
"p",{className:"lock-err",role:"alert",children:o}):null]})})}(0,ys.createRoot)(document.getElementById("root")).render((0,Y.jsx)(Ry,{}));
/*! Bundled license information:

scheduler/cjs/scheduler.production.js:
  (**
   * @license React
   * scheduler.production.js
   *
   * Copyright (c) Meta Platforms, Inc. and affiliates.
   *
   * This source code is licensed under the MIT license found in the
   * LICENSE file in the root directory of this source tree.
   *)

react-dom/cjs/react-dom.production.js:
  (**
   * @license React
   * react-dom.production.js
   *
   * Copyright (c) Meta Platforms, Inc. and affiliates.
   *
   * This source code is licensed under the MIT license found in the
   * LICENSE file in the root directory of this source tree.
   *)

react-dom/cjs/react-dom-client.production.js:
  (**
   * @license React
   * react-dom-client.production.js
   *
   * Copyright (c) Meta Platforms, Inc. and affiliates.
   *
   * This source code is licensed under the MIT license found in the
   * LICENSE file in the root directory of this source tree.
   *)
*/
