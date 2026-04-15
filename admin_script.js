// Configuración de Supabase
const supabaseUrl = 'https://hnekqoogzixpsdbevofq.supabase.co';
const supabaseKey = 'sb_publishable_l5w92FPD1x-KrQYV-q1B9g_XQWHwh-b';
let supabase = null;

if (window.supabase) {
  supabase = window.supabase.createClient(supabaseUrl, supabaseKey);
} else {
  console.error("No se pudo cargar la librería de Supabase desde el CDN.");
}

let currentPreviewData = null;

// Cargar catálogo al inicio al haber eliminado la máscara
document.addEventListener('DOMContentLoaded', () => {
  if (supabase) loadProperties();
});

async function scrapeUrl() {
  const url = document.getElementById('mlUrl').value.trim();
  if (!url) return alert('Ingresa un link válido');

  const btn = document.getElementById('btnScrape');
  const status = document.getElementById('scrapeStatus');
  
  btn.disabled = true;
  status.style.display = 'block';
  document.getElementById('previewCard').classList.remove('visible');

  try {
    const response = await fetch('http://localhost:3001/api/scrape', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ url })
    });

    if (!response.ok) {
      const err = await response.json();
      throw new Error(err.error || 'Fallo al rastrear la propiedad');
    }
    
    const data = await response.json();
    currentPreviewData = { 
      title: data.title, 
      price: `${data.currency} ${data.price}`, 
      type: 'departamento', // default
      imageUrl: data.imageUrl, 
      beds: data.beds || '', 
      baths: data.baths || '', 
      size: data.size || '', 
      link: data.url 
    };

    // Mostrar preview
    document.getElementById('previewImg').src = data.imageUrl || 'https://via.placeholder.com/400x200?text=Sin+Imagen';
    document.getElementById('previewTitle').innerText = data.title;
    document.getElementById('previewPrice').innerText = `${data.currency} ${data.price}`;
    
    document.getElementById('pBeds').innerHTML = data.beds ? `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" style="width:13px;height:13px"><path d="M3 21v-8m18 8v-8M3 13h18M3 13V8a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2v5M8 6v2M16 6v2"/></svg> ${data.beds}` : '';
    document.getElementById('pBaths').innerHTML = data.baths ? `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" style="width:13px;height:13px"><path d="M7 16v-4m10 4v-4M4 8h16M4 8a2 2 0 0 1 2-2h12a2 2 0 0 1 2 2M4 8v12h16V8M8 8v12M16 8v12"/></svg> ${data.baths}` : '';
    document.getElementById('pSize').innerHTML = data.size ? `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" style="width:13px;height:13px"><rect x="3" y="3" width="18" height="18" rx="2" ry="2"/><path d="M9 3v18M15 3v18M3 9h18M3 15h18"/></svg> ${data.size}` : '';

    document.getElementById('previewCard').classList.add('visible');
  } catch (error) {
    alert('Hubo un error al extraer los datos: ' + error.message);
  } finally {
    btn.disabled = false;
    status.style.display = 'none';
  }
}

async function savePropertyToDB() {
  if (!currentPreviewData) return;

  if (supabaseUrl.includes('REEMPLAZAR')) {
    alert('Atención: Aún no has puesto la URL de Supabase en admin.js. ¡La propiedad no se guardará de verdad!');
    return;
  }

  try {
    const { data, error } = await supabase.from('propiedades').insert([
      { 
        title: currentPreviewData.title,
        price: currentPreviewData.price,
        type: currentPreviewData.type,
        image_url: currentPreviewData.imageUrl,
        beds: currentPreviewData.beds,
        baths: currentPreviewData.baths,
        size: currentPreviewData.size,
        link: currentPreviewData.link,
        status: 'activa'
      }
    ]);

    if(error) throw error;

    alert('¡Propiedad Guardada en Base de Datos!');
    
    // Limpiar form
    document.getElementById('mlUrl').value = '';
    document.getElementById('previewCard').classList.remove('visible');
    currentPreviewData = null;
    
    loadProperties(); // Refresh tabla
  } catch (err) {
    console.error(err);
    alert('Error al guardar en Supabase: ' + err.message);
  }
}

async function loadProperties() {
  if (supabaseUrl.includes('REEMPLAZAR')) return;
  
  try {
    const { data, error } = await supabase.from('propiedades').select('*').order('created_at', { ascending: false });
    if(error) throw error;
    
    document.getElementById('propCount').innerText = data.length || 0;
    
    const tbody = document.getElementById('catalogTableBody');
    tbody.innerHTML = '';
    
    data.forEach(prop => {
      tbody.innerHTML += `
        <tr>
          <td><img src="${prop.image_url}" style="width: 60px; height: 40px; object-fit: cover; border-radius: 4px;"></td>
          <td style="color: var(--white);">${prop.title}</td>
          <td style="color: var(--gold-400); font-weight: bold;">${prop.price}</td>
          <td>
            <span style="background: ${prop.status === 'vendida' ? 'rgba(255,255,255,0.1)' : 'var(--gold-400)'}; color: ${prop.status === 'vendida' ? '#aaa' : '#0a0e1a'}; padding: 4px 8px; border-radius: 4px; font-size: 0.8rem; font-weight: bold;">
              ${prop.status === 'vendida' ? 'VENDIDA' : 'ACTIVA'}
            </span>
          </td>
          <td style="display:flex; gap:8px;">
            ${prop.status !== 'vendida' ? `<button class="action-badge" onclick="markAsSold('${prop.id}')" style="color:var(--white);">Marcar Vendida</button>` : ''}
            <button class="action-badge action-delete" onclick="deleteProperty('${prop.id}')">Eliminar</button>
          </td>
        </tr>
      `;
    });
  } catch (err) {
    console.error('Error cargando catálogo:', err.message);
  }
}

// Funciones extra (marcar como vendida / eliminar)
window.markAsSold = async function(id) {
  if(confirm('¿Seguro que quieres marcar esta propiedad como vendida?')) {
    await supabase.from('propiedades').update({ status: 'vendida' }).eq('id', id);
    loadProperties();
  }
}

window.deleteProperty = async function(id) {
  if(confirm('¿Seguro que quieres borrarla definitivamente?')) {
    await supabase.from('propiedades').delete().eq('id', id);
    loadProperties();
  }
}

// Vinculación explícita de eventos
window.scrapeUrl = scrapeUrl;

const btnScrape = document.getElementById('btnScrape');
if (btnScrape) {
  btnScrape.addEventListener('click', scrapeUrl);
  console.log("Botón scrape vinculado exitosamente (fallback).");
}

console.log("admin_script.js cargado completamente y scrapeUrl expuesto al window.");
