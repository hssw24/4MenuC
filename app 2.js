const menuToggle = document.getElementById('menuToggle');
const menuEl = document.getElementById('menu');
const contentEl = document.getElementById('content');
const pageTitle = document.getElementById('pageTitle');

let currentActiveButton = null; // merkt sich, welcher Menüpunkt aktiv ist
let menuItems = []; // speichert Menüeinträge aus menu.json

// Menü umschalten
menuToggle.addEventListener('click', () => {
  const expanded = menuToggle.getAttribute('aria-expanded') === 'true';
  menuToggle.setAttribute('aria-expanded', String(!expanded));
  menuEl.hidden = !menuEl.hidden;
});

// Inhalt laden
async function loadContent(filename, title = null, button = null) {
  try {
    const res = await fetch(filename);
    if (!res.ok) throw new Error('Datei nicht gefunden');

    const html = await res.text();
    contentEl.innerHTML = html;

    // Titel aktualisieren
    if (title) {
      pageTitle.textContent = title;
    }

    // Menü einklappen
    menuEl.hidden = true;
    menuToggle.setAttribute('aria-expanded', 'false');

    // aktiven Menüpunkt markieren
    if (currentActiveButton) {
      currentActiveButton.classList.remove('active');
    }
    if (button) {
      button.classList.add('active');
      currentActiveButton = button;
    }
  } catch (err) {
    contentEl.innerHTML = `<p>Fehler beim Laden von <strong>${filename}</strong>.</p>`;
    console.error(err);
  }
}

// Menü erstellen
async function buildMenu() {
  try {
    const res = await fetch('menu.json');
    menuItems = await res.json();

    menuItems.forEach((it) => {
      const btn = document.createElement('button');
      btn.className = 'item';
      btn.type = 'button';
      btn.innerHTML = `<strong>${it.title}</strong>
                       <span class="filename">${it.file}</span>`;

      btn.addEventListener('click', () => loadContent(it.file, it.title, btn));

      menuEl.appendChild(btn);
    });

    // Startseite laden
    if (menuItems[0]) {
      const firstBtn = menuEl.querySelector('.item');
      loadContent(menuItems[0].file, menuItems[0].title, firstBtn);
    }
  } catch (err) {
    console.error('Fehler beim Laden des Menüs', err);
  }
}

buildMenu();