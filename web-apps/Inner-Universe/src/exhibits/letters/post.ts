function stamp(kind:number,x:number,y:number,scale:number){
 return `<g transform="translate(${x} ${y}) scale(${scale}) rotate(8)">
 <rect x="-43" y="-55" width="86" height="110" stroke="#fff5db" fill="#fff5db" stroke-width="8" stroke-dasharray="5 4"/>
 <rect x="-39" y="-51" width="78" height="102" fill="${['#237e78','#b4513c','#526294'][kind]}"/>
 <path d="${['M-29 -5L31 -22 12 19 -2 5 -12 15 -13 0 31 -22 -1 6','M-33 17L-3 -23 9 -4 17 -12 33 17Z','M0 -33L7 -7 30 0 7 7 0 32 -7 7 -30 0 -7 -7Z'][kind]}" fill="none" stroke="#ffe6ab" stroke-width="3"/>
 <path d="M-32 40H30M-32 -40H30" stroke="#ffe6ab" stroke-width="2"/></g>`
}
function seal(x:number,y:number) {
 return `<g transform="translate(${x} ${y}) rotate(-14)" stroke="#693c31" stroke-width="3" fill="none" opacity=".83"><circle r="50"/><circle r="42" stroke-dasharray="4 2"/><path d="M-39 0Q-22 -20 0 0T39 0 M-39 10Q-22 -10 0 10T39 10 M39 -12Q70 -42 95 -13T148 -13 M39 1Q70 -29 95 0T148 0"/></g>`
}
export function postcard(stickers:number[],dest:number,from:number){
 return `<svg viewBox="0 0 780 410" xmlns="http://www.w3.org/2000/svg"><defs>
 <pattern id="ipcStripe" width="56" height="12" patternUnits="userSpaceOnUse" patternTransform="rotate(-40)"><rect width="14" height="12" fill="#b2523b"/><rect x="28" width="14" height="12" fill="#286465"/></pattern>
 <linearGradient id="ipcSky" x2="0" y2="1"><stop stop-color="#336563"/><stop offset=".7" stop-color="#f5a976"/><stop offset="1" stop-color="#fff5db"/></linearGradient></defs>
 <rect width="780" height="410" fill="#eddbba"/><rect width="780" height="410" fill="url(#ipcStripe)"/><rect x="15" y="15" width="750" height="380" fill="#faeac6"/>
 <path d="M390 44V370 M427 219H717 M427 255H717 M427 291H717 M427 327H717" stroke="#946c52" stroke-width="2"/>
 <rect x="40" y="45" width="320" height="321" fill="url(#ipcSky)"/><circle cx="${108+from*29}" cy="171" r="54" fill="#fff1ba"/>
 ${Array.from({length:10},(_,j)=>`<path d="M${40+j*32} 365v-${88+(j*j+from*11)%66}h32V365Z" fill="#255657" opacity=".7"/>`).join('')}
 <path d="M40 309L360 277V366H40Z" fill="#214043"/>
 ${dest===0?'<g transform="translate(76 245) rotate(-5)"><path d="M0 0H211L246 28V48H0Z" fill="#62352a"/><path d="M11 18H213" stroke="#ffdf96" stroke-width="14" stroke-dasharray="18 8"/><path d="M-36 54H279" stroke="#e1a66b" stroke-width="4"/></g>':dest===1?'<path d="M218 43H293V267L256 230 218 267Z" fill="#b44e38"/><circle cx="254" cy="76" r="13" fill="#faeac6"/>':seal(136,265)}
 ${stickers.map((v,j)=>stamp(v,660-j*148,103,1.06)+seal(591-j*148,135)).join('')}</svg>`
}
export const desk=`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1200 760" preserveAspectRatio="xMidYMid slice">
 <defs>
 <linearGradient id="ipcGlass" x2=".12" y2="1"><stop stop-color="#071c2c"/><stop offset="1" stop-color="#557d85"/></linearGradient>
 <linearGradient id="ipcLamp" x2="0" y2="1"><stop stop-color="#8ffbb7"/><stop offset=".35" stop-color="#147461"/><stop offset="1" stop-color="#053b33"/></linearGradient>
 <radialGradient id="ipcGlow"><stop stop-color="#ffd47d" stop-opacity=".94"/><stop offset="1" stop-color="#ffb45c" stop-opacity="0"/></radialGradient>
 </defs>
 <rect width="1200" height="760" fill="url(#ipcGlass)"/>
 ${Array.from({length:80},(_,j)=>`<circle cx="${j*89%1200}" cy="${182+j*j%270}" r="${j%12+1}" fill="#ffce82" opacity=".${j%5+1}"/>`).join('')}
 <g class="il-rain">${Array.from({length:300},(_,j)=>`<path d="M${j*173%1300} ${j*j%740-200}l-11 45" stroke="#99ced4" opacity=".${j%4+1}" stroke-width="${j%2+1}"/>`).join('')}</g>
 <path d="M20 0V520M300 0V520M605 0V520M900 0V520M1180 0V520M0 319H1200" stroke="#271e1e" stroke-width="26"/>
 <path d="M0 480H1200V760H0Z" fill="#452b25"/>
 ${Array.from({length:40},(_,j)=>`<path d="M0 ${480+7*j}l1200 ${j%7}" stroke="#926442" opacity=".${j%4+1}"/>`).join('')}
 <ellipse cx="231" cy="550" rx="350" ry="179" fill="url(#ipcGlow)"/>
 <path d="M206 538V306H157V245H328V313H241V530" fill="none" stroke="#986a3e" stroke-width="16"/>
 <ellipse cx="221" cy="534" rx="105" ry="32" fill="#3b241e" stroke="#e1a357" stroke-width="8"/>
 <ellipse cx="221" cy="524" rx="87" ry="22" fill="#926142"/>
 <circle cx="234" cy="309" r="248" fill="url(#ipcGlow)"/>
 <path d="M83 291Q93 170 165 169H305Q372 169 388 291Z" fill="url(#ipcLamp)" stroke="#a68a56" stroke-width="5"/>
 <ellipse cx="235" cy="291" rx="153" ry="21" fill="#ffe48d" stroke="#3a3c24" stroke-width="6"/>
 <path d="M357 294V398" stroke="#dfa858" stroke-width="3" stroke-dasharray="4 2"/><circle cx="357" cy="400" r="7" fill="#f3cc8d"/>
 <g transform="translate(1015 590) rotate(18)"><path d="M-66 4H65V-32H-66Z" fill="#a55639"/><path d="M-45 -32Q-12 -36 -19 -88C-76 -157 76 -157 19 -88Q12 -36 45 -32Z" fill="#49201a" stroke="#7a3929" stroke-width="4"/></g></svg>`
