export type CompatibilityStatus =
  'Community-tested' | 'Unknown' | 'Reported unsupported' | 'Verified'

export interface Palette {
  name: string
  colors: string[]
}

export interface Gradient extends Palette {
  category: string
}

export interface StudioSymbol {
  name: string
  value: string
  category: string
  status: CompatibilityStatus
  keywords: string
}

export interface Frame {
  name: string
  left: string
  right: string
  category: string
  status: CompatibilityStatus
}

export interface Template {
  name: string
  category: string
  text: string
  color: string
}

export const basicColors: Record<string, string> = {
  '#000000': 'Black',
  '#ffffff': 'White',
  '#808080': 'Gray',
  '#ff0000': 'Red',
  '#ffa500': 'Orange',
  '#ffff00': 'Yellow',
  '#00ff00': 'Lime',
  '#008000': 'Green',
  '#008080': 'Teal',
  '#00ffff': 'Cyan',
  '#0000ff': 'Blue',
  '#000080': 'Navy',
  '#800080': 'Purple',
  '#ff00ff': 'Magenta',
  '#ffc0cb': 'Pink',
  '#a52a2a': 'Brown',
}

export const palettes: Palette[] = [
  { name: 'Basic', colors: Object.keys(basicColors) },
  {
    name: 'Sakura',
    colors: ['#69354d', '#a65573', '#d986a0', '#efaec3', '#f8dce5', '#8b996f'],
  },
  {
    name: 'Starsea',
    colors: ['#302f63', '#514f93', '#897bba', '#b19cd4', '#99c7db', '#f0cd88'],
  },
  {
    name: 'Aurora',
    colors: ['#244653', '#306b72', '#53aa9c', '#99d4b0', '#8a7cba', '#563e7c'],
  },
  {
    name: 'Winter',
    colors: ['#33465e', '#5b7895', '#83a3bb', '#b7d1dd', '#e2edf1', '#a39ab1'],
  },
  {
    name: 'Matcha',
    colors: ['#384632', '#5d714c', '#8eaa6f', '#b8c794', '#ded7ad', '#8e7052'],
  },
  {
    name: 'Sunset',
    colors: ['#683755', '#ac4f63', '#dc7764', '#f3a378', '#f4ce91', '#8b617c'],
  },
  {
    name: 'Ocean',
    colors: ['#1b4c62', '#276d82', '#4391a1', '#77bfbf', '#b6ddcf', '#e5d8b6'],
  },
  {
    name: 'Spring garden',
    colors: ['#385b47', '#779761', '#a4bf81', '#c797ad', '#e7a9ba', '#e3ca8c'],
  },
  {
    name: 'Peach sorbet',
    colors: ['#713c42', '#ac5956', '#dc8570', '#f4b490', '#f7d3a9', '#d99d8d'],
  },
  {
    name: 'Lavender dreams',
    colors: ['#443651', '#71527e', '#9475a6', '#b896c4', '#d9c3e1', '#e5d4cf'],
  },
  {
    name: 'Autumn forest',
    colors: ['#53392d', '#865230', '#b36d3c', '#d6a658', '#68714a', '#3f5641'],
  },
  {
    name: 'Moonlight',
    colors: ['#2c3550', '#4d5970', '#7d879a', '#adb9cc', '#d6dfdf', '#c2ad8e'],
  },
  {
    name: 'Cotton candy',
    colors: ['#643d79', '#a967a2', '#d596c2', '#efc4da', '#a5cce4', '#6288ad'],
  },
  {
    name: 'Tropical paradise',
    colors: ['#204c53', '#247966', '#60aa78', '#d0ca61', '#f19859', '#be6264'],
  },
  {
    name: 'Cozy neutrals',
    colors: ['#4e3e37', '#756150', '#99836b', '#baa98f', '#ddd0b6', '#f1e6d6'],
  },
]

