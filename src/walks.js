export const stations = [
  { name: 'Knightsbridge', x: 61.5, z: 59.5 },
  { name: 'South Kensington', x: -46, z: 59.5 },
]
const pi = Math.PI
export const walks = [
  ['Store', 0, 5.5, 0],
  ['Flat 18', -5.75, 53.5, pi],
  ['Pont Mews', -7, 120, pi],
  ['Lennox Gardens', -64, 78, pi],
  ['Playground', -62, 78, 0],
  ['Holy Trinity', 45.5, 86, 0],
  ['Brompton Arcade', 40, 80, pi],
  ['Primary school', 77.5, 81, 0],
  ['Cadogan Court', 83, 81, pi],
  ...stations.map(s => [s.name + ' Tube',s.x,s.z,0]),
  ['Cadogan Offices', 61.5, 108, pi],
].map(([label,x,z,face])=>({label,x,z,face}))

export function walkMap(select) {
  const dialog = document.createElement('dialog')
  dialog.id = 'walkMap'
  dialog.setAttribute('aria-label','Knightsbridge walking map')
  document.body.append(dialog)
  const points = [[0,0],[-6,58],[-7,122],[-64,90],[-62,68],[45,67],[46,98],[78,67],[78,98],[61,51],[-46,51],[61,114]]
  dialog.innerHTML = `<header>Knightsbridge<button aria-label="Close map">×</button></header>
    <section><svg viewBox="-89 -14 190 150" role="img" aria-label="Walking routes and destinations">
    <rect width="190" height="150" x="-89" y="-14" fill="#e8e5dd"/>
    <path fill="#fff" d="M-41 19H26V113H-41Z M-30 29V41H15V29Z M-30 53V71H15V53Z M-30 83V101H15V83Z" fill-rule="evenodd"/>
    <path fill="#b2d7b1" d="M-83 55H-42V113H-83Z M-29 83H14V101H-29Z"/>
    <ellipse cx="-64" cy="87" rx="7" ry="7" fill="#72bdd7"/>
    <path fill="none" stroke="#fff" stroke-width="3" d="M-46 56V102H-76V60H-46M-76 78H-36M-46 102H-36M-7 107V128M0 24V0"/>
    <path fill="#fff" d="M26 73H34V54H93V113H34V107H26V97H34V84H26Z"/>
    <path fill="#d2c1ad" d="M34 58H57V77H34Z M66 58H89V77H66Z M34 87H57V108H34Z M66 87H89V108H66Z"/>
    <rect x="-12" y="-11" width="24" height="15" fill="#f06c00"/>
    <g font-size="4" font-weight="600" fill="#525454" text-anchor="middle"><text x="-7" y="25">Brompton Road</text><text x="-7" y="48">Hans Crescent</text><text x="60" y="83">Brompton Walk</text><text x="-7" y="108">Pont Street</text></g>
    ${points.map(([x,z],i)=>`<g data-id="${i}" transform="translate(${x} ${z})"><circle r="5" fill="#184c42"/><text text-anchor="middle" y="1.8" font-size="5" font-weight="700" fill="white">${i+1}</text></g>`).join('')}
    <circle id="walkPosition" r="3" stroke="white" stroke-width="1" fill="#0864da"/></svg>
    <div><strong>Walk to</strong>${walks.map(({label},i)=>`<button data-id="${i}"><b>${i+1}</b>${label}</button>`).join('')}</div></section>`
  dialog.onclick=e=>{
    const id=e.target.closest('[data-id]')?.dataset.id
    if(id!==undefined){dialog.close();select(walks[id])}
    else if(e.target===dialog||e.target.closest('header button')) dialog.close()
  }
  return dialog
}
