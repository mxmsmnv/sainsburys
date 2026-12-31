// What stands where, read along the shelf from the customer's left. Rows start at the floor.
// Numbers are catalogue ids, r-names are photographed packs and words are everyday goods.
const cereal = [
  '103 104 105 106 r7 r5 r6 103 104 105 106 86 87',
  'r0 r1 r2 r3 r4 40 41 43 45 r0 r1 44',
  '40 41 42 43 44 45 r5 r6 r7 r4 r2 r3',
  'r3 r2 r1 r0 45 44 43 41 r6 r5 40',
  '86 87 88 r7 42 r4 r5 r6 86 87 88 103',
]
const spreads = [
  'r35 r38 r39 r37 r36 r35 r38 r39 r37 r25 r30',
  'r103 r104 r99 jam r101 r102 r103 r104 jam r98 r101 r99',
  'r103 r104 jam r101 r99 r102 r107 r104 r103 jam r100',
  'r31 r26 r27 r28 r29 r22 r24 r31 r26 r27',
  'r74 r72 r75 r73 r74 r72 r75 r73 86 87 88',
]
const pasta = [
  '107 108 109 110 61 62 107 108 109 110 61 62',
  '57 58 59 60 107 108 109 110 57 58',
  '57 58 59 60 61 62 63 64 r100 57 58',
  'r107 63 64 r102 r100 r107 61 62 63 64 r102 59 60',
  '110 109 108 107 62 61 110 109 108 107 62 61',
]
const tins = [
  '69 r83 r84 70 r87 111 112 113 114 69 r83 r84 70 115 116',
  '65 66 67 68 r81 r82 r88 r100 69 r84 r83 r85 r86 r87 70',
  'r81 r82 65 r88 66 67 68 115 116 r83 r84 r85 r86 111 112',
  'r89 r90 r91 r92 r93 r94 r95 r96 r97 r98 ketchup r105 r106',
  'r89 r90 r91 r92 r105 r106 r99 r93 r95 r96 r97 ketchup',
]
const hot = [
  'r76 r78 r77 117 118 119 120 r76 r78 r77 119 120',
  '46 47 48 49 r77 r76 r78 46 47 48 49 119',
  '83 84 r70 r71 85 r72 r73 117 118 83 84 r70 r71 r72',
  'r70 r71 83 84 r75 r74 r72 r73 85 117 118 r70 r71',
  'r75 r74 85 120 119 47 46 49 48 r75 r74 85',
]
const cleaning = [
  'r108 r109 r110 r114 laundry r111 r108 r109 toilet toilet kitchen',
  'r109 r108 r111 laundry r110 r114 r113 tablets toilet kitchen kitchen',
  'spray bathroom r113 washing spray bathroom washing r113 tissues tissues toilet',
  'washing spray r111 r113 bathroom spray tablets bins sponges tissues tissues kitchen',
  'bins sponges tablets washing bathroom bins sponges tissues tissues toilet',
]
const biscuits = [
  'r22 r23 r24 r32 r34 r28 r29 121 122 r26 r27',
  'r25 r30 r26 r27 71 72 73 74 r29 r28 75',
  'r22 r24 r23 r32 r34 r30 r25 73 74 75 71 72',
  '71 72 r23 r22 r24 r28 r29 r32 r34 73 74 r30',
  'r31 r26 r27 121 122 r36 r37 r35 r38 r39 75',
]
const crisps = [
  'r15 r16 r17 97 124 125 r15 r16 r17 123 98 126',
  '92 93 94 91 95 96 r14 r11 r12 r13 97 98 r21',
  'r8 r9 r10 r20 95 96 r14 126 r12 r13 r8 r9 r10 r20',
  'r11 91 92 93 94 95 r14 96 r13 r12 r21 98 r11',
  '124 125 123 98 97 r17 r16 r15 r21 r11 126',
]
const sweets = [
  'r68 r69 r64 r66 80 81 82 r61 r69 r64 r66 r68',
  'r40 r41 r42 r43 r44 r45 r46 r47 r48 r49 r50 r51 r52 r53',
  'r56 r57 r54 r55 r52 r53 r40 r41 r42 r44 r45 r46 r51 r49',
  '76 77 78 79 r59 r60 127 128 129 130 r58 r62 80 81',
  '90 r61 r58 r62 80 82 81 127 128 129 130 76 77 78 79',
]
const care = [
  'biscuits kibble dog cat r119 r120 r126 r127 biscuits kibble',
  'dog cat r118 r119 r120 r126 r127 r124 r125 kibble dog cat',
  'r121 r122 r123 r124 r125 shower shampoo conditioner r118 r119 r120 r126',
  'r115 r116 r117 soap r130 r121 r122 r123 plasters paste r127 r117',
  'r130 plasters paste soap r115 r116 r117 shampoo conditioner cat dog',
]
const chilled = [
  'water water 2 2 50 51 52 53 water',
  '50 51 52 53 54 55 56 2 50 51',
  '54 55 56 50 r79 r80 51 52 53 54 55',
  '53 52 51 50 56 55 54 53 r80 r79',
]
const milk = [
  '2 2 2 water water 2 50 51 water',
  '2 50 50 2 51 52 53 2 54 55',
  '50 2 56 55 54 53 52 51 2 50',
  'r80 r79 53 54 55 56 r80 r79 50 51 52',
]
const fizz = [
  '131 132 133 134 135 136 137 138 99 100 131 132 89 137 138',
  '99 100 99 100 89 131 132 133 134 99 100 89 135 136',
  '134 135 136 89 99 100 137 138 133 131 132 134 135 89',
  '100 99 89 133 132 131 138 137 136 135 134 100 99 89',
]
const bottles = [
  'water water water r79 r80 water water 54 55 56',
  'r79 r80 water 50 54 55 56 r79 r80 water',
  'wine wine claret sauvignon wine claret whisky gin champagne sauvignon',
  'claret sauvignon champagne wine gin whisky claret sauvignon champagne wine',
]
const sides = {
  1: [chilled, milk],
  2: [cereal, spreads],
  3: [pasta, tins],
  4: [hot, cleaning],
  5: [biscuits, crisps],
  6: [sweets, care],
  7: [fizz, bottles],
}
const split = (rows) => rows.map((row) => row.split(' '))
// Aisle, side (1 faces the entrance), row from the floor.
export const shelfRow = (aisle, side, row) => split(sides[aisle][side > 0 ? 0 : 1])[row]
export const shelfRows = (aisle) => sides[aisle][0].length

