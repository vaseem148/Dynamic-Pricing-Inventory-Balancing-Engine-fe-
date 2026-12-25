/** The electronic shelf labels: one label, the shelf of a store, all stores. */
export const labels = {
  'labels.state.right': 'Shows the right price',
  'labels.state.waiting': 'The new price is on its way',
  'labels.state.silent': 'Does not answer, shows the old price',

  'labels.title': 'Shelf labels',
  'labels.lead':
    'Every price stands on an electronic label. A few never answer the first time, and some have to be put right by hand.',
  'labels.right': 'of all labels show the right price',
  'labels.rightOf': '{right} of {all}',
  'labels.lastNight': { one: '{count} label changed last night', other: '{count} labels changed last night' },
  'labels.lastNight.none': 'No label had to change last night',
  'labels.firstTry': '{percent} answered at the first try',
  'labels.silent': { one: '{count} label is silent', other: '{count} labels are silent' },
  'labels.waiting': { one: '{count} label is on its way', other: '{count} labels are on their way' },
  'labels.allRight': 'All right',
  'labels.stores': 'The stores, the ones that need somebody first',
  'labels.stores.hint': 'Every small field is one label.',
  'labels.open': 'Open the shelf',
  'labels.key.right': 'right',
  'labels.key.waiting': 'on its way',
  'labels.key.silent': 'silent',

  'labels.files': 'The same prices for the tills and the shop on the net',
  'labels.files.hint':
    'Tills never take more than the shelf says: for a silent label the file has the lower of the two prices.',
  'labels.files.tills': 'Tills of this store (CSV)',
  'labels.files.shop': 'Shop on the net (JSON)',
  'labels.files.store': 'Store',

  'labels.store.back': 'All stores',
  'labels.store.change': 'Another store',
  'labels.store.lead': 'The shelf as it stands today: {products} with their labels.',
  'labels.show': 'What to show',
  'labels.show.all': 'All',
  'labels.show.needs': 'Need somebody',
  'labels.show.new': 'New today',
  'labels.show.stickers': 'With a red sticker',
  'labels.category': 'Category',
  'labels.category.all': 'All categories',
  'labels.search': 'Search this shelf',
  'labels.none': 'No label fits',
  'labels.none.why': 'Choose another category, or show all labels of this store.',
  'labels.none.show': 'Show all labels',

  'labels.mend': 'Put right',
  'labels.mend.one': 'Put right: the label of {name}',
  'labels.mend.all': { one: 'Put {count} label right', other: 'Put {count} labels right' },
  'labels.mend.done': {
    one: '{count} label shows the right price',
    other: '{count} labels show the right price',
  },
  'labels.mend.title': { one: 'This label does not answer', other: 'These {count} labels do not answer' },
  'labels.mend.hint':
    'They were asked three times in the night and still show the old price. Somebody has to go there with a new battery.',
  'labels.should': 'Should show {price}. Until then the till takes {till}.',
  'labels.since': 'since {day}',
} as const;
