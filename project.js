function heading(row, label, scope) {
  const cell = document.createElement('th');
  cell.scope = scope;
  cell.textContent = label;
  row.append(cell);
  return cell;
}

// `second` may name one method or, for ties, several.
function renderTable(table, download, rows, methods, grouped) {
  const header = table.createTHead().insertRow();
  heading(header, grouped ? 'Task' : 'Task family', 'col');
  for (const method of methods) {
    const column = heading(header, method, 'col');
    if (method === 'ARCPO') {
      column.className = 'ours';
      const label = document.createElement('span');
      label.textContent = ' (Ours)';
      column.append(label);
    }
  }

  const csv = [['Family', ...(grouped ? ['Task'] : []), ...methods]];
  let body;
  let family;
  for (const result of rows) {
    if (!body || (grouped && family !== result.family)) {
      body = table.createTBody();
      family = result.family;
      if (grouped) {
        const title = heading(body.insertRow(), '', 'rowgroup');
        title.colSpan = methods.length + 1;
        const label = document.createElement('span');
        label.textContent = family;
        title.append(label);
      }
    }
    const row = body.insertRow();
    heading(row, result.task, 'row');
    methods.forEach((method, i) => {
      const cell = row.insertCell();
      if (method === 'ARCPO') cell.className = 'ours';
      const value = result.scores[i];
      if (value === null) {
        cell.textContent = '–';
        cell.setAttribute('aria-label', 'Not evaluated');
        return;
      }
      let number = cell;
      if (result.best.includes(method)) {
        number = document.createElement('strong');
      } else if ([result.second].flat().includes(method)) {
        number = document.createElement('u');
      }
      number.textContent = value.replace('†', '');
      if (number !== cell) cell.append(number);
      if (value.endsWith('†')) {
        const mark = document.createElement('sup');
        mark.textContent = '†';
        cell.append(mark);
      }
    });
    csv.push([family, ...(grouped ? [result.task] : []), ...result.scores]);
  }

  // Export exactly the displayed precision, with empty fields for missing results.
  const sheet = csv.map(row => row.map(value =>
    '"' + (value ?? '').replaceAll('"', '""') + '"'
  ).join(',')).join('\r\n');
  download.href = 'data:text/csv;charset=utf-8,' + encodeURIComponent('\uFEFF' + sheet);
  download.hidden = false;
}

for (const [id, rows, columns, grouped] of [
  ['success', successRates, methods, true],
  ['auc', normalizedAuc, methods, false],
]) {
  const section = document.getElementById(id);
  renderTable(section.querySelector('table'), section.querySelector('a[download]'), rows, columns, grouped);
  const jaxgcrl = section.querySelector('.subtable');
  renderTable(document.getElementById('jaxgcrl-' + id), jaxgcrl.querySelector('a[download]'),
    id === 'success' ? jaxgcrlSuccessRates : jaxgcrlAuc, jaxgcrlMethods, true);
}

// Open the requested algorithm or table when a link targets it directly.
function openLinkedDetails() {
  const target = document.getElementById(location.hash.slice(1));
  if (target?.matches('details')) target.open = true;
}
openLinkedDetails();
window.addEventListener('hashchange', openLinkedDetails);

// A canvas captures the first frame of a GIF without requiring a second image file.
const motionButton = document.getElementById('motion');
const demos = document.querySelectorAll('.environments img');
const motionPreference = window.matchMedia('(prefers-reduced-motion: reduce)');
let stills = motionPreference.matches;

function updateDemos() {
  motionButton.textContent = stills ? 'Play GIFs' : 'Show stills';
  for (const img of demos) {
    if (stills && !img.hidden && img.complete && img.naturalWidth) {
      const frame = document.createElement('canvas');
      frame.width = img.naturalWidth;
      frame.height = img.naturalHeight;
      frame.setAttribute('role', 'img');
      frame.setAttribute('aria-label', img.alt);
      frame.getContext('2d').drawImage(img, 0, 0);
      img.before(frame);
      img.hidden = true;
    } else if (!stills && img.hidden) {
      img.previousElementSibling.remove();
      img.hidden = false;
    }
  }
}

motionButton.hidden = false;
motionButton.addEventListener('click', () => {
  stills = !stills;
  updateDemos();
});
motionPreference.addEventListener('change', event => {
  stills = event.matches;
  updateDemos();
});
for (const img of demos) img.addEventListener('load', updateDemos, { once: true });
updateDemos();

const copyButton = document.getElementById('copy');
const bibtex = document.getElementById('bibtex');
copyButton.hidden = false;
copyButton.addEventListener('click', async () => {
  try {
    await navigator.clipboard.writeText(bibtex.textContent);
    copyButton.textContent = 'Copied';
  } catch {
    window.getSelection().selectAllChildren(bibtex);
    copyButton.textContent = 'Selected · Ctrl/Cmd + C';
  }
  setTimeout(() => { copyButton.textContent = 'Copy BibTeX'; }, 2400);
});
