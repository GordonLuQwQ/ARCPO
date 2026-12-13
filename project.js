function heading(row, label, scope) {
  const cell = document.createElement('th');
  cell.scope = scope;
  cell.textContent = label;
  row.append(cell);
  return cell;
}

// Fill a header row. Shorter method lists leave blank columns before ARCPO,
// so ARCPO stays in the last, pinned column.
function headerRow(row, label, methods, width) {
  heading(row, label, 'col');
  const padded = [...methods.slice(0, -1), ...Array(width - methods.length).fill(''), methods.at(-1)];
  for (const method of padded) {
    const column = heading(row, method, 'col');
    if (method === 'ARCPO') {
      column.className = 'ours';
      const label = document.createElement('span');
      label.textContent = ' (Ours)';
      column.append(label);
    }
  }
  return padded;
}

// Each block is one benchmark with its own baselines. Later blocks get their own header row.
// `second` may name one method or, for ties, several.
function renderTable(section, blocks, grouped) {
  const table = section.querySelector('table');
  const width = blocks[0].methods.length;
  const csv = [];
  blocks.forEach((block, b) => {
    let columns;
    let body;
    let family;
    if (b === 0) {
      columns = headerRow(table.createTHead().insertRow(), grouped ? 'Task' : 'Task family', block.methods, width);
    } else {
      body = table.createTBody();
      body.className = 'subhead';
      columns = headerRow(body.insertRow(), block.label, block.methods, width);
      family = block.label;
    }
    csv.push(['Family', 'Task', ...columns]);

    for (const result of block.rows) {
      if (!body || (grouped && family !== result.family)) {
        body = table.createTBody();
        family = result.family;
        if (grouped) {
          const title = heading(body.insertRow(), '', 'rowgroup');
          title.colSpan = width + 1;
          const label = document.createElement('span');
          label.textContent = family;
          title.append(label);
        }
      }
      const row = body.insertRow();
      heading(row, result.task, 'row');
      const values = [];
      for (const method of columns) {
        const cell = row.insertCell();
        if (method === 'ARCPO') cell.className = 'ours';
        if (method === '') {
          values.push('');
          continue;
        }
        const value = result.scores[block.methods.indexOf(method)];
        values.push(value);
        if (value === null) {
          cell.textContent = '–';
          cell.setAttribute('aria-label', 'Not evaluated');
          continue;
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
      }
      csv.push([result.family, result.task, ...values]);
    }
  });

  // Export exactly the displayed precision, with empty fields for missing results.
  const download = section.querySelector('a[download]');
  const sheet = csv.map(row => row.map(value =>
    '"' + (value ?? '').replaceAll('"', '""') + '"'
  ).join(',')).join('\r\n');
  download.href = 'data:text/csv;charset=utf-8,' + encodeURIComponent('﻿' + sheet);
  download.hidden = false;
}

renderTable(document.getElementById('success'), [
  { methods, rows: successRates },
  { label: 'JaxGCRL', methods: jaxgcrlMethods, rows: jaxgcrlSuccessRates },
], true);
renderTable(document.getElementById('auc'), [
  { methods, rows: normalizedAuc },
  { label: 'JaxGCRL', methods: jaxgcrlMethods, rows: jaxgcrlAuc },
], false);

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
