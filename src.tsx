import { createRoot } from 'react-dom/client'
import { useEffect, useRef, useState, type FormEvent, type ReactNode } from 'react'
import { ArrowDown, ArrowLeft, ArrowRight, ArrowUpRight, Box, ChevronDown, Grid2X2, Heart, Camera, MapPin, Menu, Minus, PackageCheck, Phone, Plus, Ruler, Search, ShoppingBag, SlidersHorizontal, X, ZoomIn } from 'lucide-react'
import { career, categories, instagram, locations, phone, products, projects, tel } from './data'
import './style.css'

const images = import.meta.glob<string>('./images/*.webp', { eager: true, query: '?inline', import: 'default' })
const asset = (key: number | string) => images['./images/' + key + '.webp']
const photo = (key: number | string, alt: string, eager = false) => <img src={asset(key)} alt={alt} loading={eager ? 'eager' : 'lazy'} decoding={eager ? 'sync' : 'async'} />
const money = (value: number) => new Intl.NumberFormat('uk-UA').format(value) + ' грн'
const productLink = (id: string) => '#/product/' + id
const catalogLink = (category = '') => '#/catalog' + (category ? '/' + category : '')
const nav = [['service','Ванна під ключ'],['projects','Наші проєкти'],['about','Про нас'],['delivery','Доставка та оплата'],['contacts','Контакти']]
type Item = { id: string, variant: number, qty: number }
type Product = (typeof products)[number]

function useSaved<T,>(key: string, initial: T) {
  const [value, setValue] = useState<T>(() => {
    try { return JSON.parse(localStorage.getItem(key) ?? 'null') ?? initial } catch { return initial }
  })
  useEffect(() => { try { localStorage.setItem(key, JSON.stringify(value)) } catch { /* storage disabled */ } }, [key, value])
  return [value, setValue] as const
}

