// Diagram artwork. Coordinates use a shared 200 x 126 frame.
const shapes = `
<g id="dwn-depot">
<path fill="var(--face)" d="M21 45 100 12l79 33v60H21z"/>
<path d="M17 45 100 9l83 36-3 7-80-35-80 35z" fill="var(--paint)"/>
<path d="M45 105V53h110v52M45 59h110M45 65h110"/>
<path d="M89 32h22v10H89z" fill="var(--ac)" stroke="none"/>
<path d="M12 106h176"/>
</g>
<g id="dwn-box" stroke="var(--ac)"><rect width="38" height="30" rx="2" fill="var(--paint)"/><path d="M14 0v10h10V0M6 24h9"/></g>
<g id="dwn-ok"><circle r="15" fill="var(--ok)" stroke="none"/><path d="M-7 0l5 5L7-6" fill="none" stroke="var(--background)" stroke-width="3"/></g>
<g id="dwn-screen">
<rect x="20" y="18" width="155" height="88" rx="8" fill="var(--face)"/>
<rect x="23" y="15" width="155" height="88" rx="8"/>
<path d="M23 32h155M33 24h1m6 0h1m6 0h1" stroke-width="2"/>
</g>
`
const drawings = {
  origin: '<use href="#dwn-depot"/><use href="#dwn-box" x="81" y="75"/>',
  transit: '<path d="M20 106h161M6 58h20M14 71h12M2 84h24"/><path d="M34 28h97v62H34z"/><path d="M131 46h27l20 24v20h-47z" fill="var(--paint)"/><path d="M140 54h15l12 15h-27z"/><use href="#dwn-box" x="63" y="47"/><path d="M34 84h97"/><circle cx="60" cy="94" r="12" fill="var(--face)"/><circle cx="149" cy="94" r="12" fill="var(--face)"/><circle cx="60" cy="94" r="4"/><circle cx="149" cy="94" r="4"/>',
  arrival: '<use href="#dwn-depot"/><use href="#dwn-box" x="81" y="75"/><use href="#dwn-ok" x="157" y="46"/>',
  call: '<rect x="65" y="7" width="69" height="111" rx="11" fill="var(--face)"/><rect x="69" y="11" width="61" height="103" rx="8"/><path d="M92 17h15M92 108h15"/><path d="M80 59v7m8-17v27m8-40v53m8-45v37m8-28v20m8-16v10" stroke="var(--ac)" stroke-width="4"/>',
  draft: '<use href="#dwn-screen"/><path d="M38 47h31m-31 20h20M38 87h26"/><path d="M79 40h85v13H79zM79 60h65v13H79zM79 80h74v13H79z" fill="var(--paint)" stroke="var(--ac)"/>',
  booking: '<rect x="35" y="20" width="130" height="87" rx="6"/><path d="M35 43h130m-104-23v87m26-87v87m26-87v87m26-87v87M35 64h130M35 86h130" stroke="var(--border)"/><path d="M35 42V20h130v22z" fill="var(--paint)"/><path d="M58 14v13m84-13v13" stroke-width="4"/><rect x="89" y="66" width="48" height="18" rx="3" fill="var(--ac)" stroke="none"/><use href="#dwn-ok" x="153" y="90"/>',
  chats: '<use href="#dwn-screen" transform="translate(-12 -4) scale(.9)"/><use href="#dwn-screen" transform="translate(25 17) scale(.9)"/><path d="M60 60h62m-62 8h42m-42 22h82" stroke-width="3"/><path d="M120 78h50" stroke="var(--ac)" stroke-width="6"/>',
  sticker: '<path d="M50 14h103v77l-20 20H50z" fill="var(--paint)"/><path d="M133 111V91h20"/><path d="M64 30h44m-24 18h47m-47 20h47m-47 20h32" stroke-width="3"/><path d="M63 43h10v10H63zM63 63h10v10H63zM63 83h10v10H63z"/><path d="M56 59h83v18H56z" fill="none" stroke="var(--ac)" stroke-width="2"/><path d="M120 67l8 26 5-10 12-3z" fill="var(--foreground)"/>',
  reply: '<use href="#dwn-screen"/><path d="M93 43h69v16H93z" fill="var(--paint)" stroke="var(--ac)"/><path d="M39 71h74M39 80h50M39 89h63" stroke-width="3"/><use href="#dwn-ok" x="151" y="90"/>',
  cart: '<path d="M29 22h19l19 68h80" fill="none"/><path d="M52 35h120l-17 42H64z" fill="var(--paint)"/><path d="M60 55h103M83 35l6 42m21-42v42m28-42-6 42"/><circle cx="77" cy="102" r="9"/><circle cx="140" cy="102" r="9"/>',
  receipt: '<path d="M57 9h86v106l-11-6-10 6-11-6-11 6-11-6-11 6-10-6-11 6z"/><path d="M71 28h58M71 43h22m18 0h18M71 55h32m8 0h18M71 67h17m23 0h18M71 81h58"/><path d="M100 94h27" stroke="var(--ac)" stroke-width="6"/>',
  chart: '<use href="#dwn-screen"/><path d="M40 89h116"/><path fill="var(--paint)" d="M48 68h17v21H48zM76 57h17v32H76zM104 63h17v26h-17zM132 42h17v47h-17z"/>',
  photo: '<g transform="rotate(-7 100 63)"><rect x="36" y="15" width="128" height="96" rx="4"/><rect x="44" y="23" width="112" height="70" fill="var(--paint)"/><circle cx="126" cy="41" r="10" fill="#ffcf44"/><path d="M44 78 79 44l36 39 18-18 23 21v7H44Z" fill="#a6ebda"/></g>',
  palette: '<g transform="rotate(-12 100 63)"><rect x="30" y="32" width="140" height="62" rx="6"/><path fill="#ffcf44" d="M40 42h24v42H40z"/><path fill="#ff946b" d="M72 42h24v42H72z"/><path fill="#a6ebda" d="M104 42h24v42h-24z"/><path fill="#aec5ff" d="M136 42h24v42h-24z"/></g>',
  planet: '<g transform="rotate(-21 100 63)"><circle cx="100" cy="63" r="45" fill="var(--paint)"/><path d="M56 52q45 16 88 0M60 82q42 17 80 0M59 44q50-16 78-6" fill="none"/><path d="M58 53C-60 74 246 94 142 53" fill="none" stroke="var(--ac)" stroke-width="4"/><circle cx="32" cy="43" r="8" fill="#ffcf44"/></g>',
  chip: '<rect x="59" y="22" width="82" height="82" rx="9" fill="var(--paint)"/><rect x="77" y="40" width="46" height="46" rx="5"/><path d="M80 11v11m20-11v11m20-11v11M80 104v11m20-11v11m20-11v11M48 43h11m-11 20h11m-11 20h11m82-40h11m-11 20h11m-11 20h11" stroke-width="3"/>',
  pulse: '<use href="#dwn-screen"/><path d="M35 69h28l12-18 14 34 15-41 13 25h46" stroke="var(--ac)" stroke-width="4" fill="none"/>',
  gauge: '<path d="M34 94a66 66 0 1 1 132 0z" fill="var(--paint)"/><path d="M47 86h8m8-35 6 6m31-18v10m36 2-6 6m15 29h8" stroke-width="3"/><path d="M96 78l28-16-20 25Z" fill="var(--ac)"/><circle cx="100" cy="83" r="7"/>',
  shop: '<path d="M42 40h116v68H42zM89 108V68H57v40M102 69h41v24h-41z"/><path d="M44 18h112l13 32H31z" fill="var(--paint)"/><path d="M31 50q11 24 23 0 12 24 23 0 11 24 23 0 11 24 23 0 11 24 23 0 11 24 23 0M54 50l8-32m15 32 5-32m18 32V18m23 32-5-32m28 32-8-32"/>',
  phone: '<rect x="67" y="7" width="66" height="112" rx="11"/><rect x="73" y="24" width="54" height="77" rx="2" fill="var(--paint)"/><path d="M94 15h12M94 110h12M82 78h36M82 87h23"/><use href="#dwn-ok" x="100" y="51"/>',
  form: '<rect x="55" y="16" width="90" height="98" rx="7"/><rect x="78" y="9" width="44" height="16" rx="5" fill="var(--paint)"/><path d="M90 45h36M90 67h36M90 89h24"/><path d="M66 44l5 5 10-11m-15 28 5 5 10-11m-15 28 5 5 10-11" fill="none" stroke="var(--ac)" stroke-width="3"/>',
  folder: '<path d="M35 103V23h46l13 14h70v66z" fill="var(--paint)"/><path d="M46 41h108v54H46z"/><path d="M35 103l15-47h129l-15 47z" fill="var(--paint)"/><path d="M64 71h36" stroke-width="5"/>',
  slides: '<rect x="14" y="32" width="66" height="62" rx="5"/><rect x="120" y="32" width="66" height="62" rx="5"/><rect x="54" y="20" width="92" height="86" rx="7" fill="var(--paint)"/><path d="M78 41v27h38v-6H79M86 68v17m25-17v17M24 63h18m-10-8-8 8 8 8m126-8h18m-8-8 8 8-8 8" fill="none"/>',
  play: '<use href="#dwn-screen"/><path d="M89 45v32l28-16Z" fill="var(--paint)"/><path d="M36 89h128M36 89h47" fill="none"/><circle cx="83" cy="89" r="5" fill="var(--ac)"/>',
  map: '<path d="M34 35l44-14 44 14 44-14v75l-44 14-44-14-44 14z"/><path d="M78 21v75m44-61v75M34 68l44-14 44 34 44-14" fill="none"/><path d="M100 78q-23-26-23-41a23 23 0 0 1 46 0q0 15-23 41z" fill="var(--paint)"/><circle cx="100" cy="37" r="8"/>',
  bed: '<path d="M30 38v60m140-60v60M30 81h140v10H30z"/><rect x="30" y="52" width="140" height="29" rx="7" fill="var(--paint)"/><rect x="34" y="39" width="38" height="13" rx="6"/><path d="M94 36l6 6 6-6m-6 6V14m-6 5 6-6 6 6" fill="none" stroke="var(--ac)" stroke-width="3"/>',
  profile: '<rect x="31" y="22" width="138" height="82" rx="8"/><circle cx="69" cy="51" r="14" fill="var(--paint)"/><path d="M46 87a23 19 0 0 1 46 0Z" fill="var(--paint)"/><path d="M104 47h45m-45 15h30m-30 15h39"/>',
  camera: '<path d="M36 40h33l11-16h40l11 16h33v61H36z" fill="var(--paint)"/><circle cx="100" cy="69" r="24"/><circle cx="100" cy="69" r="15" fill="var(--ac)"/><path d="M139 53h12" stroke-width="5"/>',
  scan: '<path d="M48 43V17h26m52 0h26v26M48 83v26h26m52 0h26V83" fill="none"/><use href="#dwn-box" x="81" y="48"/><path d="M35 63h130" stroke="var(--ac)" stroke-width="4"/>'
}

export function diagram(flow) {
  const steps=flow.map(([key,title,caption])=>{
    if (!drawings[key]) throw Error('Missing artwork: '+key)
    return `<li><svg viewBox="0 0 200 126" aria-hidden="true">${drawings[key]}</svg>
      <div><strong>${title}</strong><p>${caption}</p></div></li>`
  })
  return `<svg width="0" height="0" aria-hidden="true" style="position:absolute"><defs>${shapes}</defs></svg>
    <ol class="flow" aria-label="서비스 이용 흐름">${steps.join('')}</ol>`
}
