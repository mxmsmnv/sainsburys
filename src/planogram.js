import { original, zero } from './cola.js'
// Ordered left-to-right along the shelf. Each column is one labelled run of facings.
// Keep staples on lower shelves, premium and impulse ranges at eye level.
const grocery = [
  [9, 9, 61, 62, 8, 8, 11, 11],
  [61, 62, 9, 10, 57, 58, 59, 60],
  [61, 62, 10, 10, 57, 58, 63, 64],
  [10, 9, 61, 62, 59, 60, 63, 64],
  [9, 10, 62, 61, 11, 11, 57, 58],
]
const tins = [
  [69, 69, 70, 70, 65, 65, 66, 66],
  [69, 70, 65, 66, 67, 68, 63, 64],
  [65, 66, 67, 68, 69, 70, 63, 64],
  [65, 66, 67, 68, 57, 58, 59, 60],
  [67, 68, 69, 70, 11, 8, 9, 10],
]
const biscuits = [
  [16, 16, 17, 17, 18, 18, 75, 75],
  [16, 71, 72, 73, 74, 17, 18, 75],
  [71, 72, 73, 74, 75, 75, 18, 16],
  [71, 72, 73, 74, 17, 16, 75, 18],
  [17, 17, 16, 18, 73, 74, 71, 72],
]
const crisps = [
  [91, 91, 97, 97, 95, 96, 98, 98],
  [91, 92, 93, 94, 95, 96, 97, 98],
  [94, 93, 92, 91, 96, 95, 97, 98],
  [94, 93, 92, 91, 96, 95, 97, 98],
  [97, 97, 94, 94, 95, 96, 98, 98],
]
const chocolate = [
  [19, 19, 80, 80, 81, 82, 90, 90],
  [80, 81, 82, 19, 76, 77, 78, 79],
  [80, 81, 82, 90, 76, 77, 78, 79],
  [80, 81, 82, 90, 76, 77, 78, 79],
  [90, 90, 19, 19, 77, 78, 79, 76],
]
const hotDrinks = [
  [13, 14, 12, 15, 46, 47, 48, 49],
  [83, 84, 85, 14, 12, 15, 46, 47],
  [83, 84, 85, 13, 46, 47, 48, 49],
  [83, 84, 85, 14, 46, 47, 48, 49],
  [13, 13, 14, 85, 47, 46, 49, 48],
]
export function facing(aisle, side, row, bay, half, fallback) {
  const column = bay * 2 + half
  switch (aisle) {
    case 2:
      if (side < 0 && bay < 2) return [86, 87, 88][(row + bay + half) % 3]
      if (side > 0 && row === 4) return [86, 87, 88, 6][bay]
      break
    case 3: return (side > 0 ? grocery : tins)[row][column]
    case 4: return hotDrinks[row][side > 0 ? column : 7 - column]
    case 5: return (side > 0 ? biscuits : crisps)[row][column]
    case 6: return chocolate[row][side > 0 ? column : 7 - column]
    case 7:
      if (bay === 3 && row > 0) return 89
      if (bay === 2 && row > 0) return half === 0 ? original : zero
  }
  return fallback
}