function App() {
  const [route, setRoute] = useState(location.hash.slice(1) || '/')
  const [menu, setMenu] = useState('')
  const [term, setTerm] = useState('')
  const [favorites, setFavorites] = useSaved<string[]>('santalin-favorites', [])
  const [cart, setCart] = useSaved<Item[]>('santalin-cart', [])
  const [notice, setNotice] = useState('')
  const main = useRef<HTMLElement>(null)
  const [path, query] = route.split('?')
  const [, page, sub] = path.split('/')
  const category = categories.find(c => c.id === sub)
  const product = products.find(p => p.id === sub)
  const search = new URLSearchParams(query).get('q') ?? ''
  const activeCart = cart.flatMap(row => {
    const entry = products.find(p => p.id === row.id)
    const option = entry?.variants[row.variant]
    return entry && option && row.qty > 0 ? [{ ...row, product: entry, option }] : []
  })
  const count = activeCart.reduce((total,row) => total + row.qty, 0)
  const total = activeCart.reduce((sum,row) => sum + row.qty * row.option.price, 0)

  useEffect(() => {
    const change = () => {
      setRoute(location.hash.slice(1) || '/')
      setMenu('')
      window.scrollTo(0, 0)
      main.current?.focus({preventScroll:true})
    }
    window.addEventListener('hashchange', change)
    return () => window.removeEventListener('hashchange', change)
  }, [])
  useEffect(() => { if (notice) { const timer = setTimeout(() => setNotice(''), 3000); return () => clearTimeout(timer) } }, [notice])
  useEffect(() => {
    const titles: Record<string,string> = { catalog:category?.name ?? 'Каталог товарів', product:product?.name ?? 'Товар', favorites:'Обране', cart:'Кошик', checkout:'Оформлення замовлення', service:'Ванна кімната під ключ', projects:'Наші проєкти', about:'Про компанію', delivery:'Доставка та оплата', contacts:'Контакти', career:'Кар’єра', custom:'Меблі за індивідуальними розмірами' }
    document.title = (titles[page] ?? 'Усе для ванної кімнати') + ' | SANTALIN'
    setTerm(search)
  }, [route, page, category, product, search])

  function submitSearch(event: FormEvent) {
    event.preventDefault()
    location.hash = catalogLink() + (term.trim() ? '?q=' + encodeURIComponent(term.trim()) : '')
    setMenu('')
  }
  function toggleFavorite(id: string) {
    setFavorites(previous => previous.includes(id) ? previous.filter(key => key !== id) : [...previous,id])
  }
  function changeQuantity(id: string, variant: number, qty: number) {
    setCart(previous => {
      const exists = previous.some(row => row.id === id && row.variant === variant)
      if (!exists) return [...previous,{id,variant,qty}]
      return previous.flatMap(row => row.id !== id || row.variant !== variant ? [row] : qty > 0 ? [{...row,qty}] : [])
    })
  }
  function add(id: string, variant: number, qty: number) {
    setCart(previous => {
      const exists = previous.some(row => row.id === id && row.variant === variant)
      return exists ? previous.map(row => row.id === id && row.variant === variant ? {...row,qty:Math.min(99,row.qty+qty)} : row) : [...previous,{id,variant,qty}]
    })
    setNotice('Товар додано до кошика')
  }
  function card(p: Product, variantIndex = 0) {
    const saved = favorites.includes(p.id)
    const first = p.variants[variantIndex]
    const link = productLink(p.id) + (variantIndex ? '?variant=' + variantIndex : '')
    return <article className="product-card" key={p.id}>
      <div className="product-image"><a href={link}>{photo(p.image,p.name)}</a><button type="button" className={'favorite icon-btn ' + (saved ? 'saved' : '')} aria-label={'Обране · ' + p.name} aria-pressed={saved} onClick={() => toggleFavorite(p.id)}><Heart size={19}/></button></div>
      <small>{categories.find(c => c.id === p.category)?.name} · Демо</small>
      <h3><a href={link}>{p.name}</a></h3>
      <p>{first.width ? first.width + ' см · ' : ''}{p.material}</p>
      <div className="product-bottom"><strong>{p.variants.length > 1 ? 'від ' : ''}{money(first.price)}</strong>{p.variants.length > 1 ? <a href={link} className="icon-btn" aria-label={'Обрати параметри · ' + p.name}><ArrowUpRight size={19}/></a> : <button className="icon-btn" type="button" aria-label={'Додати в кошик · ' + p.name} onClick={() => add(p.id,0,1)}><ShoppingBag size={18}/></button>}</div>
    </article>
  }
  const groups = categories.map(c => <a key={c.id} href={catalogLink(c.id)}>{c.name}<ArrowUpRight size={15}/></a>)
  let content: ReactNode
  if (!page) content = <>
    <section className="hero">
      <div className="hero-text"><div className="eyebrow"><span/> ЧЕРНІВЦІ · МЕБЛІ ТА САНТЕХНІКА</div>
      <h1>Ваша ванна кімната починається з <em>SANTALIN</em></h1>
      <p>Меблі, сантехніка та продумані рішення для вашого простору. Від окремого умивальника до комплексного облаштування ванної кімнати.</p>
      <div className="actions"><a className="btn" href={catalogLink()}>Переглянути каталог <ArrowRight size={18}/></a><a className="text-link" href="#/service">Підібрати ванну під ключ <ArrowUpRight size={17}/></a></div></div>
      <figure className="hero-image">{photo('hero','Ванна кімната з дубовою тумбою та світлим каменем',true)}<figcaption>Ілюстрація інтер’єру</figcaption></figure>
    </section>
    <section className="benefits" aria-label="Переваги">
      {[[Ruler,'Індивідуальні розміри','Меблі під ваш простір','custom'],[PackageCheck,'Комплексний підбір','Меблі й сантехніка разом','service'],[Box,'3D-візуалізація','Безкоштовно для вашого проєкту','service'],[MapPin,'Шоурум у Чернівцях','Дивитися адреси','contacts']].map(([Symbol,title,copy,link]) => {
        const Icon = Symbol as typeof Ruler
        return <a key={String(title)} href={'#/'+link}><Icon size={23}/><span><strong>{String(title)}</strong><small>{String(copy)}</small></span></a>
      })}
    </section>
    <section className="section"><div className="section-heading"><h2>Категорії каталогу</h2><a className="text-link" href={catalogLink()}>Усі товари <ArrowUpRight size={17}/></a></div><div className="category-grid">
      {categories.map(c => <a className="category" key={c.id} href={catalogLink(c.id)}><div>{photo(c.image,c.name)}</div><strong>{c.name}<ArrowUpRight size={17}/></strong></a>)}
    </div></section>
    <section className="section"><div className="section-heading"><div><h2>Знайдіть своє рішення</h2><p className="muted">Демонстраційні товари та ціни</p></div><a className="text-link" href={catalogLink()}>До каталогу <ArrowUpRight size={17}/></a></div><div className="product-grid">{[products[6],products[7],products[9],products[10]].map(p=>card(p))}</div></section>
    <section className="feature"><figure>{photo(16,'Деталі виготовлення дубових меблів')}<figcaption>Ілюстрація матеріалу й виробництва</figcaption></figure><div><h2>Меблі за вашими розмірами</h2><p>Підберемо формат для ніші, місце для зберігання та колір фасадів. Розрахунок залежить від розмірів і комплектації.</p><a className="btn" href="#/custom">Запросити розрахунок <ArrowRight size={17}/></a></div></section>
    <section className="feature feature-dark"><div><h2>Ванна кімната під ключ</h2><p>Підберемо меблі й сантехніку, узгодимо комплектацію та покажемо, як усе виглядатиме у вашому просторі, на безкоштовній 3D-візуалізації.</p><a className="btn light" href="#/service">Дізнатися про послугу <ArrowRight size={17}/></a></div><figure>{photo('service','Світла ванна кімната з горіховою тумбою та душовою зоною')}<figcaption>Ілюстрація інтер’єру</figcaption></figure></section>
    <section className="section"><div className="section-heading"><div><h2>Ідеї для готового інтер’єру</h2><p className="muted">Концепції для демонстрації</p></div><a className="text-link" href="#/projects">Наші проєкти <ArrowUpRight size={17}/></a></div><ProjectGrid/></section>
    <section className="feature"><figure>{photo(15,'Ілюстрація експозиції меблів для ванної')}<figcaption>Ілюстрація експозиції</figcaption></figure><div><h2>Завітайте до шоуруму</h2><p>Чернівці, вул. Героїв Майдану, 118. Перед візитом уточніть адресу та години роботи телефоном.</p><a className="btn" href="#/contacts">Контакти й маршрути <ArrowRight size={17}/></a></div></section>
  </>
  else if (page === 'catalog' && (!sub || category)) content = <Catalog key={route} category={category?.id} search={search} card={card}/>
  else if (page === 'product' && product) content = <ProductPage key={route} product={product} saved={favorites.includes(product.id)} initialVariant={Number(new URLSearchParams(query).get('variant'))} toggleFavorite={toggleFavorite} add={add} card={card}/>
  else if (page === 'favorites') content = <Page title="Обране">{favorites.length ? <div className="product-grid">{products.filter(p => favorites.includes(p.id)).map(p=>card(p))}</div> : <Empty title="Тут будуть ваші обрані товари" detail="Натисніть на сердечко біля товару, щоб повернутися до нього пізніше."/>}</Page>
  else if (page === 'cart') content = <Page title="Кошик">{!count ? <Empty title="У кошику поки порожньо"/> : <div className="order-layout"><div>{activeCart.map(row => <article className="cart-row" key={row.id + ':' + row.variant}><a href={productLink(row.id)}>{photo(row.product.image,row.product.name)}</a><div><h3><a href={productLink(row.id)}>{row.product.name}</a></h3><p>{variantLabel(row.option)}</p><strong>{money(row.option.price * row.qty)}</strong></div><Quantity qty={row.qty} change={qty => changeQuantity(row.id,row.variant,qty)}/><button className="icon-btn" aria-label={'Видалити · '+row.product.name} onClick={() => changeQuantity(row.id,row.variant,0)}><X size={18}/></button></article>)}</div><aside className="summary"><h2>Разом</h2><p className="summary-total">{money(total)}</p><p>Вартість доставки уточнюється окремо.</p><a className="btn" href="#/checkout">Оформити замовлення <ArrowRight size={17}/></a></aside></div>}</Page>
  else if (page === 'checkout') content = <Checkout count={count} total={total} items={activeCart} complete={() => setCart([])}/>
  else if (page === 'service' || page === 'custom') content = <Service key={route} custom={page === 'custom'} item={new URLSearchParams(query).get('item')}/>
  else if (page === 'projects') {
    const project = projects.find(p => p.id === sub)
    content = project ? <Page title={project.name}><div className="feature"><figure>{photo(project.image,project.name,true)}<figcaption>Демонстраційна концепція</figcaption></figure><div><p>{project.detail}</p><a className="btn" href="#/service">Обговорити схоже рішення <ArrowRight size={17}/></a></div></div><a className="back text-link" href="#/projects"><ArrowLeft size={17}/> Усі проєкти</a></Page>
      : <Page title="Наші проєкти"><p className="intro">Ілюстративні концепції ванних кімнат. Фотографії реалізованих проєктів SANTALIN потребують погодження для публікації.</p><ProjectGrid/></Page>
  }
  else if (page === 'contacts') content = <Page title="Контакти"><p className="intro">Зателефонуйте або напишіть в Instagram, щоб уточнити адресу та домовитися про візит.</p><div className="actions"><a className="btn" href={tel}><Phone size={18}/>{phone}</a><a className="btn secondary" href={instagram}><Camera size={18}/>@santalin.cv</a></div><div className="location-grid">{locations.map(l => <article className="info-card" key={l.source}><MapPin size={25}/><p>{l.source}</p><h2>{l.address}</h2><a className="text-link" href={l.route} target="_blank" rel="noreferrer">Прокласти маршрут <ArrowUpRight size={17}/></a></article>)}</div></Page>
  else if (page === 'about') content = <Page title="Про SANTALIN"><div className="feature"><figure>{photo(15,'Ілюстрація експозиції сантехніки та меблів')}<figcaption>Ілюстрація експозиції</figcaption></figure><div><h2>Усе для облаштування ванної</h2><p>За інформацією компанії, SANTALIN працює на ринку 20 років. У Чернівцях команда допомагає підібрати меблі й сантехніку, замовити вироби за індивідуальними розмірами та підготувати 3D-візуалізацію.</p><a href="#/contacts" className="btn">Зв’язатися з нами <ArrowRight size={17}/></a></div></div></Page>
  else if (page === 'delivery') content = <Page title="Доставка та оплата"><div className="location-grid"><article className="info-card"><h2>Отримання замовлення</h2><p>Умови самовивозу, спосіб і вартість доставки уточнюйте телефоном. Сума в демо-кошику охоплює лише товари.</p></article><article className="info-card"><h2>Оплата та гарантія</h2><p>Доступні способи оплати й гарантію для конкретного товару уточнюйте в магазині. Демонстраційне оформлення не списує кошти.</p><a className="text-link" href={tel}>{phone} <ArrowUpRight size={17}/></a></article></div></Page>
  else if (page === 'career') content = <Page title="Кар’єра в SANTALIN"><p className="intro">Розкажіть про себе та свій досвід у формі для кандидатів.</p><a className="btn" href={career} target="_blank" rel="noreferrer">Заповнити анкету кандидата <ArrowUpRight size={18}/></a></Page>
  else content = <Page title="Сторінку не знайдено"><a className="btn" href="#/">На головну <ArrowRight size={18}/></a></Page>

  return <>
    <a className="skip" href="#main" onClick={event => {event.preventDefault(); main.current?.focus()}}>До основного вмісту</a>
    <header className="header" onKeyDown={event => {if(event.key === 'Escape') {setMenu(''); document.getElementById(menu==='categories'?'catalog-trigger':'mobile-trigger')?.focus()}}}>
      <div className="utility"><div className="wrap"><a href="#/contacts"><MapPin size={14}/> Чернівці</a><span>Демонстраційний магазин</span><a href={instagram}><Camera size={14}/> @santalin.cv</a></div></div>
      <div className="wrap header-main">
        <button id="mobile-trigger" className="mobile-menu icon-btn" aria-label="Меню" aria-expanded={menu==='mobile'} onClick={() => setMenu(menu==='mobile'?'':'mobile')}><Menu size={23}/></button>
        <a className="logo" href="#/" aria-label="SANTALIN — на головну"><span className="logo-mark"><i/><i/><i/></span>SANTALIN<span className="logo-dot">.</span></a>
        <button id="catalog-trigger" type="button" className="btn catalog-trigger" aria-expanded={menu==='categories'} onClick={() => setMenu(menu==='categories'?'':'categories')}><Grid2X2 size={18}/> Каталог товарів <ChevronDown size={15}/></button>
        <form className="search" role="search" onSubmit={submitSearch}><input type="search" aria-label="Пошук за назвою або артикулом" placeholder="Знайти товар або артикул" value={term} onChange={e => setTerm(e.target.value)}/><button aria-label="Знайти товар"><Search size={20}/></button></form>
        <a className="header-phone" href={tel}><Phone size={17}/>{phone}</a>
        <a className="icon-btn header-icon" href="#/favorites" aria-label={'Обране · '+favorites.length}><Heart size={22}/></a>
        <a className="icon-btn header-icon cart-link" href="#/cart" aria-label={'Кошик · '+count}><ShoppingBag size={22}/><span>{count}</span></a>
      </div>
      <nav className="nav" aria-label="Основна навігація"><div className="wrap">{nav.map(([key,label]) => <a key={key} href={'#/'+key} aria-current={page===key ? 'page' : undefined}>{label}</a>)}</div></nav>
      {menu && <nav className="header-menu wrap" aria-label="Меню магазину" onClick={event=>{if((event.target as Element).closest('a'))setMenu('')}}><a href={catalogLink()}><strong>Усі товари</strong><ArrowUpRight size={16}/></a>{groups}{menu === 'mobile' && <>{nav.map(([key,label]) => <a key={key} href={'#/'+key}>{label}<ArrowUpRight size={15}/></a>)}<a href="#/favorites">Обране <Heart size={16}/></a><a href={tel}>{phone}<Phone size={16}/></a></>}</nav>}
    </header>
    <main className="wrap main" id="main" tabIndex={-1}>{content}</main>
    <footer className="footer"><div className="wrap footer-grid"><div><a className="logo" href="#/">SANTALIN<span className="logo-dot">.</span></a><p>Меблі та сантехніка для ванної кімнати</p></div><div><strong>Магазин</strong><a href={catalogLink()}>Каталог товарів</a><a href="#/service">Ванна під ключ</a><a href="#/delivery">Доставка та оплата</a></div><div><strong>Є запитання?</strong><a href={tel}>{phone}</a><a href={instagram}>@santalin.cv</a><a href="#/contacts">Контакти й маршрути</a></div><div><a href="#/career"><strong>Кар’єра в SANTALIN</strong></a><a href={career} target="_blank" rel="noreferrer">Заповнити анкету кандидата <ArrowUpRight size={15}/></a></div></div><div className="wrap footer-note">SANTALIN · Демонстраційні товари, ціни та ілюстрації</div></footer>
    <div className="status" role="status">{notice && <span>{notice} <a href="#/cart" onClick={() => setNotice('')}>До кошика <ArrowRight size={16}/></a></span>}</div>
  </>
}

