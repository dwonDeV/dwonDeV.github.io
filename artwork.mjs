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
