// Bounds are UV coordinates in thousandths of each original square packshot.
import corn from '../assets/packs/k32.webp'
import nut from '../assets/packs/k0.webp'
import fibre from '../assets/packs/k4.webp'
import special from '../assets/packs/k18.webp'
import berries from '../assets/packs/k33.webp'
import bran from '../assets/packs/k2.webp'
import breakfast from '../assets/packs/Tw4.webp'
import lady from '../assets/packs/Tw8.webp'
import mint from '../assets/packs/Tw7.webp'
import lemon from '../assets/packs/Tw3.webp'
import orange from '../assets/packs/or8.webp'
import flower from '../assets/packs/ap2.webp'
import ginger from '../assets/packs/ap3.webp'
import rhubarb from '../assets/packs/ap6.webp'
import mango from '../assets/packs/Ru1.webp'
import passion from '../assets/packs/Ru2.webp'
import guava from '../assets/packs/Ru3.webp'

export const real = [
  ['Kellogg’s Corn Flakes 450g', 245, '#f7f5ea', corn, 199, 28, 800, 969],
  ['Kellogg’s Crunchy Nut 460g', 350, '#ffb319', nut, 201, 29, 798, 967],
  ['Kellogg’s Fruit ’n Fibre 375g', 295, '#948cd7', fibre, 125, 30, 875, 970],
  ['Special K Original 440g', 335, '#fbfaf7', special, 169, 30, 829, 970],
  ['Special K Red Berries 500g', 395, '#faf9f5', berries, 200, 31, 798, 968],
  ['Kellogg’s Bran Flakes 500g', 280, '#099ad3', bran, 200, 28, 798, 969],
  ['Twinings English Breakfast', 485, '#e39219', breakfast, 40, 52, 955, 944],
  ['Twinings Lady Grey', 495, '#9d9e9c', lady, 40, 54, 954, 945],
  ['Twinings Pure Peppermint', 515, '#e8d888', mint, 37, 43, 965, 944],
  ['Twinings Lemon & Ginger', 515, '#ebce5b', lemon, 29, 43, 971, 958],
  ['Eager Orange 1L', 185, '#f07806', orange, 340, 94, 659, 966],
  ['Cawston Apple & Elderflower 1L', 155, '#e9ecd9', flower, 363, 103, 633, 937],
  ['Cawston Apple & Ginger 1L', 250, '#e5e5d1', ginger, 356, 104, 642, 939],
  ['Cawston Apple & Rhubarb 1L', 255, '#f6ece2', rhubarb, 370, 107, 625, 924],
  ['Rubicon Mango 1L', 165, '#0871b5', mango, 302, 105, 697, 965],
  ['Rubicon Passion 1L', 165, '#b52082', passion, 302, 105, 697, 965],
  ['Rubicon Deluxe Guava 1L', 190, '#a42657', guava, 302, 105, 697, 965],
]
export function dimensions(id, height) {
  const [, , , , l, t, r, b] = real[id - 40]
  return [
    (height * (r - l)) / (b - t),
    height,
    id < 46 ? 0.069 : id < 50 ? 0.119 : id < 54 ? 0.096 : 0.084,
  ]
}