export const gradients: Gradient[] = [
  {
    name: 'Lavender haze',
    category: 'Pastel',
    colors: ['#aa87cf', '#c3a6de', '#ded2ee'],
  },
  {
    name: 'Peach glow',
    category: 'Warm',
    colors: ['#ef9d82', '#f8b79b', '#fbd8b2'],
  },
  {
    name: 'Ocean mist',
    category: 'Cool',
    colors: ['#73b8c6', '#9bcfc8', '#c8e3d4'],
  },
  {
    name: 'Rose garden',
    category: 'Nature',
    colors: ['#b76c8e', '#dea7b2', '#c5b994'],
  },
  {
    name: 'Golden hour',
    category: 'Warm',
    colors: ['#d6885d', '#e5a15f', '#f4cf85'],
  },
  {
    name: 'Starsea',
    category: 'Celestial',
    colors: ['#5b5194', '#9786bf', '#90c8d6'],
  },
  {
    name: 'Mint macaron',
    category: 'Pastel',
    colors: ['#7eb9a0', '#b1d6ba', '#efe3bb'],
  },
  {
    name: 'Pink milk',
    category: 'Pastel',
    colors: ['#c886a4', '#eab8c8', '#f5dbe0'],
  },
  {
    name: 'Winter window',
    category: 'Seasonal',
    colors: ['#557c9d', '#9ebfd4', '#dce9ed'],
  },
  {
    name: 'Maple path',
    category: 'Seasonal',
    colors: ['#7f4040', '#ba683f', '#dfae5e'],
  },
  {
    name: 'First crocus',
    category: 'Seasonal',
    colors: ['#70518d', '#b598c2', '#9db481'],
  },
  {
    name: 'Meteor shower',
    category: 'Celestial',
    colors: ['#354269', '#726895', '#d4a58e'],
  },
  {
    name: 'Moon over water',
    category: 'Celestial',
    colors: ['#4b5978', '#94a0c2', '#cddcdd'],
  },
  {
    name: 'Wildflower prism',
    category: 'Rainbow',
    colors: ['#cc7584', '#eab06b', '#8cb180', '#74aeba', '#a486ba'],
  },
  {
    name: 'Rain on glass',
    category: 'Rainbow',
    colors: ['#777aa9', '#80aabe', '#9bc7af', '#e6cc92', '#d99eaf'],
  },
  {
    name: 'Ribbon parade',
    category: 'Rainbow',
    colors: ['#b54b75', '#db8a58', '#a7b85e', '#43968a', '#7f73b8'],
  },
  {
    name: 'Tea leaves',
    category: 'Nature',
    colors: ['#3a6753', '#80a66c', '#ced196'],
  },
  {
    name: 'Moss and stone',
    category: 'Nature',
    colors: ['#496851', '#91a18a', '#b9afa2'],
  },
  {
    name: 'Apricot jam',
    category: 'Warm',
    colors: ['#ab4b4c', '#df7962', '#efbc85'],
  },
  {
    name: 'Blue hour',
    category: 'Cool',
    colors: ['#444b82', '#798bb7', '#aec3dd'],
  },
  {
    name: 'Glacier lake',
    category: 'Cool',
    colors: ['#377687', '#78b2bb', '#d0e4df'],
  },
  {
    name: 'Plum velvet',
    category: 'Elegant',
    colors: ['#56364f', '#925b78', '#cba2a0'],
  },
  {
    name: 'Antique brass',
    category: 'Elegant',
    colors: ['#5d5146', '#9e875e', '#d3bc86'],
  },
  {
    name: 'Black pearl',
    category: 'Elegant',
    colors: ['#353d4f', '#646178', '#a2a0ad'],
  },
  {
    name: 'Dragonfruit',
    category: 'Vibrant',
    colors: ['#a32e77', '#d9538b', '#ec8b80'],
  },
  {
    name: 'Tangerine pop',
    category: 'Vibrant',
    colors: ['#c6584c', '#f38a4d', '#efc75b'],
  },
  {
    name: 'Parakeet',
    category: 'Vibrant',
    colors: ['#217a77', '#55b86b', '#bad458'],
  },
  { name: 'Pencil line', category: 'Minimal', colors: ['#454957', '#8d929b'] },
  { name: 'Oat paper', category: 'Minimal', colors: ['#8d7b68', '#d2c3ab'] },
  { name: 'Blue ink', category: 'Minimal', colors: ['#324968', '#8693a5'] },
  {
    name: 'Candle wick',
    category: 'Warm',
    colors: ['#76413a', '#b87750', '#e2c387'],
  },
  {
    name: 'Sea lavender',
    category: 'Nature',
    colors: ['#69618d', '#9889ab', '#8fb2aa'],
  },
  {
    name: 'Frosted berry',
    category: 'Seasonal',
    colors: ['#884559', '#be849b', '#d6c1d4'],
  },
  {
    name: 'Polar lights',
    category: 'Celestial',
    colors: ['#36557e', '#5caaae', '#afc688'],
  },
]

