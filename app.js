/* app.js - korrigierte, einfache und gut kommentierte Version
   - Menü per JSON bauen
   - Inhalte per fetch laden
   - aktiven Menüpunkt markieren
   - Seite-Titel in Header setzen
   - Theme (Dark Mode) verwalten
   - Menü-Öffnen/Schließen zuverlässig mit Klasse '.open'
*/

/* DOM-Elemente */
const menuToggle = document.getElementById('menuToggle');
const menuEl = document.getElementById('menu');
const contentEl = document.getElementById('content');
const pageTitle = document.getElementById('pageTitle');
const themeToggle = document.getElementById('themeToggle');

let currentActiveButton = null; // Referenz auf aktuellen aktiven Menübutton

/* --------------------------
   Theme (Dark Mode)
   -------------------------- */
// Liest gespeicherten Zustand und setzt Klasse auf <html>
function initTheme() {
  const saved = localStorage.getItem('theme'); // 'dark' oder 'light' oder null
  if (saved === 'dark') {
    document.documentElement.classList.add('dark');
    themeToggle.setAttribute('aria-pressed', 'true');
    themeToggle.textContent = '☀️';
  } else {
    document.documentElement.classList.remove('dark');
    themeToggle.setAttribute('aria-pressed', 'false');
    themeToggle.textContent = '🌙';
  }
}

// Toggle-Button für Theme
themeToggle.addEventListener('click', () => {
  const isNowDark = document.documentElement.classList.toggle('dark');
  localStorage.setItem('theme', isNowDark ? 'dark' : 'light');
  themeToggle.setAttribute('aria-pressed', String(isNowDark));
  themeToggle.textContent = isNowDark ? '☀️' : '🌙';
});

/* --------------------------
   Menü öffnen / schließen (mobil)
   Wir arbeiten nur mit der Klasse "open" (robust und simpel).
   -------------------------- */
menuToggle.addEventListener('click', () => {
  const isOpen = menuEl.classList.toggle('open'); // fügt/entfernt Klasse
  menuEl.setAttribute('aria-hidden', String(!isOpen)); // für Screenreader
  menuToggle.setAttribute('aria-expanded', String(isOpen));
});

/* --------------------------
   Icon-Helfer: erstellt ein <svg><use href="icons.svg#id"></use></svg>
   - Erzeugt ein echtes SVG-Element; setzt href (vermeidet xlink-NS-Mix).
   -------------------------- */
function createIcon(symbolId) {
  const ns = "http://www.w3.org/2000/svg";
  const svg = document.createElementNS(ns, "svg");
  svg.setAttribute("class", "icon");
  svg.setAttribute("width", "20");
  svg.setAttribute("height", "20");
  svg.setAttribute("aria-hidden", "true");
  
  const use = document.createElementNS(ns, "use");
  // Setze href (moderner, funktioniert in aktuellen Browsern)
  use.setAttribute('href', `icons.svg#${symbolId}`);
  svg.appendChild(use);
  
  return svg;
}

/* --------------------------
   Inhalte laden
   - filename: Pfad zur HTML-Datei
   - title: optionaler Titel (wird in Header angezeigt)
   - button: das Menü-Button-Element, das aktiv markiert werden soll
   -------------------------- */
async function loadContent(filename, title = null, button = null) {
  try {
    const res = await fetch(filename);
    if (!res.ok) throw new Error('Datei nicht gefunden: ' + filename);
    
    const html = await res.text();
    contentEl.innerHTML = html;
    
    // Titel in Header setzen (falls vorhanden)
    if (title) pageTitle.textContent = title;
    else pageTitle.textContent = 'Meine Seite';
    
    // Auf Mobil: Menü schließen, falls offen
    if (window.innerWidth < 800) {
      menuEl.classList.remove('open');
      menuEl.setAttribute('aria-hidden', 'true');
      menuToggle.setAttribute('aria-expanded', 'false');
    }
    
    // aktiven Menüpunkt markieren
    if (currentActiveButton) currentActiveButton.classList.remove('active');
    if (button) {
      button.classList.add('active');
      currentActiveButton = button;
    }
  } catch (err) {
    // freundliche Fehlermeldung im Hauptbereich
    contentEl.innerHTML = `<p>Fehler beim Laden von <strong>${filename}</strong>.</p>`;
    console.error(err);
  }
}

/* --------------------------
   Menü aus menu.json bauen
   Format: [ { "title": "Start", "file": "home.html", "icon": "icon-home" }, ... ]
   icon ist optional (Feld sollte nur die ID ohne '#', z.B. "icon-home")
   -------------------------- */
async function buildMenu() {
  try {
    const res = await fetch('menu.json');
    if (!res.ok) throw new Error('menu.json nicht gefunden');
    const items = await res.json();
    
    // Menüeinträge erzeugen
    items.forEach((it) => {
      const btn = document.createElement('button');
      btn.className = 'item';
      btn.type = 'button';
      
      // Icon: falls definiert in menu.json, sonst fallback "icon-doc"
      const iconId = it.icon ? it.icon : 'icon-doc';
      const svg = createIcon(iconId);
      svg.classList.add('icon');
      
      // Text: Titel + Dateiname klein darunter
      const textWrap = document.createElement('div');
      textWrap.innerHTML = `<strong>${it.title}</strong>
                            <span class="filename">${it.file}</span>`;
      
      // Button zusammenbauen
      btn.appendChild(svg);
      btn.appendChild(textWrap);
      
      // Klick lädt die Datei und markiert den Button als aktiv
      btn.addEventListener('click', () => loadContent(it.file, it.title, btn));
      
      menuEl.appendChild(btn);
    });
    
    // Lade Standardseite (erste)
    if (items[0]) {
      const firstButton = menuEl.querySelector('.item');
      // ruft loadContent auf, markiert erstes button als aktiv
      loadContent(items[0].file, items[0].title, firstButton);
    }
  } catch (err) {
    console.error('Fehler beim Laden des Menüs:', err);
    menuEl.innerHTML = '<p>Menü konnte nicht geladen werden.</p>';
  }
}

/* --------------------------
   Initialisierung
   -------------------------- */
initTheme();
buildMenu();
