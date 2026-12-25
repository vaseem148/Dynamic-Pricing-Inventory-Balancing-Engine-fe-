/** The first page: what Thaman is, four ways in, how it works, and what is made up. */
export const welcome = {
  'welcome.lead':
    'The pricing desk of a supermarket chain in the UAE. At night it learns how shoppers react to prices, in the morning it proposes new ones.',

  'welcome.roles': 'Come in as',
  'welcome.roles.hint':
    'No password. Your desk opens on 1 February 2027, one week before Ramadan. What you decide there changes only your market.',
  'welcome.enter': 'Come in',
  'welcome.waking':
    'The service is waking up. On its free host that takes up to a minute; the door opens by itself.',
  'welcome.back': '{name}, {day}: your desk is still there.',
  'welcome.back.go': 'Go on',

  'welcome.sample': 'A price that Thaman proposed',
  'welcome.sample.stop': 'Stop the examples',
  'welcome.sample.play': 'Show more examples',
  'welcome.sample.next': 'Next example',
  'welcome.before': 'Today it costs {price}.',
  'welcome.after':
    'So {price} instead of {was}. That earns about {money} more a week in one group of stores.',
  'welcome.profit': 'Profit a week compared with today, by price',
  'welcome.today': 'Today {price}',
  'welcome.new': 'New {price}',
  'welcome.curve':
    'Expected profit a week by price: at {next} it is about {money} more than at {today}, the price of today.',
  'welcome.why.cost_up': 'It costs {value} more to buy than when the old price was set.',
  'welcome.why.cost_down': 'It costs {value} less to buy than when the old price was set.',
  'welcome.why.loyal_buyers':
    'Few people walk away: when it costs 1% more, {value}% fewer are sold. For most products it is more.',
  'welcome.why.careful_buyers': 'People watch this price: when it costs 1% less, {value}% more are sold.',
  'welcome.why.brings_customers':
    'Everybody compares this price: when such prices fall by 1%, about {value}% more people come.',
  'welcome.why.rivals_higher': 'The other shops ask {value} more for it.',
  'welcome.why.rivals_lower': 'The other shops ask {value} less, and people know what it costs.',
  'welcome.why.stock_high': {
    one: 'What lies in the stores lasts for {count} day, longer than it should.',
    other: 'What lies in the stores lasts for {count} days, longer than it should.',
  },
  'welcome.why.stock_low': {
    one: 'What lies in the stores lasts only for {count} day.',
    other: 'What lies in the stores lasts only for {count} days.',
  },
  'welcome.why.event_near': {
    one: '{event} begins in {count} day, and people shop differently then.',
    other: '{event} begins in {count} days, and people shop differently then.',
  },
  'welcome.why.margin_thin': 'After what it costs to buy, only {value} of the price is left.',

  'welcome.story': 'One day in the life of a price',
  'welcome.night': 'At night it learns',
  'welcome.night.text':
    'Every dot is one week of {product}: further right it was dearer, further up more of it was sold. From two years of such weeks Thaman learns how people react, also to the neighbours on the shelf.',
  'welcome.night.picture': '{product}: the dearer the week, the fewer packs were sold',
  'welcome.night.dearer': 'dearer',
  'welcome.night.more': 'more sold',
  'welcome.morning': 'In the morning somebody decides',
  'welcome.morning.text':
    'Each new price comes with its reason, with the range in which it may be wrong, and with the rules it keeps. Nothing changes before a person says yes.',
  'welcome.shelf': 'When the doors open, the shelf shows it',
  'welcome.shelf.text':
    'The labels are asked for their new picture. Some do not answer. Then the till takes the lower of the two prices, because nobody pays more than the shelf says.',

  'welcome.truth': 'The shoppers are simulated, so every guess can be checked',
  'welcome.truth.text':
    'Six thousand made-up households shop in twenty made-up stores. What Thaman may only guess can therefore be looked up. Of {count} guesses how strongly people react to a price, this many came with a range that holds the truth:',
  'welcome.truth.aim': 'It says it is right nine times out of ten.',
  'welcome.truth.picture': 'Guess against truth for {count} prices: the closer to the line, the better',
  'welcome.truth.guess': 'guess',
  'welcome.truth.real': 'truth',
  'welcome.made': 'Made up',
  'welcome.made.1': 'Tamra Markets, its stores, brands, staff and shoppers',
  'welcome.made.2': 'Two years of sales, and every day from 18 January 2027 on',
  'welcome.made.3': 'The tills and the labels on the shelf',
  'welcome.real': 'Real',
  'welcome.real.1': 'The calendar: Ramadan, Eid, the shopping festivals, pay days, the heat',
  'welcome.real.2':
    'Nine groups of basic goods whose prices may only rise with a permission of the Ministry of Economy',
  'welcome.real.3': 'The mathematics, the server that closes a day at night, and the tests',

  'welcome.code': 'The code',
  'welcome.code.api': 'Server and science',
  'welcome.code.api.with': 'Python, Django, NumPy, PostgreSQL',
  'welcome.code.web': 'Web site',
  'welcome.code.web.with': 'TypeScript, React, TanStack Start',
} as const;
