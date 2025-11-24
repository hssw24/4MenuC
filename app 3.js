/* app.js
   - Baut das Menü aus menu.json
   - Zeigt Icons (icons.svg) neben den Menüpunkten
   - Lädt die Inhalte per fetch in #content
   - Markiert aktiven Menüpunkt
   - Setzt Seiten-Titel in #pageTitle
   - Verwaltet Dark Mode (localStorage)
*/

/* Elemente aus dem DOM */
const menuToggle = document.getElementById('menuToggle');
const menuEl = document.getElementById('menu');
const contentEl = document.getElementById('content');
const pageTitle = document.getElementById('pageTitle');
const themeToggle = document.getElementById('themeToggle');

let currentActiveButton = null; // aktueller aktiver Menübutton

/* --------------------------
   Dark Mode: initialisieren
   - Liest gespeicherten Zustand aus localStorage
   - Setzt Klasse auf <html> und das aria-Attribut des Buttons
   -------------------------- */
function initTheme() {
  const saved = localStorage.getItem('theme'); // 'dark' oder 'light'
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

// Theme-Umschalter (und speichern)
themeToggle.addEventListener('click', () => {
  const isDark = document.documentElement.classList.toggle('dark');
  localStorage.setItem('theme', isDark ? 'dark' : 'light');
  themeToggle.setAttribute('aria-pressed', String(isDark));
  themeToggle.textContent = isDark ? '☀️' : '🌙';
});

/* --------------------------
   Menü umschalten (mobil)
   - Wir setzen hidden Attribut und eine Klasse für Animation
   -------------------------- */
menuToggle.addEventListener('click', () => {
  const expanded = menuToggle.getAttribute('aria-expanded') === 'true';
  menuToggle.setAttribute('aria-expanded', String(!expanded));
  
  // Für Animation: setzen wir ein custom attribute "hidden=false" oder "hidden=true"
  if (menuEl.hidden || menuEl.getAttribute('hidden') === 'true') {
    menuEl.hidden = false;
    menuEl.setAttribute('hidden', 'false');
    menuEl.classList.add('show');
  } else {
    menuEl.setAttribute('hidden', 'true');
    menuEl.classList.remove('show');
    // wir verstecken nach kurzer Zeit, damit transition ablaufen kann
    setTimeout(() => menuEl.hidden = true, 320);
  }
});

/* --------------------------
   Hilfsfunktion: SVG-Icon erstellen
   - Es wird ein <svg><use href="icons.svg#icon-name"></use></svg> erstellt
   - Erwartet: icons.svg ist im gleichen Ordner
   -------------------------- */
function createIcon(name) {
  // Erzeuge das SVG-Element als DOM-String
  // (Verwende "href" statt "xlink:href" - moderne Browser unterstützen das)
  const ns = "http://www.w3.org/2000/svg";
  const svg = document.createElementNS(ns, "svg");
  svg.setAttribute("class", "icon");
  svg.setAttribute("aria-hidden", "true");
  svg.setAttribute("width", "20");
  svg.setAttribute("height", "20");
  
  const use = document.createElementNS(ns, "use");
  // Referenz zur externen icons.svg (z. B. icons.svg#icon-home)
  use.setAttributeNS('http://www.w3.org/1999/xlink', 'xlink:href', `icons.svg#${name}`);
  // Manche Browser wollen href stattdessen:
  use.setAttribute('href', `icons.svg#${name}`);
  
  svg.appendChild(use);
  return svg;
}

/* --------------------------
   Inhalt laden
   - filename: Pfad zur HTML-Datei
   - title: optionaler Titel, der in Kopfzeile angezeigt wird
   - button: Button-Element, das als aktiv markiert werden soll
   -------------------------- */
async function loadContent(filename, title = null, button = null) {
  try {
    const res = await fetch(filename);
    if (!res.ok) throw new Error('Datei nicht gefunden');
    
    const html = await res.text();
    contentEl.innerHTML = html;
    
    // Page Title in Header setzen (oder Standard)
    if (title) pageTitle.textContent = title;
    else pageTitle.textContent = 'Meine Seite';
    
    // Menü einklappen (mobile) - setzen hidden true
    if (window.innerWidth < 800) {
      menuEl.setAttribute('hidden', 'true');
      menuEl.classList.remove('show');
      menuToggle.setAttribute('aria-expanded', 'false');
    }
    
    // aktiven Menüpunkt hervorheben
    if (currentActiveButton) currentActiveButton.classList.remove('active');
    if (button) {
      button.classList.add('active');
      currentActiveButton = button;
    }
  } catch (err) {
    contentEl.innerHTML = `<p>Fehler beim Laden von <strong>${filename}</strong>.</p>`;
    console.error(err);
  }
}

/* --------------------------
   Menü bauen aus menu.json
   - Erwartet: menu.json ist ein Array mit {title, file, icon?}
   - Falls kein icon gesetzt, wird ein Standard-Icon gewählt (doc)
   -------------------------- */
async function buildMenu() {
  try {
    const res = await fetch('menu.json');
    const items = await res.json();
    
    items.forEach(it => {
      // Button für den Menüeintrag
      const btn = document.createElement('button');
      btn.className = 'item';
      btn.type = 'button';
      
      // Icon (falls im menu.json ein icon-Feld vorhanden ist, sonst fallback)
      const iconName = it.icon || 'icon-doc';
      const svgIcon = createIcon(iconName.replace(/^icon-/, 'icon-')); // sicherstellen
      svgIcon.classList.add('icon');
      
      // Textcontainer: Titel & Dateiname (Dateiname klein darunter)
      const textWrap = document.createElement('div');
      textWrap.style.display = 'inline-block';
      textWrap.style.textAlign = 'left';
      textWrap.innerHTML = `<strong>${it.title}</strong>
                            <span class="filename">${it.file}</span>`;
      
      // Button-Inhalt aufbauen (Icon + Text)
      btn.appendChild(svgIcon);
      btn.appendChild(textWrap);
      
      // Klick: Datei laden + aktiven Button übergeben
      btn.addEventListener('click', () => loadContent(it.file, it.title, btn));
      
      menuEl.appendChild(btn);
    });
    
    // Standard: erste Seite laden (wenn vorhanden)
    if (items[0]) {
      // Finde ersten .item Button (wir haben sie gerade angehängt)
      const firstBtn = menuEl.querySelector('.item');
      loadContent(items[0].file, items[0].title, firstBtn);
    }
  } catch (err) {
    console.error('Fehler beim Laden des Menüs', err);
    menuEl.innerHTML = '<p>Menü konnte nicht geladen werden.</p>';
  }
}

/* --------------------------
   Initialisierung
   -------------------------- */
initTheme();
buildMenu();