// Gondola ends: the week's offers, one or two lines a shelf.
const ends = {
  1: ['2 2', '50 51', '52 53', 'r79 r80', '54 55'],
  2: ['103 104', 'r0 r1', 'r5 r6', '40 41', '86 87'],
  3: ['107 108', '57 58', '63 64', 'r89 r90 r91 r92', '61 62'],
  4: ['r76 r78', 'r77 46', 'r70 r71', '83 84', 'r72 r73'],
  5: ['r15 r16', 'r11 r14', 'r12 r13', 'r8 r9 r10', '95 96'],
  6: ['r68 r64', 'r40 r41 r42', 'r52 r53 r54', '80 81 82', '76 77 78'],
  7: ['water', '99 100', '131 132 133', 'claret sauvignon', 'gin whisky'],
}
const laundryEnd = ['r110', 'r108 r109', 'r111 laundry', 'r113 spray', 'washing bathroom']
export const endRows = (aisle, side) => split(aisle === 4 && side < 0 ? laundryEnd : ends[aisle])

// Chilled and frozen cases, one door each, bottom shelf first.
const cases = {
  veg: ['32 33 32', '35 34 33', '34 32 35', '33 35 34', '34 33 32'],
  wrapped: ['20 23 20', '21 20 21', '22 23 22', '23 22 21', '21 20 23'],
  butter: ['27 27 24', '27 24 27', '24 27 24', 'snack 27 24', 'snack 24 snack'],
  cheese: ['24 24 27', '24 snack 24', '24 27 snack', 'snack snack 24', '24 snack 24'],
  yogurt: ['25 yogurt 26', 'yogurt 25 yogurt', '25 26 yogurt', 'yogurt yogurt 25', '26 25 yogurt'],
  cream: ['26 26 25', '26 25 yogurt', '25 26 27', '26 yogurt 25', '27 26 24'],
  milk: ['2 2 2', '2 2 50', '2 yogurt 2', 'eggs yogurt eggs', 'yogurt eggs 25'],
  chicken: ['29 29 30', '29 31 29', '29 30 29', '31 29 28', '29 28 31'],
  beef: ['30 30 29', '30 31 30', '30 29 30', '28 30 31', '30 31 29'],
  pork: ['31 31 30', '31 29 31', '31 30 31', '30 31 28', '31 28 29'],
  fish: ['28 28 31', '28 29 28', '28 31 28', '29 28 30', '28 30 29'],
  greens: ['chips chips peas', 'peas chips peas', 'peas berries peas', 'berries peas berries', 'chips berries peas'],
  pizza: ['fish fish pizza', 'pizza salami', 'salami pizza', 'salami pizza', 'fish pizza'],
  meals: ['lasagne curry', 'curry lasagne curry', 'lasagne curry lasagne', 'curry lasagne', 'lasagne curry'],
  ices: ['vanilla strawberry', 'strawberry vanilla', 'vanilla strawberry', 'lollies vanilla', 'lollies strawberry lollies'],
}
const doors = {
  '-1': [, , , , , , 'wrapped', 'wrapped', 'butter', 'cheese', 'yogurt', 'cream', 'milk'],
  1: ['veg', 'veg', 'veg', 'veg', 'greens', 'pizza', 'meals', 'ices', 'chicken', 'beef', 'pork', 'fish', 'chicken'],
}
export function coldRow(side, bay, row) {
  const rows = cases[doors[side][bay]]
  // Neighbouring vegetable bays start from a different crop.
  return rows[(row + (doors[side][bay] === 'veg' || doors[side][bay] === 'wrapped' ? bay : 0)) % 5].split(' ')
}
export const coldName = (side, bay) =>
  ({ butter: 'Butter & spreads', cheese: 'Cheese', yogurt: 'Yogurts', cream: 'Cream & desserts', milk: 'Eggs & milk', chicken: 'Chicken', beef: 'Beef', pork: 'Pork & sausages', fish: 'Fish', greens: 'Frozen vegetables', pizza: 'Pizza & fish', meals: 'Ready meals', ices: 'Ice cream', veg: ['Salad', 'Vegetables', 'Tomatoes', 'Greens'][bay], wrapped: 'Wrapped bread' })[doors[side][bay]]
