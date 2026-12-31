import * as T from 'three'

// These fictional neighbours introduce themselves in their own words.
export const neighbours = {
  kit: ['Kit','Hi!','I’ve been counting the ducklings. They never stay still!','The pond is past the swings.'],
  nina: ['Nina','Hey!','We’re practising for the school badminton tournament.','The courts are by the fountain.'],
  jay: ['Jay','Hey there!','I’m looking for a new book after school.','The pharmacy is just along this arcade.'],
  kasia: [
    'Kasia',
    'Cześć!',
    'I’m Polish, from Kraków. My son has just started reading the shopping list for me.',
    'He spotted the juice aisle on the map. Tap a department and you’ll walk straight there.',
  ],
  samuel: [
    'Samuel',
    'Hiya!',
    'I’m British. I grew up here in Knightsbridge, and now I bring my daughter to the same shops.',
    'She loves finding the little price labels. Tap one to see how much you’re paying per pack.',
  ],
  ines: [
    'Inês',
    'Olá!',
    'I’m Portuguese, from Porto. I’m picking up a few things for my allotment club.',
    'I use the baskets by the doors. You can swap yours for a trolley while it’s empty.',
  ],
  priya: [
    'Priya',
    'Namaste!',
    'I’m Indian. I moved here from Pune to work at a theatre. Tonight is opening night!',
    'If you’re in a hurry, open your basket and choose Find self checkout.',
  ],
  diego: [
    'Diego',
    '¡Hola!',
    'I’m Colombian, from Bogotá. I’m cooking for my flatmates tonight.',
    'You can put a product back from your shopping list. I just did that with a second carton of milk.',
  ],
  june: [
    'June',
    'Hi there!',
    'I’m Jamaican. My sister is visiting from Kingston this week.',
    'The service desk is near the entrance. Maya can help you find a product.',
  ],
  amina: [
    'Amina',
    'Salaam!',
    'I’m British and Pakistani. My daughter and I just moved to Knightsbridge from Leeds.',
    'We found the trolleys to the right of the entrance. They’re much easier for the weekly shop.',
  ],
  adam: [
    'Adam',
    'Hej!',
    'I’m Swedish. We moved here from Malmö last winter. My son is hoping for snow.',
    'Try the weather button beside the camera. You can make it snow even in July.',
  ],
  kenji: [
    'Kenji',
    'Konnichiwa!',
    'I’m Japanese, from Osaka. I’m on my way to a photography class.',
    'Try looking back at the shop at sunset. The light catches the front windows.',
  ],
  elena: [
    'Elena',
    'Bună!',
    'I’m Romanian. I came here from Cluj to study architecture.',
    'You can see the whole neighbourhood from the road behind the shop.',
  ],
  daniel: [
    'Daniel',
    'Hey!',
    'I’m Ghanaian. I moved here from Accra and I coach a local football team.',
    'The car park exit is past the zebra crossing. Look for the green signs.',
  ],
  olena: [
    'Olena',
    'Pryvit!',
    'I’m Ukrainian, from Lviv. I’m meeting some friends for a walk.',
    'The crossing takes you back to the supermarket. Watch for bikes by the entrance.',
  ],
  luca: [
    'Luca',
    'Ciao!',
    'I’m Italian. I grew up in Bologna and now I run a small bike workshop here.',
    'On foot, hold Shift to run. Leave yourself a little extra space with a trolley.',
  ],
  tom: ['Tom','Morning!','Two laps of the pond before breakfast.','The south gate leads straight out to Pont Street.'],
  anna: ['Anna','Hello!','We come for the swings. We stay for the ducks.','South Kensington station is just past the playground.'],
  noor: ['Noor','Hi there!','I work at Hans Pharmacy on the promenade.','Look for the green cross beside the arcade.'],
  ellis: ['Ellis','Good day!','I take the Tube here for my shift at the hotel.','The station is at the end of the tree-lined walk.'],
  ben: ['Ben','Hello!','I always stop to see what is new in the windows.','The church is just opposite the arcade.'],
  iris: ['Iris','Hi!','My daughter loves the playground here.','Walk past the church to get back to Sloane Street.'],
  theo: ['Theo','Morning!','Two sacks down, one to go. Number 18 always gets the good parcels.','The post office is on Sloane Street, between the bank and Brompton Walk.'],
  camille: ['Camille','Bonjour !','I’m from Lyon. This courtyard is the closest thing to home in all of London.','Walk through the arch beside the cinema and you will find us at the café.'],
  lena: ['Lena','Hello!','I’m on my break from the clinic. Ten minutes, one coffee.','Café Rosa has tables outside when it’s dry.'],
  hugo: ['Hugo','Hi!','I’m staying at the Sloane Garden Hotel. I’ve already bought too many presents.','The Lumière is showing four films today. The programme is above the doors.'],
  rose: [
    'Rose',
    'Hello there!',
    'My son and I come to Pont Mews to count the flowers. We never get the same number twice.',
    'The arch by the benches leads back to Pont Street.',
  ],
  maeve: [
    'Maeve',
    'Hello!',
    'I’m Irish, from Cork. I’ve been walking this way to the bookshop for years.',
    'Follow the orange sign back to the shop. The customer service desk is on the left as you go in.',
  ],
}

