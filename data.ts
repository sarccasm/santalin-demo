export const phone = '+380 50 290 59 89'
export const tel = 'tel:+380502905989'
export const instagram = 'https://www.instagram.com/santalin.cv/'
export const career = 'https://docs.google.com/forms/d/e/1FAIpQLSdz_0KuK4thBFtN2XhNymy2rYjBQepmU8lYkwU4b3nrix2W6A/viewform'
export const locations = [
  { source: 'Шоурум · Instagram', address: 'Чернівці, вул. Героїв Майдану, 118', route: 'https://www.google.com/maps/dir/?api=1&destination=Чернівці%2C+вулиця+Героїв+Майдану+118', verifyBeforePublishing: true },
  { source: 'Локація · Google Maps', address: 'Чернівці, вул. Калинівська, 13-Б', route: 'https://maps.app.goo.gl/puHWQGpYv36BYx4NA', verifyBeforePublishing: true },
]

export const categories = [
  {id:'basins', name:'Умивальники', image:1},
  {id:'vanities', name:'Тумби', image:2},
  {id:'cabinets', name:'Пенали', image:3},
  {id:'sets', name:'Комплекти меблів', image:4},
  {id:'mirrors', name:'Дзеркала', image:5},
  {id:'fixtures', name:'Сантехніка', image:6},
]

type Variant = { width?: number, color: string, price: number }
type Product = {
  id: string, category: string, image: number, name: string, material: string,
  mount: string, contents: string, height?: number, depth?: number, variants: Variant[]
}
const productsByCategory: Omit<Product, 'id' | 'image' | 'category'>[][] = [
  [
    {name:'Умивальник «Луна»', material:'Кераміка', mount:'Накладний', contents:'Керамічний умивальник', height:14, depth:37, variants:[{width:50,color:'Білий',price:3890},{width:60,color:'Білий',price:4590}]},
    {name:'Умивальник «Лінія»', material:'Кераміка', mount:'Накладний', contents:'Керамічний умивальник', height:13, depth:40, variants:[{width:45,color:'Білий',price:4250},{width:55,color:'Білий',price:4890}]},
  ],
  [
    {name:'Тумба «Рельєф»', material:'МДФ', mount:'Підвісний', contents:'Тумба з двома шухлядами', height:53, depth:45, variants:[{width:60,color:'Дуб',price:10400},{width:80,color:'Дуб',price:12200},{width:80,color:'Горіх',price:12900}]},
    {name:'Тумба «Тінь»', material:'МДФ', mount:'Підвісний', contents:'Тумба з двома шухлядами', height:50, depth:45, variants:[{width:80,color:'Горіх',price:11800},{width:100,color:'Горіх',price:13700}]},
  ],
  [
    {name:'Пенал «Пісок»', material:'МДФ', mount:'Підвісний', contents:'Пенал із полицями', height:150, depth:32, variants:[{width:35,color:'Пісочний',price:7890},{width:40,color:'Пісочний',price:8500}]},
    {name:'Пенал «Світло»', material:'МДФ', mount:'Підлоговий', contents:'Пенал із полицями', height:165, depth:34, variants:[{width:35,color:'Білий',price:7490}]},
  ],
  [
    {name:'Комплект «Дуб»', material:'МДФ і кераміка', mount:'Підвісний', contents:'Тумба та керамічний умивальник', height:55, depth:46, variants:[{width:60,color:'Дуб',price:14500},{width:80,color:'Дуб',price:16800}]},
    {name:'Комплект «Олива»', material:'МДФ і кераміка', mount:'Підвісний', contents:'Тумба та керамічний умивальник', height:56, depth:47, variants:[{width:80,color:'Оливковий',price:16900},{width:100,color:'Оливковий',price:18900}]},
  ],
  [
    {name:'Дзеркало «Коло»', material:'Скло', mount:'Настінний', contents:'Дзеркало з LED-підсвічуванням', variants:[{width:60,color:'Без рами',price:5100},{width:80,color:'Без рами',price:6500}]},
    {name:'Дзеркало «Контур»', material:'Скло', mount:'Настінний', contents:'Дзеркало з LED-підсвічуванням', height:80, variants:[{width:50,color:'Без рами',price:5600}]},
  ],
  [
    {name:'Змішувач «Бронза»', material:'Латунь', mount:'На умивальник', contents:'Змішувач, комплект кріплення та підведення', height:17, variants:[{color:'Бронзовий',price:3290}]},
    {name:'Змішувач «Графіт»', material:'Латунь', mount:'На умивальник', contents:'Змішувач, комплект кріплення та підведення', height:19, variants:[{color:'Чорний',price:3650}]},
  ],
]
export const products: Product[] = [0,1].flatMap(variant => productsByCategory.map((group,index) => ({
  ...group[variant], id: 'DEMO-' + String(variant * 6 + index + 1).padStart(3,'0'),
  category: categories[index].id, image: variant * 6 + index + 1,
})))

export const projects = [
  {id:'oak', image:13, name:'Теплий дуб і травертин', detail:'Матовий камінь і виразна фактура дерева. Підвісна тумба відкриває підлогу та полегшує прибирання.'},
  {id:'olive', image:14, name:'Оливкові акценти й терацо', detail:'Приглушений зелений поєднується зі світлим терацо, а високий пенал додає закритого зберігання.'},
]
