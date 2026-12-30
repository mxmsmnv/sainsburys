import { original, zero } from './cola.js'
// Ordered left-to-right along the shelf. Each column is one labelled run of facings.
// Keep staples on lower shelves, premium and impulse ranges at eye level.
const grocery = [
  [9, 9, 61, 62, 107, 108, 109, 110],
  [61, 62, 9, 10, 57, 58, 59, 60],
  [61, 62, 10, 10, 57, 58, 63, 64],
  [10, 9, 61, 62, 59, 60, 63, 64],
  [9, 10, 62, 61, 107, 108, 109, 110],
]
const tins = [
  [111, 112, 113, 114, 65, 66, 115, 116],
  [69, 70, 65, 66, 67, 68, 63, 64],
  [65, 66, 67, 68, 69, 70, 63, 64],
  [65, 66, 67, 68, 57, 58, 59, 60],
  [111, 112, 113, 114, 115, 116, 9, 10],
]
const biscuits = [
  [16, 16, 17, 17, 18, 18, 121, 122],
  [16, 71, 72, 73, 74, 17, 18, 75],
  [71, 72, 73, 74, 75, 75, 18, 16],
  [71, 72, 73, 74, 17, 16, 75, 18],
  [121, 122, 16, 18, 73, 74, 71, 72],
]
const crisps = [
  [91, 97, 124, 125, 95, 126, 123, 98],
  [91, 92, 93, 94, 95, 96, 97, 98],
  [94, 93, 92, 91, 96, 95, 97, 98],
  [94, 93, 92, 91, 96, 95, 97, 98],
  [97, 124, 125, 94, 126, 96, 123, 98],
]
const chocolate = [
  [19, 19, 80, 80, 127, 128, 129, 130],
  [80, 81, 82, 19, 76, 77, 78, 79],
  [80, 81, 82, 90, 76, 77, 78, 79],
  [80, 81, 82, 90, 76, 77, 78, 79],
  [90, 19, 127, 128, 129, 130, 79, 76],
]
const hotDrinks = [
  [13, 14, 117, 118, 119, 120, 48, 49],
  [83, 84, 85, 14, 12, 15, 46, 47],
  [83, 84, 85, 13, 46, 47, 48, 49],
  [83, 84, 85, 14, 46, 47, 48, 49],
  [117, 118, 14, 85, 47, 46, 119, 120],
]
export function facing(aisle, side, row, bay, half, fallback) {
  const column = bay * 2 + half
  switch (aisle) {
    case 2:
      if (side < 0 && bay >= 2 && (row === 1 || row === 3)) return 103 + column - 4
      if (side < 0 && bay < 2) return [86, 87, 88][(row + bay + half) % 3]
      if (side > 0 && row === 4) return [86, 87, 88, 6][bay]
      break
    case 3:
      return (side > 0 ? grocery : tins)[row][column]
    case 4:
      return hotDrinks[row][side > 0 ? column : 7 - column]
    case 5:
      return (side > 0 ? biscuits : crisps)[row][column]
    case 6:
      return chocolate[row][side > 0 ? column : 7 - column]
    case 7:
      if (row === 0) return 131 + column
      if (bay === 3 && row === 3) return (side < 0 ? 135 : 131) + half
      if (bay === 3 && row > 0) return 89
      if (bay === 2 && row > 0) return half === 0 ? original : zero
  }
  return fallback
}
