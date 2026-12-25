const DIAGRAMS = {
p0: `flowchart LR
  DI["Digital Identity<br/>identifiers · credentials · attributes"]
  subgraph AAA["The Triple AAA"]
    direction TB
    AN["Authentication<br/>prove who you are"] --> AZ["Authorization<br/>RBAC · ABAC"] --> AC["Accounting<br/>log every action"]
  end
  IAM(("IAM"))
  LC["Lifecycle<br/>Joiner · Mover · Leaver"]
  AM["Access Management<br/>SSO · MFA"]
  IGA["Governance · IGA<br/>Access Reviews · SoD"]
  DI --> AAA
  AAA --> IAM
  IAM --> LC
  IAM --> AM
  IAM --> IGA
  class DI hi
  class IAM kz
  classDef hi fill:#eef0ff,stroke:#7c82f0,stroke-width:1.5px,color:#141416
  classDef kz fill:#ffffff,stroke:#6d72ff,stroke-width:3px,color:#141416,font-weight:700`,
p1: `flowchart TB
  HR[("HR system")]
  J(["Joiner<br/>provision"])
  U["Active use<br/>SSO · MFA · AuthZ"]
  M(["Mover<br/>add new · revoke old"])
  R["Recertify<br/>access reviews"]
  L(["Leaver<br/>de-provision"])
  X["Retired<br/>archived for audit"]
  HR -.->|trigger| J
  J --> U
  U <-->|role change| M
  U <-->|periodic| R
  U -->|exit| L
  L --> X
  class J,M,L hi
  class HR kz
  classDef hi fill:#eef0ff,stroke:#7c82f0,stroke-width:1.5px,color:#141416
  classDef kz fill:#ffffff,stroke:#6d72ff,stroke-width:2.5px,color:#141416`,
p2: `---
config:
  flowchart:
    wrappingWidth: 400
---
flowchart TB
  HR[("HR System<br/>source of truth")]
  IAM{{"IAM Platform<br/>connectors · rules"}}
  AD["Active Directory"]
  EM["Email"]
  CRM["CRM"]
  HR ==>|"Joiner&nbsp;•&nbsp;Mover&nbsp;•&nbsp;Leaver"| IAM
  IAM ==>|"SCIM · API"| AD
  IAM ==> EM
  IAM ==> CRM
  AD -.->|"manual edit reverted"| IAM
  class HR kz
  class IAM hi
  classDef hi fill:#eef0ff,stroke:#7c82f0,stroke-width:1.5px,color:#141416
  classDef kz fill:#ffffff,stroke:#6d72ff,stroke-width:3px,color:#141416,font-weight:700`,
p3: `flowchart TB
  U(["User"])
  SSO["SSO + MFA<br/>one strong login"]
  CA{"Conditional Access<br/>Zero Trust check"}
  X["Block"]
  STD["Standard access<br/>least privilege"]
  PIM["PIM · just-in-time<br/>admin for 2h"]
  RES[("Resources<br/>on-premise · cloud")]
  U --> SSO --> CA
  CA -->|risky| X
  CA -->|trusted| STD
  CA -->|admin task| PIM
  STD --> RES
  PIM --> RES
  class CA kz
  class X mbad
  class STD,PIM hi
  classDef kz fill:#ffffff,stroke:#6d72ff,stroke-width:3px,color:#141416,font-weight:700
  classDef hi fill:#eef0ff,stroke:#7c82f0,stroke-width:1.5px,color:#141416
  classDef mbad fill:#fdf3f1,stroke:#e0a093,stroke-width:1.5px,color:#a84a3b`
};

const deck = document.getElementById('deck');
const slides = [...document.querySelectorAll('.slide')];
let cur = 0;

slides.forEach(s => s.querySelectorAll('.r').forEach((el, i) => el.style.setProperty('--i', i)));

function fit(){ const s = Math.min(innerWidth/1600, innerHeight/900); deck.style.transform = `scale(${s})`; }
addEventListener('resize', fit); fit();

function go(n){
  n = Math.max(0, Math.min(slides.length - 1, n));
  slides[cur].classList.remove('active');
  cur = n;
  slides[cur].classList.add('active');
  document.getElementById('counter').textContent = String(cur+1).padStart(2,'0') + ' / ' + String(slides.length).padStart(2,'0');
  document.getElementById('partLabel').textContent = slides[cur].dataset.part;
  document.getElementById('bar').style.width = ((cur+1)/slides.length*100) + '%';
  try { history.replaceState(null, '', '#' + (cur+1)); } catch(e) {}
}
function fullscreen(){ if (!document.fullscreenElement) document.documentElement.requestFullscreen?.(); else document.exitFullscreen?.(); }

addEventListener('keydown', e => {
  if (['ArrowRight','PageDown',' ','Enter'].includes(e.key)) { e.preventDefault(); go(cur+1); }
  else if (['ArrowLeft','PageUp','Backspace'].includes(e.key)) { e.preventDefault(); go(cur-1); }
  else if (e.key === 'Home') go(0);
  else if (e.key === 'End') go(slides.length-1);
  else if (e.key === 'f' || e.key === 'F') fullscreen();
});
document.getElementById('next').onclick = () => go(cur+1);
document.getElementById('prev').onclick = () => go(cur-1);
document.getElementById('fs').onclick = fullscreen;
let tx = null;
addEventListener('touchstart', e => tx = e.touches[0].clientX, {passive:true});
addEventListener('touchend', e => { if (tx === null) return; const d = e.changedTouches[0].clientX - tx; if (Math.abs(d) > 50) go(cur + (d < 0 ? 1 : -1)); tx = null; });

const start = parseInt(location.hash.slice(1), 10);
go(Number.isFinite(start) ? start - 1 : 0);

try { lucide.createIcons(); } catch(e) {}

(async () => {
  if (!window.mermaid) { document.querySelectorAll('.mmd').forEach(el => el.innerHTML = '<span class="mmd-fallback">Diagram needs an internet connection (Mermaid.js).</span>'); return; }
  mermaid.initialize({
    startOnLoad:false, theme:'base', securityLevel:'loose',
    themeVariables:{
      fontFamily:'JetBrains Mono, ui-monospace, monospace', fontSize:'18px',
      primaryColor:'#ffffff', primaryBorderColor:'#cfcfd8', primaryTextColor:'#141416',
      secondaryColor:'#f6f6f8', tertiaryColor:'#fafafb', lineColor:'#a3a3ad',
      clusterBkg:'rgba(246,246,251,0.7)', clusterBorder:'#d2d2d9', edgeLabelBackground:'#ffffff', titleColor:'#73737c'
    },
    flowchart:{ curve:'basis', htmlLabels:true, padding:18, nodeSpacing:46, rankSpacing:58, useMaxWidth:true }
  });
  try { await document.fonts.ready; } catch(e) {}
  let k = 0;
  for (const el of document.querySelectorAll('.mmd')) {
    try { const { svg } = await mermaid.render('mmd' + (k++), DIAGRAMS[el.dataset.diagram]); el.innerHTML = svg; }
    catch(err) { el.innerHTML = '<span class="mmd-fallback">Diagram failed to render.</span>'; console.error(err); }
  }
})();
