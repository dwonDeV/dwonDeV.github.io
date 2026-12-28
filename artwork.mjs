const ink='#121f40'
const blue='#254eda'
const paper='#fffdf5'
const star=(x,y,r,fill=ink)=>`<path transform="translate(${x} ${y}) scale(${r/20})" fill="${fill}" stroke="none" d="M0-20Q2-2 20 0Q2 2 0 20Q-2 2-20 0Q-2-2 0-20"/>`
export const mark=`<svg aria-hidden="true" viewBox="0 0 50 50" fill="${blue}">${Array.from({length:6},(_,i)=>`<rect transform="rotate(${i*30} 25 25)" x="21" y="2" width="8" height="46" rx="2"/>`).join('')}</svg>`
export const portrait=`<div class="portrait" role="img" aria-label="강두원 프로필 사진">
<svg viewBox="0 0 470 424" aria-hidden="true">
<defs><pattern id="grid" width="22" height="22" patternUnits="userSpaceOnUse"><path d="M0 22V0H22" fill="none" stroke="${blue}" opacity=".23"/></pattern>
<clipPath id="frame"><rect x="99" y="31" width="272" height="354" rx="136"/></clipPath></defs>
<circle cx="235" cy="212" r="205" fill="url(#grid)"/>
<g fill="none" stroke="${blue}" stroke-width="1.7">
<ellipse cx="235" cy="212" rx="240" ry="77" transform="rotate(-26 235 212)"/>
<ellipse cx="235" cy="212" rx="211" ry="142" stroke-dasharray="3 6" transform="rotate(48 235 212)"/>
</g>
<rect x="109" y="41" width="272" height="354" rx="136" fill="${blue}"/>
<image href="profile.jpg" x="99" y="31" width="272" height="354" preserveAspectRatio="xMidYMid slice" clip-path="url(#frame)"/>
<rect x="99" y="31" width="272" height="354" rx="136" fill="none" stroke="${ink}" stroke-width="2"/>
<path d="M20 317 A240 77 -26 0 0 450 107" stroke="${paper}" stroke-width="5" fill="none"/>
<path d="M20 317 A240 77 -26 0 0 450 107" stroke="${blue}" stroke-width="2" fill="none"/>
<circle cx="410" cy="175" r="11" fill="#ffbe39" stroke="${ink}" stroke-width="2"/>
${star(80,101,42,blue)}${star(123,60,15)}${star(396,326,23,blue)}
<g transform="translate(110 333) rotate(-12)" stroke="${ink}" stroke-width="3">
<circle r="44" fill="#ffcf44"/><g fill="${ink}"><ellipse cx="-11" cy="-9" rx="2.4" ry="7"/><ellipse cx="11" cy="-9" rx="2.4" ry="7"/></g>
<path d="M-23 6Q0 38 23 6" fill="none" stroke-linecap="round"/></g>
</svg></div>`
const illustrations=[
`<g transform="rotate(-8 180 100)">
<rect x="109" y="37" width="145" height="128" rx="14" fill="${ink}"/>
<rect x="103" y="31" width="145" height="128" rx="14" fill="${paper}"/>
<path d="M103 63h145V45q0-14-14-14H117q-14 0-14 14Z" fill="#ff8653"/>
${[128,176,224].map(x=>`<rect x="${x-4}" y="19" width="8" height="26" rx="4" fill="${paper}"/>`).join('')}
<g fill="${ink}" stroke="none">
<path d="M155 116q21-43 42 0q14 29-21 18q-35 11-21-18"/>
${[[-30,104,-27],[-11,88,-9],[11,88,9],[30,104,27]].map(([x,y,a])=>`<ellipse transform="translate(${176+x} ${y}) rotate(${a})" rx="8" ry="12"/>`).join('')}</g></g>
<circle cx="249" cy="131" r="29" fill="#8be4c4"/><path d="m236 132 9 9 17-21" fill="none" stroke-width="6"/>`,
`<g transform="rotate(7 180 95)">
<path d="M149 70C149-1 212-1 212 70" fill="none" stroke-width="8"/>
<path d="M118 60h128l16 100H100Z" fill="${ink}"/>
<path d="M118 54h116l16 100H100Z" fill="#ffcf44"/>
<path d="M148 64c0 55 63 55 63 0" fill="none" stroke-width="6"/>
<path d="M209 125q0-28 32-28h40l2 50-40 3q-34 0-34-25Z" fill="${paper}" transform="rotate(-30 246 123)"/>
<circle cx="225" cy="134" r="4" fill="${ink}"/>
<path d="m251 134 6-30" fill="none"/><circle cx="244" cy="115" r="3"/><circle cx="264" cy="123" r="3"/></g>`,
`<path d="M215 92q21-10 21 22v17c0 34 35 33 35-1V69l-22-23" stroke-width="8" fill="none"/>
<path d="m252 46 19 20v18h-12l-9-19Z" fill="${paper}"/>
<rect x="120" y="30" width="104" height="128" rx="11" fill="${ink}"/>
<rect x="113" y="25" width="104" height="128" rx="11" fill="#6893ff"/>
<rect x="126" y="39" width="78" height="42" rx="5" fill="${paper}"/>
<path d="M138 70q26-43 54 0m-28-1 14-15" fill="none"/>
<circle cx="164" cy="69" r="4" fill="${ink}"/>
<path d="M165 93q-34 43 0 44q34-1 0-44" fill="#ffcf44"/>
<rect x="103" y="150" width="126" height="14" rx="5" fill="${paper}"/>`
]
export function art(i){
 if(i>2)return ''
 return `<svg class="art a${i}" viewBox="0 0 360 186" aria-hidden="true">
 <ellipse cx="183" cy="164" rx="107" ry="7" fill="${ink}" opacity=".12"/>
 ${star(65,62,16)}${star(291,36,10)}${star(302,61,6)}${star(79,122,8)}
 <g stroke="${ink}" stroke-width="3.5" stroke-linejoin="round" stroke-linecap="round">${illustrations[i]}</g></svg>`
}
