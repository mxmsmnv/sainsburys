// National Grid metres in the same frame as london.json. The last two
// fields describe the street-facing wall, not the building centroid.
export const categories = {
  Store: ['#d54c00', 'S'],
  Landmarks: ['#5d4091', '★'],
  Parks: ['#26763f', '♣'],
  Tube: ['#15468a', 'U'],
  Churches: ['#8e3957', '†'],
  Schools: ['#126a77', 'Ed'],
  Essentials: ['#995318', '+'],
}
export const services = [
  ['Knightsbridge Post Office', 1357.34, 395.58, -2.5, 5],
  ['Little Waitrose', 1224.81, 605.95, 0.73, 5],
  ['Alnoor Pharmacy', 1113.26, 700.23, 0.7, 5],
  ['HSBC UK', 1257.65, 575.48, 0.75, 5],
  ['Lloyds Bank', 1264.69, 568.86, 0.75, 5],
  ['Imperial College Health Centre', 725.04, 663.1, -2.98, 6],
  ['Imperial College Dentist', 692.95, 668.53, -2.97, 5],
  ['ICSF Library', 288.42, 518.07, 1.7, 5],
]
export const facades = [
  ['Brompton Oratory', 921.4, 870.55, 0.459, 35.8, 'Churches'],
  ['Holy Trinity Brompton', 904, 744.15, 2.0183, 8.3, 'Churches'],
  ["Saint Columba's", 1323.3, 903.85, -0.549, 22, 'Churches'],
  ["St. Saviour's Church", 1372.45, 762.5, -1.8194, 13.4, 'Churches'],
  ['Knightsbridge School', 1360.35, 895.05, -2.1229, 47.1, 'Schools'],
  ['More House School', 1587.95, 796.75, -1.3688, 25.4, 'Schools'],
  ['Hill House International School', 1563, 776.05, -2.9294, 25.2, 'Schools'],
]
export const places = [
  ['Store · Brompton Road', 1299.3 + 6 * Math.sin(0.72), 539.9 + 6 * Math.cos(0.72), 0.72, 'Store'],
  ['Harrods', 1311, 535, -2.36, 'Landmarks', 0.53],
  ['Hyde Park playground', 1369, 166, 0, 'Parks'],
  ['Royal Albert Hall', 341, 332, -2.986, 'Landmarks'],
  ['Hans Place', 1502, 747, 0, 'Parks'],
  ['Knightsbridge Underground', 1380, 514, -0.69, 'Tube', 0.25],
  ['South Kensington Underground', 594, 1199, -0.286, 'Tube', 0.31],
  ['Kensington Gardens', 324, 259, 0, 'Parks'],
  ['Science Museum', 607, 795, 1.716, 'Landmarks', 0.46],
  ['Natural History Museum', 444, 1014, 0.156, 'Landmarks'],
  ['Imperial College London', 579, 625, 1.714, 'Schools'],
  ...[...facades, ...services].map(([name, x, z, a, , group]) => {
    const d =
      {
        'Brompton Oratory': 28,
        'Holy Trinity Brompton': 7,
        "Saint Columba's": 13,
        'More House School': 7,
        'Knightsbridge School': 14,
      }[name] ?? (group === 'Churches' ? 9 : group ? 8 : 5)
    return [name, x + d * Math.sin(a), z + d * Math.cos(a), a, group || 'Essentials']
  }),
  ["Queen's Tower", 337, 712, -1.571, 'Landmarks', 0.56],
  ['Royal School of Mines', 473, 522, -2.99, 'Schools', 0.4],
  ['Mandarin Oriental Hyde Park', 1555, 297, 0.303, 'Landmarks', 0.53],
  ['Harvey Nichols', 1564, 276, -2.734, 'Landmarks', 0.44],
]
