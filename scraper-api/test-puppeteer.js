const puppeteer = require('puppeteer');

(async () => {
  const browser = await puppeteer.launch({ headless: 'new' });
  const page = await browser.newPage();
  await page.setUserAgent('Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/114.0.0.0 Safari/537.36');
  
  try {
    const url = 'https://departamento.mercadolibre.cl/MLC-105426601682-departamento-en-venta-en-maipu-_JM';
    await page.goto(url, { waitUntil: 'domcontentloaded' });
    
    const title = await page.$eval('h1', el => el.innerText).catch(() => 'no h1');
    const ogTitle = await page.$eval('meta[property="og:title"]', el => el.content).catch(() => 'no og:title');
    console.log({ title, ogTitle });
  } catch(e) {
    console.error("Error:", e.message);
  } finally {
    await browser.close();
  }
})();