// The community-tested label applies to the exact sequence shown. Evidence and
// platform limitations are documented in docs/compatibility-matrix.md.
export const symbols: StudioSymbol[] = [
  {
    name: 'Five-point star',
    value: '☆',
    category: 'Celestial',
    status: 'Community-tested',
    keywords: 'open outline night sky',
  },
  {
    name: 'Wildflower',
    value: '✿',
    category: 'Flowers and nature',
    status: 'Community-tested',
    keywords: 'petal garden spring bloom',
  },
  {
    name: 'Open heart',
    value: '♡',
    category: 'Hearts',
    status: 'Community-tested',
    keywords: 'outline love friendship',
  },
  {
    name: 'Cloud',
    value: '☁',
    category: 'Weather',
    status: 'Community-tested',
    keywords: 'cloudy rain sky',
  },
  {
    name: 'Eighth note',
    value: '♪',
    category: 'Music',
    status: 'Community-tested',
    keywords: 'song melody single',
  },
  {
    name: 'Cut diamond',
    value: '◇',
    category: 'Shapes',
    status: 'Community-tested',
    keywords: 'outline jewel crystal',
  },
  {
    name: 'Star at night',
    value: '★',
    category: 'Celestial',
    status: 'Community-tested',
    keywords: 'filled star night sky',
  },
  {
    name: 'Crescent',
    value: '☾',
    category: 'Celestial',
    status: 'Unknown',
    keywords: 'moon night waxing',
  },
  {
    name: 'Four-point sparkle',
    value: '✧',
    category: 'Celestial',
    status: 'Unknown',
    keywords: 'sparkle twinkle diamond',
  },
  {
    name: 'White floret',
    value: '❀',
    category: 'Flowers and nature',
    status: 'Community-tested',
    keywords: 'open flower petals blossom',
  },
  {
    name: 'Spoked bloom',
    value: '✽',
    category: 'Flowers and nature',
    status: 'Community-tested',
    keywords: 'asterisk floral petal',
  },
  {
    name: 'Clover suit',
    value: '♣',
    category: 'Flowers and nature',
    status: 'Community-tested',
    keywords: 'club leaf lucky cards',
  },
  {
    name: 'Solid heart',
    value: '♥',
    category: 'Hearts',
    status: 'Community-tested',
    keywords: 'filled love affection',
  },
  {
    name: 'Love letter',
    value: 'ღ',
    category: 'Hearts',
    status: 'Unknown',
    keywords: 'romance swirl',
  },
  {
    name: 'Sunshine',
    value: '☀',
    category: 'Weather',
    status: 'Community-tested',
    keywords: 'sun clear summer',
  },
  {
    name: 'Umbrella',
    value: '☂',
    category: 'Weather',
    status: 'Community-tested',
    keywords: 'rain shower canopy',
  },
  {
    name: 'Winter visitor',
    value: '☃',
    category: 'Seasonal',
    status: 'Community-tested',
    keywords: 'snowman winter snow',
  },
  {
    name: 'Snow crystal',
    value: '❄',
    category: 'Seasonal',
    status: 'Unknown',
    keywords: 'flake ice winter',
  },
  {
    name: 'Beamed notes',
    value: '♫',
    category: 'Music',
    status: 'Community-tested',
    keywords: 'double eighth song dance',
  },
  {
    name: 'Sixteenth notes',
    value: '♬',
    category: 'Music',
    status: 'Community-tested',
    keywords: 'beam tune quick',
  },
  {
    name: 'Quarter note',
    value: '♩',
    category: 'Music',
    status: 'Community-tested',
    keywords: 'music beat single',
  },
  {
    name: 'Ink circle',
    value: '●',
    category: 'Shapes',
    status: 'Community-tested',
    keywords: 'round dot filled',
  },
  {
    name: 'Ring',
    value: '○',
    category: 'Shapes',
    status: 'Community-tested',
    keywords: 'circle open round',
  },
  {
    name: 'Tiny diamond',
    value: '◆',
    category: 'Shapes',
    status: 'Community-tested',
    keywords: 'rhombus filled gem',
  },
  {
    name: 'Triangle',
    value: '△',
    category: 'Shapes',
    status: 'Community-tested',
    keywords: 'mountain tent outline',
  },
  {
    name: 'Check mark',
    value: '✓',
    category: 'Shapes',
    status: 'Community-tested',
    keywords: 'tick complete yes',
  },
  {
    name: 'East',
    value: '→',
    category: 'Arrows',
    status: 'Community-tested',
    keywords: 'right direction east path',
  },
  {
    name: 'West',
    value: '←',
    category: 'Arrows',
    status: 'Community-tested',
    keywords: 'left direction west path',
  },
  {
    name: 'Upward',
    value: '↑',
    category: 'Arrows',
    status: 'Community-tested',
    keywords: 'top north higher',
  },
  {
    name: 'Downward',
    value: '↓',
    category: 'Arrows',
    status: 'Community-tested',
    keywords: 'bottom south lower',
  },
  {
    name: 'Two ways',
    value: '↔',
    category: 'Arrows',
    status: 'Community-tested',
    keywords: 'left right exchange trade',
  },
  {
    name: 'Uphill',
    value: '↗',
    category: 'Arrows',
    status: 'Community-tested',
    keywords: 'diagonal upper right high rising',
  },
  {
    name: 'Corner quotes',
    value: '「」',
    category: 'Borders and brackets',
    status: 'Community-tested',
    keywords: 'japanese single opening closing',
  },
  {
    name: 'Double corner quotes',
    value: '『』',
    category: 'Borders and brackets',
    status: 'Community-tested',
    keywords: 'double book corner frame',
  },
  {
    name: 'Lenticular brackets',
    value: '【】',
    category: 'Borders and brackets',
    status: 'Community-tested',
    keywords: 'black title bracket pair',
  },
  {
    name: 'Shell brackets',
    value: '〔〕',
    category: 'Borders and brackets',
    status: 'Community-tested',
    keywords: 'tortoise parenthesis pair',
  },
  {
    name: 'Fine rule',
    value: '─',
    category: 'Dividers',
    status: 'Community-tested',
    keywords: 'horizontal thin line border',
  },
  {
    name: 'Double rule',
    value: '═',
    category: 'Dividers',
    status: 'Community-tested',
    keywords: 'horizontal thick border line',
  },
  {
    name: 'Centered dot',
    value: '•',
    category: 'Dividers',
    status: 'Community-tested',
    keywords: 'bullet list punctuation',
  },
  {
    name: 'Middle dot',
    value: '・',
    category: 'Dividers',
    status: 'Community-tested',
    keywords: 'japanese middle dot punctuation',
  },
  {
    name: 'Wave',
    value: '～',
    category: 'Dividers',
    status: 'Community-tested',
    keywords: 'wave flowing tilde',
  },
  {
    name: 'Trail off',
    value: '…',
    category: 'Expressions',
    status: 'Community-tested',
    keywords: 'ellipsis thinking pause',
  },
  {
    name: 'Emphatic surprise',
    value: '¡',
    category: 'Expressions',
    status: 'Community-tested',
    keywords: 'upside down exclamation punctuation',
  },
  {
    name: 'A little curious',
    value: '¿',
    category: 'Expressions',
    status: 'Community-tested',
    keywords: 'upside down question curious',
  },
  {
    name: 'Quiet smile',
    value: '(•‿•)',
    category: 'Kaomoji',
    status: 'Community-tested',
    keywords: 'face friendly greeting happy',
  },
  {
    name: 'Heart eyes',
    value: '(｡♥‿♥｡)',
    category: 'Kaomoji',
    status: 'Community-tested',
    keywords: 'face affection love',
  },
  {
    name: 'Cat nap',
    value: '(=^.^=)',
    category: 'Kaomoji',
    status: 'Unknown',
    keywords: 'cat whiskers sleepy',
  },
  {
    name: 'Autumn leaf',
    value: '🍁',
    category: 'Seasonal',
    status: 'Unknown',
    keywords: 'maple autumn leaf emoji',
  },
  {
    name: 'Infinity',
    value: '∞',
    category: 'Marks',
    status: 'Community-tested',
    keywords: 'forever endless loop',
  },
  {
    name: 'Reference mark',
    value: '※',
    category: 'Marks',
    status: 'Community-tested',
    keywords: 'remark annotation notice',
  },
  {
    name: 'Degree sign',
    value: '°',
    category: 'Marks',
    status: 'Community-tested',
    keywords: 'degrees angle small circle',
  },
]

