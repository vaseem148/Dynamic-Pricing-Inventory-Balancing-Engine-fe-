export const rules = {
  'rules.title': 'The rules that every price keeps',
  'rules.intro':
    'Thaman looks for better prices only inside these limits, and nobody can approve one outside them.',
  'rules.saved': 'Rules saved',
  'rules.savedWhen': 'They count from tonight, when the next prices are worked out.',
  'rules.usual': 'The usual rules',
  'rules.onlyManager': 'Only a pricing manager changes the rules. You can see here what each of them means.',
  'rules.changed': {
    one: '{count} rule changed, not saved yet',
    other: '{count} rules changed, not saved yet',
  },
  'rules.was': 'was {value}',
  'rules.usually': 'usually {value}',

  'rules.group.price': 'How far a price may go',
  'rules.group.priceHint': 'No proposal leaves these limits, however much it would earn.',
  'rules.group.shelf': 'How often the shelf may change',
  'rules.group.shelfHint': 'Shoppers trust a shelf that is quiet.',
  'rules.group.proof': 'When a new price is worth proposing',
  'rules.group.proofHint': 'Less certainty brings more proposals, and more of them wrong.',

  'rules.name.least_margin_percent': 'Least margin',
  'rules.what.least_margin_percent':
    'Every price covers the cost of the product, the VAT, and at least this much on top.',
  'rules.means.least_margin_percent': 'What costs {cost} stands on the shelf for {lowest} or more.',
  'rules.name.known_value_percent': 'Prices that everybody knows',
  'rules.what.known_value_percent':
    'Milk, rice, eggs, water: people compare these between shops. They may be this much dearer than the other shops on average, no more.',
  'rules.means.known_value_percent': 'When the others ask {others} on average, ours is {most} at most.',
  'rules.name.price_level_percent': 'The whole basket',
  'rules.what.price_level_percent':
    'How much dearer everything together may become, beyond what the costs explain. More profit should not come from a dearer shop.',
  'rules.means.price_level_zero': 'Together, the prices rise only as far as the costs do.',
  'rules.means.price_level_more': 'Together, the prices may rise {percent}% more than the costs.',
  'rules.means.price_level_less':
    'Together, the prices have to stay {percent}% below what the costs explain.',
  'rules.name.largest_markdown_percent': 'Largest markdown',
  'rules.what.largest_markdown_percent':
    'Fresh goods are never marked down by more than this, not even on their last day.',
  'rules.means.largest_markdown_percent': 'Something that usually costs {price} never goes below {lowest}.',
  'rules.name.permission': 'Rises that need a permission',
  'rules.what.permission':
    'Basics such as eggs, rice, milk, oil and bread get dearer only with a permission of the Ministry of Economy.',
  'rules.means.permission_on':
    'Thaman may propose such a rise. It then says that a permission is needed, and somebody has to ask for it.',
  'rules.means.permission_off': 'Thaman never proposes these dearer, only cheaper.',

  'rules.name.largest_step_percent': 'Largest step',
  'rules.what.largest_step_percent': 'How far a price may move in one go, up or down.',
  'rules.means.largest_step_percent': 'From {price}, the next price lies between {low} and {high}.',
  'rules.name.rest_days': 'Rest between two changes',
  'rules.what.rest_days': 'How long a price is left alone after a change, whatever happens.',
  'rules.means.rest_days': {
    one: 'The same price changes {count} time a year at most.',
    other: 'The same price changes {count} times a year at most.',
  },
  'rules.name.labels_per_night': 'Changes per store and night',
  'rules.what.labels_per_night':
    'How many labels one store changes in one night. If there are more, the most valuable ones go first.',
  'rules.means.labels_per_night': {
    one: 'In the morning a shop has at most {count} new price to look at.',
    other: 'In the morning a shop has at most {count} new prices to look at.',
  },

  'rules.name.sure_percent': 'How sure Thaman has to be',
  'rules.what.sure_percent':
    'A price is proposed only when it is better than today\u2019s with at least this certainty.',
  'rules.means.sure_percent':
    'Of 100 such prices at least {good} should earn more than before. Up to {bad} may turn out worse.',
} as const;
