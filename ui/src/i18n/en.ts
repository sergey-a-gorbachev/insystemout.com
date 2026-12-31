import type { Dictionary } from './ru'

export const en: Dictionary = {
  skip: 'Skip to content',
  header: { menu: 'Main menu', open: 'Open menu', close: 'Close menu', account: 'Your account', cart: 'Cart, items: {n}', language: 'Language', cookie: 'Cookies', home: 'Home' },
  consent: { label: 'Cookies', essential: 'Essential only', all: 'Allow all' },
  crumbs: 'Breadcrumbs',
  outOfStock: 'Sold out',
  gallery: { all: 'All photos', label: 'Product photos', photo: 'Photo {n}', prev: 'Previous photo', next: 'Next photo' },
  home: { audience: 'For whom', openMethod: 'Open the line', level: 'Rarity level', method: 'Line', price: 'Price', prev: 'Previous module', next: 'Next module', open: 'Open' },
  catalog: {
    audience: 'For whom', categories: 'Categories', filters: 'Filters', sort: 'Sort by', sortDefault: 'Featured', sortUp: 'Price: low to high', sortDown: 'Price: high to low',
    clear: 'Clear all', remove: 'Remove filter {x}', sizes: 'Size chart', more: 'Show {n} more', loading: 'Loading items', nothing: 'Nothing found', show: 'Show {x}',
    items: ['{n} item', '{n} items', '{n} items'],
  },
  product: {
    size: 'Size', version: 'Version', order: 'Order {size}', preorder: 'Pre-order', buy: 'Add {size} to cart', inCart: 'In your cart, size {size}', notify: 'Notify me', notifyText: 'We’ll write once, when it’s back.',
    notifySend: 'Notify me', notifyDone: 'Done. We’ll write to {email}', email: 'Email', agree: 'I agree, add to cart', refuse: 'Not now', layers: 'Layers', parts: 'Details', details: 'Cut', care: 'Care', print: 'Graphics', summary: 'Summary', thermo: 'Working temperature from {from} to {to} degrees Celsius',
  },
  codex: { nav: 'Help', topics: 'Topics', empty: 'Nothing matches your search', reset: 'Show everything' },
  sizes: { audience: 'For whom' },
  blog: { categories: 'Categories', more: 'Show {n} more', category: 'Category', contents: 'Contents', inArticle: 'In this article', others: 'More articles', all: 'All articles' },
  cart: {
    title: 'Cart', removed: '{x} was removed from your cart', undo: 'Undo', size: 'size', qty: 'Quantity', less: 'Fewer', more: 'More', remove: 'Remove', summary: 'Summary', code: 'Cheat code', apply: 'Apply', goods: 'Items', discount: 'Discount',
    delivery: 'Delivery', later: 'Calculated at checkout', total: 'Total', checkout: 'Check out', empty: 'Nothing here yet', emptyText: 'Add something from the catalog and it will show up here.', catalog: 'Open the catalog', undoAll: 'Bring items back', loading: 'Opening your cart',
  },
  checkout: {
    title: 'Checkout', steps: 'Steps', step: 'Checkout', express: 'Express checkout', or: 'or fill in the form', you: 'Your details', haveAccount: 'Already have an account?', login: 'Log in', delivery: 'Delivery', country: 'Country', way: 'Delivery method',
    payment: 'Payment', pay: 'Payment method', secure: 'You enter your card details on the payment provider’s secure page.', comment: 'Order comment', order: 'Your order', confirm: 'Confirmation', check: 'Fill in the marked fields and you can place the order.', mail: 'We’ll send a confirmation by email.',
  },
  done: {
    order: 'Order', next: 'What’s next', your: 'Your order', back: 'Back to the catalog', write: 'Contact us', open: 'Open the order', retry: 'Try paying again', loading: 'Checking your payment', missing: 'We can’t find this order',
    paid: ['Paid. Your order is in', 'We’ve emailed you a confirmation. If it’s not there, check your spam folder.'],
    pending: ['The bank is checking your payment', 'This usually takes a few minutes, sometimes a few days. There’s no need to pay again: we’ll write to you with the result.'],
    failed: ['Payment didn’t go through', 'You weren’t charged and your order is saved. Try another card or payment method.'],
  },
  login: {
    tabs: 'Log in or sign up', title: 'Log in', register: 'Sign up', reset: 'New password', nick: 'Username', nickHint: 'Only you and our team will see it', email: 'Email', emailHint: 'We’ll send a link to set a new password', password: 'Password', passwordHint: 'At least 8 characters', show: 'Show', hide: 'Hide',
    consent: 'I consent to data processing under the privacy policy', enter: 'Log in', create: 'Create account', send: 'Send the link', back: 'Back to log in', forgot: 'Forgot your password?', sent: 'If that account exists, the link is on its way.', why: 'Why have an account',
    reasons: ['Earn EXP and raise your access level', 'Buy locked items', 'Get a permanent discount and cheat codes', 'See your order history', 'Write to us directly through support requests'],
  },
  account: {
    title: 'Your account', logout: 'Log out', level: 'Access level', yourLevel: 'Your level', next: 'To the next level', exp: 'EXP', active: 'Active orders', sections: 'Account sections', orders: 'Orders', appeals: 'Support requests', loading: 'Opening your account',
    empty: 'Your first order will show up here', emptyText: 'Pay for it, track the parcel and start a return from here. Your first purchase earns EXP, which raises your access level.', choose: 'Choose something',
    pay: 'Pay', track: 'Track the parcel', giveBack: 'Start a return', ask: 'Ask about this order', topic: 'Topic', orderNo: 'Order number, if you have one', message: 'Message', messageHint: 'For a defect or a wrong item, attach photos when you reply to our email', send: 'Send', sent: 'Request sent. We’ll reply by email on working days, 11:00–20:00 (Moscow time).', history: 'History',
  },
  withdraw: {
    name: 'Full name', order: 'Order number', email: 'Email', emailHint: 'We’ll send the confirmation here', items: 'Which items you’re returning, if not all',
    submit: 'Withdraw from the contract', check: 'Check your details', confirm: 'Confirm withdrawal', change: 'Change', done: 'Withdrawal received {date}. We’ve sent a copy to {email}.',
  },
  lost: { title: 'Anomaly: page not found', text: 'The page you’re looking for may have been removed, or never existed on this planet.', catalog: 'To the catalog', home: 'To the home page' },
  pause: { title: 'System update in progress', text: 'The site will be back soon. For anything urgent, write to insystemout@yandex.ru.', retry: 'Reload the page', mail: 'Send an email' },
  error: { offline: 'No connection to the server. Check your internet and try again.', retry: 'Try again', required: 'Please fill in this field', email: 'Check the email address' },
}
