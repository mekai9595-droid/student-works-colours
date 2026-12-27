/* Everything a client can pick. Edit names, colours and wording here. */
window.SW = window.SW || {};

// Three hex colours per blend: main, second, accent.
SW.COLOURS = {
  red:       { name: 'Red', c: ['#a47261', '#8f6152', '#b28472'], mix: .5 },
  redchar:   { name: 'Red and charcoal', c: ['#a06d5c', '#605350', '#835f55'], mix: .9 },
  tan:       { name: 'Tan and brown', c: ['#b1916c', '#8c6d52', '#a07e5c'], mix: .9 },
  brown:     { name: 'Brown', c: ['#82644e', '#6d5341', '#93745c'], mix: .6 },
  grey:      { name: 'Grey', c: ['#96938c', '#838079', '#a5a199'], mix: .5 },
  greyblend: { name: 'Grey blend', c: ['#9c9891', '#6c6b6a', '#847f79'], mix: .9 },
  charcoal:  { name: 'Charcoal', c: ['#5b5a59', '#4a4a4b', '#6a6866'], mix: .5 },
  beige:     { name: 'Beige', c: ['#c8b594', '#b9a482', '#d2c3a6'], mix: .5 },
  beigetan:  { name: 'Beige and tan', c: ['#c4ad89', '#a98c69', '#b79f83'], mix: .9 },
  lightgrey: { name: 'Light grey', c: ['#b9b6af', '#aaa7a0', '#c4c1ba'], mix: .4 },
  bluegrey:  { name: 'Blue-grey', c: ['#7f888d', '#6b747a', '#8d9290'], mix: .7 },
  mixed:     { name: 'Mixed', c: ['#8d8f8d', '#ab8a66', '#8d6c5d'], mix: .8 },
  natural:   { name: 'Natural grey', c: ['#b3b0a8', '#a8a59d', '#bcb9b1'], mix: .4 },
};

SW.TYPES = {
  herringbone: { surface: 'interlock', name: 'Brick, herringbone', colours: ['red', 'redchar', 'tan', 'grey', 'charcoal'] },
  running:     { surface: 'interlock', name: 'Brick, straight rows', colours: ['red', 'redchar', 'tan', 'grey', 'charcoal'] },
  cobble:      { surface: 'interlock', name: 'Tumbled cobble', colours: ['greyblend', 'tan', 'charcoal', 'redchar'] },
  mixed:       { surface: 'interlock', name: 'Mixed rectangles', colours: ['greyblend', 'beigetan', 'charcoal', 'tan'] },
  textured:    { surface: 'interlock', name: 'Textured stone', colours: ['beigetan', 'greyblend', 'tan', 'mixed', 'charcoal'] },
  slab:        { surface: 'interlock', name: 'Large modern slabs', colours: ['lightgrey', 'charcoal', 'beige'] },
  zigzag:      { surface: 'interlock', name: 'Zigzag', colours: ['red', 'grey', 'brown', 'charcoal'] },
  flagstone:   { surface: 'interlock', name: 'Flagstone', colours: ['bluegrey', 'tan', 'mixed'] },
  stampslate:  { surface: 'concrete', name: 'Stamped, slate blocks', colours: ['greyblend', 'tan', 'brown', 'charcoal'] },
  stampstone:  { surface: 'concrete', name: 'Stamped, random stone', colours: ['greyblend', 'tan', 'brown', 'charcoal'] },
  broom:       { surface: 'concrete', name: 'Plain, broom finish', colours: ['natural', 'charcoal', 'tan'] },
};

SW.BORDERS = {
  none:     { name: 'No border' },
  charcoal: { name: 'Charcoal', c: ['#4f4e4e', '#434344'] },
  red:      { name: 'Red', c: ['#96604f', '#845242'] },
  tan:      { name: 'Tan', c: ['#ad8f6b', '#997a59'] },
  grey:     { name: 'Light grey', c: ['#b1aea7', '#a09d96'] },
};

// Benefits come from the maker's product page and bag.
SW.SAND = { name: 'Gator Maxx G2', img: 'assets/gator-maxx-g2.png', facts: ['Helps prevent weeds, ants and washout', 'Rain safe in 15 minutes', 'No dust and no haze on your stone', 'Fills joints up to 4 inches wide'] };
SW.GRIP = { name: 'Seal Grip', img: 'assets/seal-grip.jpg', facts: ['Adds traction to shiny finishes', 'Rounded, so it is comfortable on bare feet', 'Stronger than sand'] };
SW.SANDS = {
  beige: { name: 'Beige', hex: '#a8906c', tip: 'Warm. Suits brown and red.' },
  slate: { name: 'Slate Grey', hex: '#656865', tip: 'Neutral. Suits grey and mixed.' },
  ivory: { name: 'Ivory', hex: '#cbc3b9', tip: 'Bright. Shows off the pattern.' },
  black: { name: 'Black Diamond', hex: '#1b1b1c', tip: 'Bold. Crisp, dark lines.' },
};

// rich: how much the colour deepens. gloss: how much it reflects. rough: how blurry the reflection is.
SW.UNSEALED = { rich: 0, gloss: 0, rough: .7 };
SW.FINISHES = {
  natural: { name: 'Natural', only: 'concrete', rich: .12, gloss: .12, rough: .5, tip: 'The least shine.' },
  matte:   { name: 'Matte', rich: .3, gloss: .3, rough: .42, tip: 'Protected. Little to no shine.' },
  semi:    { name: 'Semi-Gloss', rich: .68, gloss: .75, rough: .22, grip: true, tip: 'Soft shine, richer colour.' },
  high:    { name: 'High Gloss', rich: 1, gloss: 1, rough: .075, grip: true, tip: 'The wet look. Deepest colour.' },
};

SW.SEALERS = {
  interlock: { name: 'Seal King Paving Stone Sealer', img: 'assets/sealer-paver.jpg', facts: ['Lasts up to 3 years', 'Protects against oil, dirt and salt', 'Enhances the colour of the stone', 'Makes cleaning easier', 'Touch dry in 30 minutes, drivable after 8 hours'] },
  concrete:  { name: 'Seal King Concrete Sealer', img: 'assets/sealer-concrete.jpg', facts: ['Protects against oil, dirt, salt and UV', 'Makes cleaning easier', 'Touch dry in 30 minutes, drivable after 8 hours', 'Protects against thermal cracking, hair checking and dust'] },
};