export function greetings(people, clear, pause) {
  const get = (id) => document.getElementById(id)
  const button = get('sayHello'),
    dialog = get('neighbour'),
    reply = get('askLocal')
  const head = new T.Vector3()
  const camera = new T.PerspectiveCamera(42, 1, 0.035, 110)
  let nearby = null,
    speaker = null,
    angle = 0,
    elapsed = 0
  function update(camera, p, enabled) {
    let best = Infinity,
      who = null
    if (enabled)
      for (const actor of people) {
        if (!actor.root.visible) continue
        const pos = actor.root.position,
          dx = pos.x - p.x,
          dz = pos.z - p.z
        const distance = Math.hypot(dx, dz)
        if (distance > 3.6) continue
        actor.bones.head.getWorldPosition(head)
        head.y += 0.31
        head.project(camera)
        if (head.z < 0 || head.z > 1 || Math.abs(head.x) > 0.87 || head.y < -0.36 || head.y > 1.38)
          continue
        let blocked = false
        for (let d = 0.15; d < distance - 0.1; d += 0.18) {
          if (!clear(p.x + (dx * d) / distance, p.z + (dz * d) / distance)) {
            blocked = true
            break
          }
        }
        if (blocked) continue
        const score = distance + 2 * Math.abs(head.x) - (actor === nearby ? 0.38 : 0)
        if (score >= best) continue
        best = score
        who = actor
        button.style.left = (head.x + 1) * 50 + '%'
        button.style.top = Math.max(innerWidth < 760 ? 146 : 94, ((1 - head.y) * innerHeight) / 2) + 'px'
      }
    if (who && who !== nearby) {
      button.title = 'Say hello to ' + who.lines[0] + ' (G)'
      button.setAttribute('aria-label', button.title)
    }
    nearby = who
    button.hidden = !who
  }
  button.onclick = () => {
    if (!nearby || dialog.open) return
    speaker = nearby
    angle = speaker.root.rotation.y
    elapsed = 0
    pause()
    const [name, hello, story, tip] = nearby.lines
    get('localName').textContent = name
    get('localHello').textContent = hello
    get('localLine').textContent = story
    reply.hidden = false
    reply.onclick = () => {
      get('localLine').textContent = tip
      reply.hidden = true
      get('leaveLocal').focus()
    }
    button.hidden = true
    dialog.showModal()
  }
  dialog.onclick = (e) => {
    if (e.target === dialog) dialog.close()
  }
  dialog.onclose = () => {
    if (speaker) speaker.root.rotation.y = angle
    speaker = null
    button.blur()
  }
  function view(p, dt) {
    elapsed += dt
    const pos = speaker.root.position
    const offset = new T.Vector3(p.x - pos.x, 0, p.z - pos.z)
    const range = Math.min(1.61, offset.length())
    offset.normalize()
    speaker.root.rotation.y = Math.atan2(-offset.x, -offset.z)
    speaker.greet(dt, elapsed)
    speaker.bones.head.getWorldPosition(head)
    camera.aspect = innerWidth / innerHeight
    camera.fov = (2 * Math.atan((camera.aspect < 1 ? 0.77 : 0.6) / range) * 180) / Math.PI
    camera.position.copy(pos).addScaledVector(offset, range)
    camera.position.y = head.y + 0.095
    camera.lookAt(pos.x, head.y - (camera.aspect < 1 ? 0.24 : 0.185), pos.z)
    camera.updateProjectionMatrix()
    return camera
  }
  return {
    update,
    dialog,
    view,
    open() {
      if (!button.hidden) button.click()
    },
  }
}