// The first four pairs have community evidence. Other arrangements remain
// unverified even when a player has tested their individual glyphs.
export const frames: Frame[] = [
  {
    name: 'Book corners',
    left: '「',
    right: '」',
    category: 'Elegant brackets',
    status: 'Community-tested',
  },
  {
    name: 'Double corners',
    left: '『',
    right: '』',
    category: 'Elegant brackets',
    status: 'Community-tested',
  },
  {
    name: 'Garden tags',
    left: '【',
    right: '】',
    category: 'Elegant brackets',
    status: 'Community-tested',
  },
  {
    name: 'Shell edges',
    left: '〔',
    right: '〕',
    category: 'Elegant brackets',
    status: 'Community-tested',
  },
  {
    name: 'Two little stars',
    left: '☆ ',
    right: ' ☆',
    category: 'Celestial',
    status: 'Unknown',
  },
  {
    name: 'Night sky',
    left: '★ · ',
    right: ' · ★',
    category: 'Celestial',
    status: 'Unknown',
  },
  {
    name: 'Pressed flowers',
    left: '✿ ',
    right: ' ✿',
    category: 'Flowers',
    status: 'Unknown',
  },
  {
    name: 'Flower chain',
    left: '❀ · ',
    right: ' · ❀',
    category: 'Flowers',
    status: 'Unknown',
  },
  {
    name: 'Love note',
    left: '♡ ',
    right: ' ♡',
    category: 'Hearts',
    status: 'Unknown',
  },
  {
    name: 'Little valentine',
    left: '♥ · ',
    right: ' · ♥',
    category: 'Hearts',
    status: 'Unknown',
  },
  {
    name: 'Margin dots',
    left: '• ',
    right: ' •',
    category: 'Minimal',
    status: 'Unknown',
  },
  {
    name: 'Fine rules',
    left: '─ ',
    right: ' ─',
    category: 'Minimal',
    status: 'Unknown',
  },
  {
    name: 'Snowday',
    left: '☃ ',
    right: ' ☃',
    category: 'Seasonal',
    status: 'Unknown',
  },
  {
    name: 'Summer days',
    left: '☀ ',
    right: ' ☀',
    category: 'Seasonal',
    status: 'Unknown',
  },
  {
    name: 'Happy visitor',
    left: '(•‿•) ',
    right: '',
    category: 'Cute expressions',
    status: 'Unknown',
  },
  {
    name: 'Shy smile',
    left: '( ',
    right: ' )',
    category: 'Cute expressions',
    status: 'Unknown',
  },
]

