export const stations = [
  { name: 'Knightsbridge', x: 61.5, z: 59.5 },
  { name: 'South Kensington', x: -46, z: 59.5 },
]
const pi = Math.PI
// Label, where to stand, where to look, position of the pin, kind and a line for the map card.
export const walks = [
  ['Store', 0, 5.5, 0, [0, -5], 'shop', 'Groceries, bakery and the self-service tills'],
  ['Flat 18', -5.75, 53.5, pi, [-6, 60], 'home', 'Home. Two floors above Hans Crescent'],
  ['Pont Mews', -7, 120, pi, [-7, 123], 'green', 'Cobbled mews with benches and flower tubs'],
  ['Lennox Gardens', -64, 78, pi, [-64, 87], 'pond', 'Lawns, a pond and a family of mallards'],
  ['Playground', -62, 78, 0, [-62, 69.5], 'play', 'Swings and a slide in Lennox Gardens'],
  ['Holy Trinity', 45.5, 86, 0, [45.5, 66], 'sight', 'Red brick church with stained glass'],
  ['Brompton Arcade', 40, 80, pi, [45.5, 98], 'shop', 'Bookshop, pharmacy, florist and boutiques'],
  ['Primary school', 77.5, 81, 0, [77.5, 65], 'school', 'Knightsbridge Primary and its playground'],
  ['Cadogan Court', 83, 81, pi, [83, 99], 'office', 'Mansion flats and small shops'],
  ...stations.map((s) => [s.name + ' Tube', s.x, s.z, 0, [s.x, 54], 'tube', 'Ride to ' + stations.find((o) => o !== s).name]),
  ['Cadogan Offices', 61.5, 108, pi, [61.5, 113.4], 'office', 'Quiet offices at the end of the walk'],
  ['Bank', 25.5, 60, -pi / 2, [31, 57.4], 'bank', 'Knightsbridge & County Bank'],
  ['Post Office', 25.6, 68.4, -pi / 2, [31, 68.6], 'post', 'Letters, parcels and a red pillar box'],
  ['Sloane Garden Hotel', 25.4, 90, -pi / 2, [31, 90], 'hotel', 'Red brick hotel with a garden restaurant'],
  ['Lumière Cinema', 88.4, 83, -pi / 2, [96, 81], 'cinema', 'Four films today. Programme by the doors'],
  ['Cour des Lilas', 102.4, 94.2, -pi / 2 - 0.42, [109.6, 98], 'green', 'French courtyard with a fountain and a café'],
  ['Café Rosa', 69.2, 85.4, pi, [69.5, 92.4], 'cafe', 'Coffee and pastries, tables outside'],
  ['Bus stop', 6.6, 51.2, pi, [8.6, 51.4], 'bus', 'Hans Crescent, route 14'],
  ['Car park', 30.6, 34.4, -pi / 2, [47, 34.4], 'parking', 'Sixteen bays off Sloane Street. Cars come and go all day'],
].map(([label, x, z, face, pin, kind, about]) => ({ label, x, z, face, pin, kind, about }))
