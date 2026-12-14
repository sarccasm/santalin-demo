import { chromium, expect } from '@playwright/test'
import { pathToFileURL } from 'node:url'
import { resolve } from 'node:path'

const browser = await chromium.launch({channel:'chrome',headless:true})
const url = pathToFileURL(resolve('dist/index.html')).href
for(const viewport of [{width:1440,height:1000},{width:360,height:800}]) {
  const page = await browser.newPage({viewport})
  const errors = []
  page.setDefaultTimeout(8000)
  page.on('pageerror',error=>errors.push(error.message))
  page.on('console',message=>{ if(message.type()==='error') errors.push(message.text()) })
  await page.goto(url)
  await expect(page.getByRole('heading',{level:1})).toContainText('Ваша ванна кімната')
  await expect(page.locator('.hero img')).toBeVisible()
  expect(await page.locator('.hero img').evaluate(img=>img.naturalWidth)).toBeGreaterThan(1000)
  if(process.env.SANTALIN_SCREENSHOTS) await page.screenshot({path:'../home-'+viewport.width+'.png'})
  await page.getByRole('link',{name:'Переглянути каталог',exact:true}).click()
  await expect(page.getByText('Знайдено · 12')).toBeVisible()
  if(viewport.width===360) {
    await page.getByRole('button',{name:'Фільтри',exact:true}).click()
    await page.getByRole('dialog').getByRole('link',{name:'Тумби',exact:true}).click()
    await page.getByRole('button',{name:'Фільтри',exact:true}).click()
  } else {
    await page.getByRole('link',{name:'Тумби',exact:true}).click()
  }
  await page.getByLabel('Ширина',{exact:true}).filter({visible:true}).selectOption('80 см')
  await page.getByLabel('Колір',{exact:true}).filter({visible:true}).selectOption('Дуб')
  if(viewport.width===360) await page.getByRole('button',{name:'Показати товари · 1'}).click()
  await expect(page.getByText('Знайдено · 1')).toBeVisible()
  await page.getByRole('button',{name:'Обране · Тумба «Рельєф»'}).click()
  await page.getByRole('heading',{name:'Тумба «Рельєф»'}).getByRole('link').click()
  await page.getByRole('button',{name:'Показати деталь'}).click()
  await page.getByRole('button',{name:'Збільшити фотографію'}).click()
  await expect(page.getByRole('dialog')).toBeVisible()
  await page.keyboard.press('Escape')
  await page.getByLabel('Розмір і колір').selectOption('1')
  await page.getByRole('button',{name:'Додати в кошик',exact:true}).click()
  await page.getByLabel('Розмір і колір').selectOption('2')
  await page.getByRole('button',{name:'Додати в кошик',exact:true}).click()
  await page.getByRole('link',{name:'Кошик · 2',exact:true}).click()
  await page.reload()
  await expect(page.locator('.cart-row')).toHaveCount(2)
  await page.getByRole('button',{name:'Збільшити кількість'}).first().click()
  await expect(page.locator('.summary-total')).toHaveText(/37\s300 грн/)
  await page.getByRole('link',{name:'Оформити замовлення'}).click()
  await page.getByRole('button',{name:'Завершити демо-оформлення'}).click()
  await expect(page.locator('input:invalid').first()).toBeFocused()
  await page.getByLabel('Ім’я').fill('Олена')
  await page.getByLabel('Телефон',{exact:true}).fill('+380 50 123 45 67')
  await page.getByLabel('Спосіб отримання').selectOption(viewport.width===360?'pickup':'shipping')
  if(viewport.width===360) await page.getByLabel('Бажана локація').selectOption({index:1})
  else {
    await page.getByLabel('Населений пункт').fill('Чернівці')
    await page.getByLabel('Адреса або відділення').fill('Відділення 1')
  }
  await page.getByRole('button',{name:'Завершити демо-оформлення'}).click()
  await expect(page.getByText('Демонстраційне оформлення завершено. Замовлення не надіслано.')).toBeVisible()
  await expect(page.getByRole('link',{name:'Кошик · 0',exact:true})).toBeVisible()
  await page.getByRole('searchbox').fill('DEMO-008')
  await page.getByRole('searchbox').press('Enter')
  await expect(page.getByText('Знайдено · 1')).toBeVisible()
  await page.getByRole('searchbox').fill('abcxyz')
  await page.getByRole('searchbox').press('Enter')
  await expect(page.getByText('Товарів не знайдено')).toBeVisible()
  await page.getByRole('link',{name:'Ванна під ключ',exact:true}).last().click()
  await page.getByLabel('Ім’я').fill('Олена')
  await page.getByLabel('Телефон',{exact:true}).fill('+380 50 123 45 67')
  await page.getByLabel('Що потрібно підібрати').fill('Тумба')
  await page.getByRole('button',{name:'Обговорити мій проєкт'}).click()
  await expect(page.getByText('Демонстраційну форму заповнено. Запит не надіслано.')).toBeVisible()
  for(const path of ['','catalog','product/DEMO-001','favorites','cart','checkout','service','custom','projects','projects/oak','about','delivery','contacts','career','invalid']) {
    if(path) await page.goto(url+'#/'+path)
    else await page.goto(url+'#/')
    expect(await page.evaluate(()=>document.documentElement.scrollWidth)).toBeLessThanOrEqual(viewport.width)
    expect(await page.title()).toContain('SANTALIN')
    const broken = await page.locator('img').evaluateAll(async images=>{
      await Promise.allSettled(images.map(img=>{img.loading='eager';return img.decode()}))
      return images.filter(img=>!img.naturalWidth).map(img=>img.alt)
    })
    expect(broken).toEqual([])
  }
  expect(errors).toEqual([])
  console.log(viewport.width+'px: сценарії каталогу, кошика, пошуку і заявки пройдено')
  await page.close()
}
await browser.close()