function Page({title, children}: {title:string, children:ReactNode}) {
  return <div className="page"><div className="crumb"><a href="#/">Головна</a><span>/</span>{title}</div><h1>{title}</h1>{children}</div>
}
function Empty({title,detail,children}:{title:string,detail?:string,children?:ReactNode}) {
  return <div className="empty"><h2>{title}</h2>{detail && <p>{detail}</p>}{children ?? <a href={catalogLink()} className="btn">Переглянути каталог <ArrowRight size={16}/></a>}</div>
}
function ProjectGrid() {
  return <div className="project-grid">{projects.map(project => <a key={project.id} href={'#/projects/'+project.id}>{photo(project.image,project.name)}<h3>{project.name}<ArrowUpRight size={19}/></h3></a>)}</div>
}
function Quantity({qty,change}:{qty:number,change:(value:number)=>void}) {
  return <div className="quantity"><button type="button" aria-label="Зменшити кількість" disabled={qty<=1} onClick={() => change(qty-1)}><Minus size={17}/></button><output aria-label="Кількість">{qty}</output><button type="button" aria-label="Збільшити кількість" disabled={qty>=99} onClick={() => change(qty+1)}><Plus size={17}/></button></div>
}
const variantLabel = (option:Product['variants'][number]) => [option.width ? option.width + ' см' : '', option.color].filter(Boolean).join(' · ')


