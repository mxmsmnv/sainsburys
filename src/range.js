import barilla7 from '../assets/packs/barilla7.webp'
import barilla8 from '../assets/packs/barilla8.webp'
import barilla4 from '../assets/packs/barilla4.webp'
import barilla6 from '../assets/packs/barilla6.webp'
import tilda2 from '../assets/packs/tilda2.webp'
import tilda4 from '../assets/packs/tilda4.webp'
import dolmio6 from '../assets/packs/dolmio6.webp'
import dolmio8 from '../assets/packs/dolmio8.webp'
import heinz9 from '../assets/packs/heinz9.webp'
import heinz2 from '../assets/packs/heinz2.webp'
import heinz3 from '../assets/packs/heinz3.webp'
import heinz8 from '../assets/packs/heinz8.webp'
import tomato2 from '../assets/packs/tomato2.webp'
import tomato9 from '../assets/packs/tomato9.webp'
import border1 from '../assets/packs/border1.webp'
import border2 from '../assets/packs/border2.webp'
import border5 from '../assets/packs/border5.webp'
import border9 from '../assets/packs/border9.webp'
import border3 from '../assets/packs/border3.webp'
import lindt0 from '../assets/packs/lindt0.webp'
import lindt1 from '../assets/packs/lindt1.webp'
import lindt3 from '../assets/packs/lindt3.webp'
import lindt5 from '../assets/packs/lindt5.webp'
import cadbury0 from '../assets/packs/cadbury0.webp'
import cadbury4 from '../assets/packs/cadbury4.webp'
import cadbury6 from '../assets/packs/cadbury6.webp'
import nescafe0 from '../assets/packs/nescafe0.webp'
import nescafe7 from '../assets/packs/nescafe7.webp'
import nescafe8 from '../assets/packs/nescafe8.webp'
import quaker1 from '../assets/packs/quaker1.webp'
import quaker3 from '../assets/packs/quaker3.webp'
import quaker8 from '../assets/packs/quaker8.webp'
import san2 from '../assets/packs/san2.webp'
import after0 from '../assets/packs/after0.webp'
import kettle0 from '../assets/packs/kettle0.webp'
import kettle1 from '../assets/packs/kettle1.webp'
import kettle2 from '../assets/packs/kettle2.webp'
import kettle6 from '../assets/packs/kettle6.webp'
import doritos1 from '../assets/packs/doritos1.webp'
import doritos2 from '../assets/packs/doritos2.webp'
import ready2 from '../assets/packs/ready2.webp'
import toffee2 from '../assets/packs/toffee2.webp'

