// Sehr kleines, gut kommentiertes Script
// - Lädt menu.json
// - Baut das Menü
// - Lädt die Inhalte (home/about/contact) in #content per fetch
// - Zeigt Dateinamen unter jedem Menüpunkt an

const menuToggle = document.getElementById('menuToggle');
const menuEl = document.getElementById('menu');
const contentEl = document.getElementById('content');

// Menü umschalten (sichtbar / versteckt)
menuToggle.addEventListener('click', () => {
  const expanded = menuToggle.getAttribute('aria-expanded') === 'true';
  menuToggle.setAttribute('aria-expanded', String(!expanded));
  if (menuEl.hidden) {
    menuEl.hidden = false;
  } else {
    menuEl.hidden = true;
  }
});

// Hilfsfunktion: Inhalte aus Datei laden und in #content setzen
async function loadContent(filename) {
  try {
    const res = await fetch(filename);
    if (!res.ok) throw new Error('Datei nicht gefunden');
    const html = await res.text();
    contentEl.innerHTML = html;
    // Menü nach Klick automatisch ausblenden (für Handy)
    menuEl.hidden = true;
    menuToggle.setAttribute('aria-expanded', 'false');
  } catch (err) {
    contentEl.innerHTML = `<p>Fehler beim Laden von <strong>${filename}</strong>.</p>`;
    console.error(err);
  }
}

// Menü aus menu.json bauen
async function buildMenu() {
  try {
    const res = await fetch('menu.json');
    const items = await res.json();

    // für jeden Eintrag einen Button/link erstellen
    items.forEach(it => {
      const btn = document.createElement('button');
      btn.className = 'item';
      btn.type = 'button';
      btn.innerHTML = `<strong>${it.title}</strong>
                       <span class="filename">${it.file}</span>`;
      // beim Klick: Datei in den Hauptbereich laden
      btn.addEventListener('click', () => loadContent(it.file));
      menuEl.appendChild(btn);
    });

    // Standard: erste Datei (Start) laden
    if (items[0] && items[0].file) {
      loadContent(items[0].file);
    }
  } catch (err) {
    console.error('Fehler beim Laden des Menüs', err);
    menuEl.innerHTML = '<p>Menü konnte nicht geladen werden.</p>';
  }
}

// Start
buildMenu();