function Catalog({category,search,card}:{category?:string,search:string,card:(p:Product, variantIndex?:number)=>ReactNode}) {
  const [filters,setFilters] = useState<Record<string,string>>({})
  const [sort,setSort] = useState('')
  const [open,setOpen] = useState(false)
  const drawer = useRef<HTMLDialogElement>(null)
  useEffect(() => {
    if (open) drawer.current?.showModal()
    else drawer.current?.close()
  },[open])
  const base = products.filter(p => (!category || p.category===category) && (!search || (p.name+' '+p.id+' '+categories.find(c=>c.id===p.category)?.name).toLocaleLowerCase('uk').includes(search.toLocaleLowerCase('uk'))))
  const features = [
    {key:'price',label:'Ціна',values:['До 5 000 грн','5 000–10 000 грн','Від 10 000 грн']},
    {key:'width',label:'Ширина',values:base.flatMap(p=>p.variants.flatMap(v=>v.width ? [v.width+' см'] : []))},
    {key:'height',label:'Висота',values:base.flatMap(p=>p.height ? [p.height+' см'] : [])},
    {key:'depth',label:'Глибина',values:base.flatMap(p=>p.depth ? [p.depth+' см'] : [])},
    {key:'color',label:'Колір',values:base.flatMap(p=>p.variants.map(v=>v.color))},
    {key:'material',label:'Матеріал',values:base.map(p=>p.material)},
    {key:'mount',label:'Тип монтажу',values:base.map(p=>p.mount)},
    {key:'contents',label:'Комплектація',values:base.map(p=>p.contents)},
  ].filter(filter=>filter.values.length)
  function update(key:string,value:string) {
    setFilters(previous=>({...previous,[key]:value}))
  }
  const price = (p:Product['variants'][number]) => p.price<5000 ? 'До 5 000 грн' : p.price<10000 ? '5 000–10 000 грн' : 'Від 10 000 грн'
  const results = base.flatMap(p => {
    if ((filters.height && p.height+' см'!==filters.height) || (filters.depth && p.depth+' см'!==filters.depth) || (filters.material && p.material!==filters.material) || (filters.mount && p.mount!==filters.mount) || (filters.contents && p.contents!==filters.contents)) return []
    const options = p.variants.filter(v=>(!filters.price || price(v)===filters.price) && (!filters.color || v.color===filters.color) && (!filters.width || v.width+' см'===filters.width))
    if (!options.length) return []
    const cheapest = options.reduce((low, current) => current.price < low.price ? current : low)
    return [{p,price:cheapest.price,variantIndex:p.variants.indexOf(cheapest)}]
  })
  if(sort) results.sort((a,b)=>sort==='low' ? a.price-b.price : b.price-a.price)
  const controls = <>
    <div className="filter-cats"><h3>Категорії</h3><a href={catalogLink()+(search ? '?q='+encodeURIComponent(search) : '')} aria-current={!category?'page':undefined}>Усі товари</a>{categories.map(c=><a key={c.id} href={catalogLink(c.id)+(search ? '?q='+encodeURIComponent(search) : '')} aria-current={category===c.id?'page':undefined} onClick={()=>setOpen(false)}>{c.name}</a>)}</div>
    {features.map(f=><label className="field" key={f.key}>{f.label}<select aria-label={f.label} value={filters[f.key]??''} onChange={e=>update(f.key,e.target.value)}><option value="">Усі варіанти</option>{[...new Set(f.values)].map(value=><option key={value}>{value}</option>)}</select></label>)}
    <button className="btn secondary" onClick={()=>setFilters({})}>Скинути фільтри</button>
  </>
  return <Page title={category ? categories.find(c=>c.id===category)!.name : 'Каталог товарів'}>
    <p className="intro">Демонстраційні товари, характеристики та ціни.</p>
    <div className="catalog-layout"><aside className="filters" aria-label="Категорії та фільтри">{controls}</aside><section>
      <div className="catalog-bar"><button className="btn secondary filter-button" onClick={()=>setOpen(true)}><SlidersHorizontal size={17}/> Фільтри</button><span aria-live="polite">Знайдено · {results.length}</span><select aria-label="Сортування" value={sort} onChange={e=>setSort(e.target.value)}><option value="">Сортування</option><option value="low">Від дешевих</option><option value="high">Від дорогих</option></select></div>
      <div className="chips">{search && <a className="chip" href={catalogLink(category)}>Пошук · {search}<X size={15}/></a>}{features.filter(f=>filters[f.key]).map(f=><button key={f.key} className="chip" onClick={()=>update(f.key,'')}>{f.label} · {filters[f.key]}<X size={15}/></button>)}</div>
      {results.length ? <div className="product-grid catalog-products">{results.map(row=>card(row.p,row.variantIndex))}</div> : <Empty title="Товарів не знайдено" detail="Спробуйте змінити пошуковий запит або параметри."><button className="btn" onClick={()=>{setFilters({}); if(search) location.hash=catalogLink(category)}}>Очистити пошук і фільтри</button></Empty>}
    </section></div>
    <dialog ref={drawer} className="filter-drawer" onClose={()=>setOpen(false)}><div className="dialog-head"><h2>Фільтри</h2><button className="icon-btn" aria-label="Закрити фільтри" onClick={()=>setOpen(false)}><X/></button></div>{open && controls}<button className="btn" onClick={()=>setOpen(false)}>Показати товари · {results.length}</button></dialog>
  </Page>
}
function ProductPage({product:p,saved,initialVariant,toggleFavorite,add,card}:{product:Product,saved:boolean,initialVariant:number,toggleFavorite:(id:string)=>void,add:(id:string,v:number,q:number)=>void,card:(p:Product, variantIndex?:number)=>ReactNode}) {
  const [variant,setVariant] = useState(p.variants[initialVariant] ? initialVariant : 0)
  const [qty,setQty] = useState(1)
  const [detail,setDetail] = useState(false)
  const zoom = useRef<HTMLDialogElement>(null)
  const option = p.variants[variant]
  const category = categories.find(c=>c.id===p.category)!
  const specs = [['Ширина',option.width],['Висота',p.height],['Глибина',p.depth]].flatMap(([label,value])=>value ? [[label,value+' см']] : [])
  const related = [...products.filter(other=>other.category===p.category && other.id!==p.id), ...products.filter(other=>other.category!==p.category)].slice(0,4)
  return <div className="page">
    <div className="crumb"><a href="#/">Головна</a><span>/</span><a href={catalogLink()}>Каталог</a><span>/</span><a href={catalogLink(category.id)}>{category.name}</a></div>
    <section className="product-layout">
      <div className="gallery">
        <button className={'gallery-photo '+(detail?'crop':'')} onClick={()=>zoom.current?.showModal()} aria-label="Збільшити фотографію">{photo(p.image,p.name,true)}<span><ZoomIn size={21}/></span></button>
        <div className="thumbs">{[false,true].map(value=><button key={String(value)} className={value?'crop':''} aria-label={value?'Показати деталь':'Показати загальний вигляд'} aria-pressed={detail===value} onClick={()=>setDetail(value)}>{photo(p.image,value?'Фрагмент виробу':p.name)}</button>)}</div>
        <dialog className="zoom" ref={zoom}><button className="icon-btn" aria-label="Закрити перегляд" onClick={()=>zoom.current?.close()}><X/></button><div className={detail?'crop':''}>{photo(p.image,p.name)}</div></dialog>
      </div>
      <div className="product-info"><p className="muted">{p.id} · Демонстраційний товар</p><h1>{p.name}</h1><strong className="product-price">{money(option.price)}</strong><p>Демонстраційна ціна за вибрану комплектацію.</p>
        <label className="field">Розмір і колір<select aria-label="Розмір і колір" value={variant} onChange={e=>setVariant(Number(e.target.value))}>{p.variants.map((v,i)=><option key={i} value={i}>{variantLabel(v)}</option>)}</select></label>
        <div className="actions"><Quantity qty={qty} change={setQty}/><button className="btn" onClick={()=>add(p.id,variant,qty)}><ShoppingBag size={18}/> Додати в кошик</button><button className={'icon-btn '+(saved?'saved':'')} aria-pressed={saved} aria-label="Обране" onClick={()=>toggleFavorite(p.id)}><Heart size={22}/></button></div>
        <p className="in-box"><strong>У вартість входить</strong><br/>{p.contents}. Решта предметів на ілюстрації показані для контексту.</p>
        <a className="text-link" href={'#/service?item='+encodeURIComponent(p.name)}>Потрібна консультація? <ArrowUpRight size={18}/></a>
        {['vanities','cabinets','sets'].includes(p.category) && <a className="text-link custom-link" href={'#/custom?item='+encodeURIComponent(p.name)}>Запросити розрахунок за своїми розмірами <ArrowUpRight size={17}/></a>}
      </div>
    </section>
    <section className="section detail-grid"><div><h2>Про товар</h2><p>{p.name} — демонстраційний приклад для категорії «{category.name}». Виберіть доступний варіант, щоб переглянути його розміри та ціну.</p><h3>Комплектація</h3><p>{p.contents}.</p><h3>Догляд</h3><p>Витирайте поверхні м’якою тканиною. Для реального виробу дотримуйтеся рекомендацій виробника.</p><h3>Доставка</h3><p>Вартість та умови отримання уточнюються окремо. <a className="text-link" href="#/delivery">Доставка та оплата <ArrowUpRight size={15}/></a></p></div>
    <div><h2>Характеристики</h2><table><tbody>{[...specs,['Колір',option.color],['Матеріал',p.material],['Тип монтажу',p.mount],['Артикул',p.id]].map(([key,value])=><tr key={key}><th scope="row">{key}</th><td>{value}</td></tr>)}</tbody></table></div></section>
    <section className="section"><div className="section-heading"><h2>Також перегляньте</h2></div><div className="product-grid">{related.map(p=>card(p))}</div></section>
  </div>
}
const phoneRule = String.raw`\+?[0-9][0-9\s\(\)\-]{7,18}[0-9]`
function ContactFields() {
  return <><label className="field">Ім’я <input name="name" autoComplete="name" required maxLength={100} pattern={String.raw`.*\S.*`}/></label><label className="field">Телефон <input name="phone" type="tel" autoComplete="tel" placeholder="+380 50 000 00 00" required pattern={phoneRule} title="Введіть номер телефону, наприклад +380 50 000 00 00"/></label></>
}
function validatePhone(event:FormEvent<HTMLFormElement>) {
  const input = event.currentTarget.elements.namedItem('phone') as HTMLInputElement
  const valid = input.value.replace(/\D/g,'').length>=9 && input.value.replace(/\D/g,'').length<=15
  if(!valid) {
    input.setCustomValidity('Введіть номер телефону, який містить від 9 до 15 цифр.')
    input.addEventListener('input',()=>input.setCustomValidity(''),{once:true})
    input.reportValidity()
  }
  return valid
}
function Service({custom,item}:{custom:boolean,item:string|null}) {
  const [done,setDone] = useState(false)
  const title = custom ? 'Меблі за індивідуальними розмірами' : 'Допоможемо зібрати ванну кімнату в одному місці'
  const steps = ['Обговорюємо ваші потреби','Враховуємо розміри та особливості приміщення','Підбираємо меблі й сантехніку','Готуємо безкоштовну 3D-візуалізацію','Узгоджуємо комплектацію та вартість']
  return <Page title={title}>
    <div className="feature"><figure>{photo(custom?16:'service',custom?'Дерев’яні фасади':'Світлий інтер’єр ванної кімнати',true)}<figcaption>Демонстраційна ілюстрація</figcaption></figure><div>{custom ? <><h2>Від задуму до розрахунку</h2><p>Опишіть розмір ніші, бажаний колір і те, що потрібно зберігати. Вартість залежить від матеріалів, фурнітури та комплектації.</p></> : <><h2>Як відбувається підбір</h2><ol>{steps.map(step=><li key={step}>{step}</li>)}</ol></>}<a className="text-link" href="#consultation" onClick={e=>{e.preventDefault();document.getElementById('consultation')?.focus();document.getElementById('consultation')?.scrollIntoView()}}>До форми <ArrowDown size={16}/></a></div></div>
    <section className="form-block" id="consultation" tabIndex={-1}><h2>{custom?'Запросити розрахунок':'Розкажіть про вашу ванну'}</h2>
      {done ? <div className="confirmation" role="status"><PackageCheck size={30}/><p>Демонстраційну форму заповнено. Запит не надіслано.</p><a className="text-link" href={tel}>Обговорити телефоном <ArrowUpRight size={17}/></a><button type="button" className="btn secondary" onClick={()=>setDone(false)}>Заповнити ще раз</button></div> :
      <><p className="muted">Демо-форма. Введені дані не надсилаються.</p><form onSubmit={event=>{event.preventDefault();if(validatePhone(event))setDone(true)}}><div className="form-grid"><ContactFields/><label className="field">{custom?'Бажані розміри меблів':'Орієнтовні розміри ванної'}<input name="size" placeholder="Наприклад, 120 × 45 см"/></label>{custom ? <label className="field">Бажаний колір<input name="color" placeholder="Наприклад, теплий дуб"/></label> : <><label className="field">Що потрібно підібрати<input name="needs" required defaultValue={item??''} placeholder="Наприклад, тумбу, дзеркало й умивальник"/></label><label className="field">Бюджет, за бажанням<input name="budget" inputMode="numeric" placeholder="Орієнтовно у гривнях"/></label></>}</div><label className="field">Коментар<textarea name="comment" rows={4} defaultValue={custom && item ? 'Рішення за зразком · '+item : ''}/></label><button className="btn">{custom?'Запросити розрахунок':'Обговорити мій проєкт'} <ArrowRight size={17}/></button></form></>}
    </section>
  </Page>
}
function Checkout({count,total,items,complete}:{count:number,total:number,items:(Item & {product:Product,option:Product['variants'][number]})[],complete:()=>void}) {
  const [method,setMethod] = useState('')
  const [done,setDone] = useState(false)
  return <Page title="Оформлення замовлення">{done ? <div className="empty" role="status"><PackageCheck size={36}/><h2>Демонстраційне оформлення завершено. Замовлення не надіслано.</h2><a className="btn" href={catalogLink()}>Повернутися в каталог <ArrowRight size={17}/></a></div> : !count ? <Empty title="Додайте товари, щоб оформити замовлення"/> : <div className="order-layout">
    <form className="checkout-form" onSubmit={event=>{event.preventDefault();if(validatePhone(event)){setDone(true);complete();window.scrollTo(0,0)}}}>
      <h2>Контактні дані</h2><div className="form-grid"><ContactFields/><label className="field">Email, за бажанням<input name="email" type="email" autoComplete="email"/></label></div>
      <h2>Отримання</h2><p>Способи отримання наведено для демонстрації. Вартість і умови потребують підтвердження.</p>
      <label className="field">Спосіб отримання<select aria-label="Спосіб отримання" value={method} onChange={e=>setMethod(e.target.value)} required><option value="">Оберіть спосіб</option><option value="pickup">Самовивіз · уточнити локацію</option><option value="shipping">Доставка · уточнити перевізника</option></select></label>
      {method==='pickup' && <label className="field">Бажана локація<select aria-label="Бажана локація" required name="pickup"><option value="">Оберіть локацію</option>{locations.map(l=><option key={l.source}>{l.address}</option>)}</select></label>}
      {method==='shipping' && <div className="form-grid"><label className="field">Населений пункт<input required name="city" autoComplete="address-level2"/></label><label className="field">Адреса або відділення<input required name="address" autoComplete="street-address"/></label></div>}
      <label className="field">Коментар<textarea name="comment" rows={4}/></label>
      <button className="btn">Завершити демо-оформлення <ArrowRight size={17}/></button>
    </form>
    <aside className="summary"><h2>Ваше замовлення</h2>{items.map(row=><div className="summary-line" key={row.id+':'+row.variant}><span>{row.product.name} × {row.qty}<small>{variantLabel(row.option)}</small></span><strong>{money(row.qty*row.option.price)}</strong></div>)}<p className="summary-total">{money(total)}</p><p>Доставка уточнюється окремо. Оплату не буде списано.</p><a href="#/cart" className="text-link"><ArrowLeft size={16}/> До кошика</a></aside>
  </div>}</Page>
}

createRoot(document.getElementById('root')!).render(<App/>)