// Price in pence. Width, height and depth are in millimetres.
export const range = [
  ['Barilla Fusilli 500g', 175, '#102967', barilla7, 'box', 160, 225, 76], // 57
  ['Barilla Penne Rigate 500g', 175, '#102967', barilla8, 'box', 160, 225, 76], // 58
  ['Barilla Gluten Free Tortiglioni 400g', 245, '#234e83', barilla4, 'box', 175, 247, 76], // 59
  ['Barilla Cannelloni 250g', 210, '#0c2460', barilla6, 'box', 245, 119, 68], // 60
  ['Tilda Pure Basmati 250g', 125, '#203068', tilda2, 'pouch', 153, 223, 78], // 61
  ['Tilda Jasmine Rice 250g', 145, '#e9a325', tilda4, 'pouch', 153, 223, 78], // 62
  ['Dolmio Bolognese 500g', 255, '#a52e13', dolmio6, 'sauce', 110, 211, 110], // 63
  ['Dolmio Tomato & Cheese 500g', 255, '#cf5922', dolmio8, 'sauce', 110, 211, 110], // 64
  ['Heinz Tomato Soup 400g', 145, '#dc151b', heinz9, 'tin', 108, 153, 108], // 65
  ['Heinz Chicken Soup 400g', 145, '#e7221b', heinz2, 'tin', 108, 153, 108], // 66
  ['Heinz Vegetable Soup 400g', 145, '#d41c16', heinz3, 'tin', 108, 153, 108], // 67
  ['Heinz Mushroom Soup 400g', 145, '#dc141c', heinz8, 'tin', 108, 153, 108], // 68
  ['Branston Baked Beans 410g', 100, '#26232a', tomato2, 'tin', 108, 154, 108], // 69
  ['Heinz Five Beanz 415g', 140, '#167686', tomato9, 'tin', 108, 154, 108], // 70
  ['Border Dark Chocolate Gingers 150g', 220, '#3f2119', border1, 'box', 277, 92, 70], // 71
  ['Border Lemon Drizzle Melts 150g', 220, '#ffc124', border2, 'box', 277, 92, 70], // 72
  ['Walkers Shortbread Fingers 160g', 260, '#c52025', border5, 'box', 133, 250, 64], // 73
  ['Walkers Choc Chip Shortbread 150g', 265, '#9e191f', border9, 'box', 119, 253, 69], // 74
  ['Tunnock’s Tea Cakes 6 pack', 165, '#ffd638', border3, 'box', 241, 164, 73], // 75
  ['Lindt Excellence 70% 100g', 300, '#201e1c', lindt0, 'bar', 115, 258, 26], // 76
  ['Lindt Dark Mint 100g', 325, '#163520', lindt1, 'bar', 115, 258, 26], // 77
  ['Lindt Intense Orange 100g', 325, '#5f3021', lindt3, 'bar', 115, 258, 26], // 78
  ['Lindt Excellence 85% 100g', 300, '#211d1c', lindt5, 'bar', 115, 258, 26], // 79
  ['Cadbury Dairy Milk 180g', 225, '#472381', cadbury0, 'bar', 242, 98, 31], // 80
  ['Cadbury Fruit & Nut 180g', 250, '#4e2484', cadbury4, 'bar', 242, 98, 31], // 81
  ['Cadbury Crunchie 180g', 250, '#57268f', cadbury6, 'bar', 242, 98, 31], // 82
  ['Nescafé Gold Blend 95g', 425, '#472819', nescafe0, 'coffee', 100, 232, 100], // 83
  ['Nescafé Gold Decaf 95g', 445, '#472819', nescafe7, 'coffee', 100, 232, 100], // 84
  ['Nescafé Double Choc Mocha 7 pack', 265, '#b29266', nescafe8, 'box', 148, 227, 82], // 85
  ['Quaker Original 10 x 27g', 275, '#f5f3ed', quaker1, 'box', 177, 259, 76], // 86
  ['Quaker Variety 9 x 33g', 325, '#913923', quaker3, 'box', 177, 259, 76], // 87
  ['Quaker Banana 10 x 35g', 325, '#d0a12b', quaker8, 'box', 177, 259, 76], // 88
  ['San Pellegrino Limonata 330ml', 135, '#f1df65', san2, 'can', 96, 177, 96], // 89
  ['After Eight Mint Thins 300g', 325, '#122922', after0, 'box', 277, 89, 78], // 90
  ['Kettle Balsamic Vinegar 5 x 30g', 235, '#18236a', kettle0, 'pouch', 174, 304, 104], // 91
  ['Kettle Sweet Chilli 130g', 195, '#c32334', kettle1, 'pouch', 192, 265, 91], // 92
  ['Kettle Mature Cheddar 150g', 215, '#ffc439', kettle2, 'pouch', 182, 279, 104], // 93
  ['Kettle Lightly Salted 130g', 195, '#fcf2e1', kettle6, 'pouch', 192, 265, 91], // 94
  ['Doritos Chilli Heatwave 180g', 225, '#aa1d18', doritos1, 'pouch', 193, 281, 105], // 95
  ['Doritos Cool Original 180g', 225, '#128ac0', doritos2, 'pouch', 193, 281, 105], // 96
  ['Walkers Ready Salted 150g', 185, '#b41925', ready2, 'pouch', 172, 281, 95], // 97
  ['Butterkist Toffee Popcorn 170g', 215, '#a51817', toffee2, 'pouch', 210, 267, 115], // 98
]
