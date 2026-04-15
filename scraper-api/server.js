const express = require('express');
const cors = require('cors');
const puppeteer = require('puppeteer');

const app = express();
const PORT = process.env.PORT || 3001;

app.use(cors());
app.use(express.json());

async function delay(ms) {
  return new Promise(resolve => setTimeout(resolve, ms));
}

app.post('/api/scrape', async (req, res) => {
  const { url } = req.body;
  if (!url) return res.status(400).json({ error: 'URL no proporcionada' });

  // Limpiar parámetros de tracking de la URL
  const cleanUrl = url.split('#')[0].split('?')[0];
  console.log('Scraping:', cleanUrl);

  let browser;
  try {
    browser = await puppeteer.launch({
      headless: 'new',
      args: [
        '--no-sandbox',
        '--disable-setuid-sandbox',
        '--disable-dev-shm-usage',
        '--disable-blink-features=AutomationControlled',
      ]
    });

    const page = await browser.newPage();

    // Suplantar navegador real
    await page.setUserAgent('Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124.0.0.0 Safari/537.36');
    await page.setExtraHTTPHeaders({
      'Accept-Language': 'es-CL,es;q=0.9,en;q=0.8',
      'Accept': 'text/html,application/xhtml+xml,application/xml;q=0.9,image/avif,image/webp,*/*;q=0.8',
    });

    // Navegar esperando sólo la descarga inicial del HTML
    await page.goto(cleanUrl, { waitUntil: 'domcontentloaded', timeout: 30000 });

    // Esperar a que la SPA hidrate
    await delay(4000);

    const data = await page.evaluate(() => {
      const get = (sel) => {
        const el = document.querySelector(sel);
        return el ? (el.content || el.innerText || el.src || '').trim() : null;
      };

      // ── TÍTULO ──────────────────────────────────────────────────────────────
      const title =
        get('meta[property="og:title"]') ||
        get('h1.ui-pdp-title') ||
        get('h1') ||
        get('title') ||
        document.title ||
        '';

      // ── IMAGEN ──────────────────────────────────────────────────────────────
      const imageUrl =
        get('meta[property="og:image"]') ||
        get('.ui-pdp-gallery__figure__image') ||
        get('figure img') ||
        get('.andes-carousel-snapped__slide img') ||
        get('img.ui-pdp-image') ||
        '';

      // ── PRECIO ──────────────────────────────────────────────────────────────
      let price = '';
      let currency = 'CLP';

      // Intentar meta itemprop
      const priceMetaEl = document.querySelector('meta[itemprop="price"]');
      if (priceMetaEl) price = priceMetaEl.content;

      // Intentar andes-money-amount
      const fractionEl = document.querySelector('.andes-money-amount__fraction');
      const symbolEl = document.querySelector('.andes-money-amount__currency-symbol');
      if (fractionEl) price = fractionEl.innerText.replace(/\./g, '').trim();
      if (symbolEl) currency = symbolEl.innerText.trim();

      // Extraer de og:title como fallback (contiene "UF 3.090")
      if (!price) {
        const ogT = get('meta[property="og:title"]') || '';
        const m = ogT.match(/(UF|CLP|CLF)\s*([\d.,]+)/);
        if (m) { currency = m[1]; price = m[2]; }
      }

      // Extraer del cuerpo como último recurso
      if (!price) {
        const bodyText = document.body.innerText;
        const m = bodyText.match(/(UF|CLP)\s*([\d.,]+)/);
        if (m) { currency = m[1]; price = m[2]; }
      }

      if (currency === 'CLF') currency = 'UF';

      // ── SPECS ────────────────────────────────────────────────────────────────
      const bodyText = document.body.innerText;

      let beds = '';
      let baths = '';
      let size = '';

      const bedsMatch = bodyText.match(/(\d+)\s*(dorm|hab|pieza|cuarto)/i);
      if (bedsMatch) beds = bedsMatch[1] + ' dorm.';

      const bathsMatch = bodyText.match(/(\d+)\s*ba[ñn]/i);
      if (bathsMatch) baths = bathsMatch[1] + ' baño(s)';

      const sizeMatch = bodyText.match(/(\d[\d.,]*)\s*m[²2]/i);
      if (sizeMatch) size = sizeMatch[1] + ' m²';

      return { title, imageUrl, price, currency, beds, baths, size };
    });

    console.log('Extraído:', JSON.stringify(data));

    if (!data.title) {
      return res.status(404).json({
        error: 'No se pudo extraer la propiedad. Verifica que el link sea válido y la publicación esté activa.'
      });
    }

    res.json({
      title: data.title,
      price: data.price || '0',
      currency: data.currency || 'CLP',
      imageUrl: data.imageUrl,
      beds: data.beds,
      baths: data.baths,
      size: data.size,
      url: cleanUrl
    });

  } catch (error) {
    console.error('Error Puppeteer:', error.message);
    res.status(500).json({ error: 'Error interno del scraper', details: error.message });
  } finally {
    if (browser) await browser.close();
  }
});

app.listen(PORT, () => {
  console.log(`Scraper API corriendo en http://localhost:${PORT}`);
});