export const templates: Template[] = [
  {
    name: 'Market welcome',
    category: 'Greenmarket',
    text: 'Greenmarket is open!\nCome see what grew this week.',
    color: '#447755',
  },
  {
    name: 'Good crop day',
    category: 'Greenmarket',
    text: '{Crop} is up {Percent}% today. Bring your harvest!',
    color: '#996633',
  },
  {
    name: 'Last basket',
    category: 'Greenmarket',
    text: 'Last call for today’s market. Thank you for stopping by!',
    color: '#995544',
  },
  {
    name: 'Meet by the stall',
    category: 'Greenmarket',
    text: 'Trading at the market this afternoon. Look for the flower stall.',
    color: '#776644',
  },
  {
    name: 'A tomato tip',
    category: 'Greenmarket',
    text: 'Tomato growers, check today’s prices before you sell.',
    color: '#aa5544',
  },
  {
    name: 'Open until dusk',
    category: 'Greenmarket',
    text: 'Market hours: {Hours}\nThere’s room for one more basket.',
    color: '#667744',
  },
  {
    name: 'Counting the crates',
    category: 'Greenmarket',
    text: 'Market closed while I count the crates. Back soon!',
    color: '#885533',
  },
  {
    name: 'Seedling neighbors',
    category: 'Greenmarket',
    text: 'First harvest? Come compare prices with me.',
    color: '#447755',
  },
  {
    name: 'Snow visitors',
    category: 'Weather and exploration',
    text: 'Snow is falling on my planet. Meet me by the dock!',
    color: '#557799',
  },
  {
    name: 'Rain check',
    category: 'Weather and exploration',
    text: 'The rain is here. Bring a rod and we’ll fish the shore.',
    color: '#446688',
  },
  {
    name: 'Bugs after breakfast',
    category: 'Weather and exploration',
    text: 'Creature hunt after breakfast. Let’s check the long grass.',
    color: '#557744',
  },
  {
    name: 'Low tide walk',
    category: 'Weather and exploration',
    text: 'Beachcombers welcome. I’m starting at the far end of the shore.',
    color: '#337777',
  },
  {
    name: 'A small expedition',
    category: 'Weather and exploration',
    text: 'First trip to {Place}. Who wants to explore with me?',
    color: '#776699',
  },
  {
    name: 'Cloud watching',
    category: 'Weather and exploration',
    text: 'Watch the clouds with me until the first star comes out.',
    color: '#666699',
  },
  {
    name: 'Fish with company',
    category: 'Weather and exploration',
    text: 'Fishing at {Spot}. Bring a spare story for the quiet bits.',
    color: '#336677',
  },
  {
    name: 'Catch of the day',
    category: 'Weather and exploration',
    text: 'Still looking for {Creature}. Anyone up for a shoreline walk?',
    color: '#557755',
  },
  {
    name: 'Front gate',
    category: 'Social',
    text: 'First visit? The path from the dock leads straight to my garden.',
    color: '#886677',
  },
  {
    name: 'Make a friend',
    category: 'Social',
    text: 'Looking for a friend to trade visits with. Come say hello!',
    color: '#995577',
  },
  {
    name: 'Thank the visitors',
    category: 'Social',
    text: 'Thanks for watering the flowers. The whole bed is blooming!',
    color: '#557744',
  },
  {
    name: 'Tea for two',
    category: 'Social',
    text: 'There’s another cup on the table if you’d like to visit.',
    color: '#996644',
  },
  {
    name: 'Morning greeting',
    category: 'Social',
    text: 'Good morning, Starsea. What’s growing on your planet?',
    color: '#776699',
  },
  {
    name: 'New arrival',
    category: 'Social',
    text: 'Just planted my first little garden. Visitors welcome ♡',
    color: '#995577',
  },
  {
    name: 'Meetup time',
    category: 'Social',
    text: 'Come by at {Time}. I’ll wait for you beside the dock.',
    color: '#446688',
  },
  {
    name: 'Guest book',
    category: 'Social',
    text: 'If you walk around today, tell me your favorite corner.',
    color: '#775577',
  },
  {
    name: 'Outfit today',
    category: 'Creative',
    text: 'OOTD ☆ I dressed to match the sky over my planet.',
    color: '#885577',
  },
  {
    name: 'Blueprint shelf',
    category: 'Creative',
    text: 'Sharing my {Build} blueprint. I’d love to see your version!',
    color: '#556688',
  },
  {
    name: 'Home tour',
    category: 'Creative',
    text: 'Home tour! Start with the reading nook beside the window.',
    color: '#995544',
  },
  {
    name: 'Before and after',
    category: 'Creative',
    text: 'Yesterday this was a field. Today it’s my little courtyard.',
    color: '#557755',
  },
  {
    name: 'Golden light',
    category: 'Creative',
    text: 'Same dock, new light. I waited all afternoon for this photo.',
    color: '#996633',
  },
  {
    name: 'Window seat',
    category: 'Creative',
    text: 'Built a window seat so I can watch the rain from inside.',
    color: '#776655',
  },
  {
    name: 'Photo spot',
    category: 'Creative',
    text: 'Photo spot at {Place}. Turn toward the water for the best view.',
    color: '#446688',
  },
  {
    name: 'Catwalk by the sea',
    category: 'Creative',
    text: 'Pier outfit parade! Wear something that makes you smile.',
    color: '#995577',
  },
  {
    name: 'Flower exchange',
    category: 'Trading',
    text: 'Flower swap! I have {Have} and I’m growing {Want} next.',
    color: '#885577',
  },
  {
    name: 'Looking for wood',
    category: 'Trading',
    text: 'Building a bench. Does anyone have spare wood to trade?',
    color: '#775533',
  },
  {
    name: 'Trade by the gate',
    category: 'Trading',
    text: 'Trade table beside the gate. Ask me about anything on display.',
    color: '#447755',
  },
  {
    name: 'Extra seedlings',
    category: 'Trading',
    text: 'Extra seedlings looking for a garden. What grows well on yours?',
    color: '#557744',
  },
  {
    name: 'Finish a set',
    category: 'Trading',
    text: 'Looking for {Item} to finish my room. Tell me what you need.',
    color: '#775588',
  },
  {
    name: 'Crop exchange',
    category: 'Trading',
    text: 'Trading crops after the harvest. Bring a little of your favorite.',
    color: '#776633',
  },
  {
    name: 'Catch up at the rack',
    category: 'Trading',
    text: 'I’ll be beside the trading rack if you want to swap.',
    color: '#557788',
  },
  {
    name: 'Trade complete',
    category: 'Trading',
    text: 'Found the last piece for my kitchen. Thank you for the trade!',
    color: '#996644',
  },
  {
    name: 'Starsea lullaby',
    category: 'Aesthetic',
    text: 'The last light on the water looks like a tiny fallen star.',
    color: '#665588',
  },
  {
    name: 'New season',
    category: 'Aesthetic',
    text: 'The first snow landed on my scarecrow’s nose.',
    color: '#557799',
  },
  {
    name: 'Planet welcome',
    category: 'Aesthetic',
    text: 'Welcome to my little planet. Take the long way through the flowers.',
    color: '#557755',
  },
  {
    name: 'One more chair',
    category: 'Aesthetic',
    text: 'Bought one chair. Rearranged the entire house.',
    color: '#996655',
  },
  {
    name: 'Leaf in my pocket',
    category: 'Aesthetic',
    text: 'Came home with a pocketful of leaves and absolutely no plan.',
    color: '#776644',
  },
  {
    name: 'Evening ritual',
    category: 'Aesthetic',
    text: 'Lamps on, kettle warm, garden gate open.',
    color: '#996655',
  },
  {
    name: 'Slow morning',
    category: 'Aesthetic',
    text: 'Today’s plan: find a sunny patch and see who stops by.',
    color: '#886644',
  },
  {
    name: 'Stargazer',
    category: 'Aesthetic',
    text: 'Counting stars from my doorstep. I keep losing my place.',
    color: '#665588',
  },
]
