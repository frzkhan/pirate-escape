import brig from './brig.js';
import chart from './chart.js';
import compass from './compass.js';
import hoard from './hoard.js';
import medallion from './medallion.js';
import cipher from './cipher.js';
import castoff from './castoff.js';

// Stage order. Each stage: { id, title, place, intro, hints[3], outro, mount(root, api) }.
export const STAGES = [brig, chart, compass, hoard, medallion, cipher, castoff];
