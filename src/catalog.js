const published = [
  {
    id: 'the-nervous-birthday-cake',
    title: 'The Nervous Birthday Cake',
    featured: true,
    description: null,
    characters: ['Cake', 'Ave', 'Lola', 'Adam'],
    pageText: [
      'Ave wanted to surprise her big brother with something extra special.',
      '“Hi Lola!” Ave said excitedly. “Can you make a birthday cake for Adam?”'
    ],
    locations: ['bakery'],
    url: 'https://www.amazon.co.uk/dp/B0HR9KV5L1',
  },
  {
    id: 'the-bad-pancake',
    title: 'The Bad Pancake',
    description: 'Meet Pancake, a funny and energetic friend who always means well... but somehow leaves a mess behind.',
    characters: ['Pancake'],
    pageText: [
      'The pancake looked furious, glaring at everyone. “Why don’t you guys eat a healthy breakfast for once instead of always eating us pancakes?! Well, you won’t be eating me!”',
      'Before anyone could react, the Bad Pancake kicked the breakfast off the table with a tremendous CRASH!. The plates, the cups, the pancakes and syrup went flying everywhere! Then, he hopped off the table and ran out into the garden.'
    ],
    locations: ['bakery'],
    url: 'https://www.amazon.co.uk/dp/B0DZC7THN5',
  },
  {
    id: 'the-gift-of-the-boba-tea',
    title: 'The Gift of the Boba Tea',
    description: 'When Adam gives Ave a mysterious present, something amazing happens. Add water... and Boba comes to life!',
    credit: 'Taryn and Gareth Allen',
    characters: ['Ave', 'Adam', 'Boba'],
    pageText: [
      'Ave was a bright and curious girl who loved surprises. One day, her big brother, Adam, gave her a beautifully wrapped gift box.',
      '“What’s inside?” Ave asked excitedly as she tore off the wrapping.'
    ],
    locations: ['cafe'],
    url: 'https://www.amazon.co.uk/dp/B0DXDK97HS',
  },
  {
    id: 'the-crazy-taco',
    title: 'The Crazy Taco',
    description: 'Taco is funny, fast and full of ideas. But every time he helps around the house, things get wonderfully out of control.',
    characters: ['Taco', 'Ave'],
    pageText: [
      'Suddenly, the bag rustled and wobbled. Something inside began to move! Ave opened the bag carefully and gasped.',
      'Instead of just her yummy tacos, she found a small, cute taco with a zany expression and wild hair made of lettuce and cheese! The taco blinked and grinned. “Hi! I’m Taco!” it said cheerfully.'
    ],
    locations: [],
    url: 'https://www.amazon.co.uk/dp/B0FW4ZP3YM',
  }
]

export const books = published.map(book => ({
  featured: false,
  status: 'published',
  credit: 'Taryn Allen',
  ...book,
  locations: ['bookshop', ...book.locations],
  path: '/books/' + book.id,
  cover: '/library/' + book.id + '-cover.webp',
  pages: book.pageText.map((_, index) => '/library/' + book.id + '-page' + (index + 1) + '.webp')
})).sort((a, b) => Number(b.featured) - Number(a.featured))

export const featuredBook = books.find(book => book.featured)
export const author = {
  name: 'Taryn Allen',
  portrait: '/library/taryn.webp',
  words: [
    'I started making books on coloured paper. I wrote the stories, drew the pictures, clipped the pages together and carried them everywhere. They got a bit battered because I loved them so much!',
    'My dad saw how proud I was, so we turned my stories into real digital books. We used technology and AI to help bring the characters to life, and the first book looked so good that we decided to publish it on Amazon.',
    'I want my stories to make kids smile, feel understood and remember that growing up can be tricky sometimes — but they are never alone.'
  ]
}
