/* ==========================================================================
   collectors.js â€” interactive browser adaptation of the Collectors app.
   Sample records only; no server or external database is used.
   ========================================================================== */

(() => {
  'use strict';

  const root = document.getElementById('collectors-app');
  if (!root) return;

  const language = document.documentElement.lang === 'en' ? 'en' : 'nl';
  const STORAGE_KEY = 'cv-collectors-demo-v1';
  const currency = new Intl.NumberFormat(language === 'nl' ? 'nl-NL' : 'en-IE', {
    style: 'currency',
    currency: 'EUR',
    minimumFractionDigits: 2,
  });

  const text = {
    nl: {
      statuses: { owned: 'In collectie', sale: 'Te koop', wishlist: 'Verlanglijst', sold: 'Verkocht' },
      types: { card: 'Kaart', stamp: 'Postzegel', coin: 'Munt' },
      conditions: { Mint: 'Nieuwstaat', Excellent: 'Uitstekend', 'Very good': 'Zeer goed', Good: 'Goed', Fair: 'Redelijk' },
      resultCount: (shown, total) => `${shown} van ${total} ${total === 1 ? 'object' : 'objecten'}`,
      addTitle: 'Object toevoegen',
      editTitle: 'Object bewerken',
      addButton: 'Object opslaan',
      saveButton: 'Wijzigingen opslaan',
      detailValue: 'Waarde / vraagprijs',
      detailType: 'Categorie',
      detailCondition: 'Conditie',
      detailStatus: 'Status',
      detailNotes: 'Notities',
      edit: 'Bewerken',
      delete: 'Verwijderen',
      acquire: 'Markeer als verkregen',
      list: 'Zet te koop',
      sold: 'Markeer als verkocht',
      deleted: name => `${name} is verwijderd.`,
      created: name => `${name} is toegevoegd.`,
      updated: name => `${name} is bijgewerkt.`,
      acquired: name => `${name} staat nu in je collectie.`,
      listed: name => `${name} staat nu te koop.`,
      markedSold: name => `${name} is als verkocht gemarkeerd.`,
      confirmDelete: name => `Weet je zeker dat je â€œ${name}â€ wilt verwijderen?`,
      confirmReset: 'Alle lokale wijzigingen wissen en de voorbeeldcollectie herstellen?',
      reset: 'De voorbeeldcollectie is hersteld.',
      storageError: 'Lokale opslag is niet beschikbaar. Wijzigingen blijven alleen zolang deze pagina openstaat.',
      storageOk: 'Lokale opslag is actief. Je wijzigingen blijven in deze browser bewaard.',
      noNotes: 'Geen notities toegevoegd.',
    },
    en: {
      statuses: { owned: 'In collection', sale: 'For sale', wishlist: 'Wishlist', sold: 'Sold' },
      types: { card: 'Card', stamp: 'Stamp', coin: 'Coin' },
      conditions: { Mint: 'Mint', Excellent: 'Excellent', 'Very good': 'Very good', Good: 'Good', Fair: 'Fair' },
      resultCount: (shown, total) => `${shown} of ${total} ${total === 1 ? 'item' : 'items'}`,
      addTitle: 'Add item',
      editTitle: 'Edit item',
      addButton: 'Save item',
      saveButton: 'Save changes',
      detailValue: 'Value / asking price',
      detailType: 'Category',
      detailCondition: 'Condition',
      detailStatus: 'Status',
      detailNotes: 'Notes',
      edit: 'Edit',
      delete: 'Delete',
      acquire: 'Mark as acquired',
      list: 'List for sale',
      sold: 'Mark as sold',
      deleted: name => `${name} was deleted.`,
      created: name => `${name} was added.`,
      updated: name => `${name} was updated.`,
      acquired: name => `${name} is now in your collection.`,
      listed: name => `${name} is now listed for sale.`,
      markedSold: name => `${name} was marked as sold.`,
      confirmDelete: name => `Are you sure you want to delete â€œ${name}â€?`,
      confirmReset: 'Clear all local changes and restore the sample collection?',
      reset: 'The sample collection has been restored.',
      storageError: 'Local storage is unavailable. Changes will last only while this page stays open.',
      storageOk: 'Local storage is active. Your changes are saved in this browser.',
      noNotes: 'No notes added.',
    },
  }[language];

  const sampleItems = [
    { id: 'sample-01', name: 'Blue heron commemorative stamp', type: 'stamp', condition: 'Excellent', status: 'owned', value: 4.5, notes: 'Commemorative issue; clean perforations.', added: 8 },
    { id: 'sample-02', name: '1964 silver-colour coin', type: 'coin', condition: 'Very good', status: 'owned', value: 24, notes: 'A well-preserved example with light surface wear.', added: 7 },
    { id: 'sample-03', name: 'Ember Finch Â· No. 024', type: 'card', condition: 'Mint', status: 'owned', value: 18.5, notes: 'Illustrated trading card from the sample collection.', added: 6 },
    { id: 'sample-04', name: 'Harbour lighthouse stamp', type: 'stamp', condition: 'Very good', status: 'sale', value: 8, notes: 'Listed as an example of the selling workflow.', added: 5 },
    { id: 'sample-05', name: 'Golden compass Â· No. 011', type: 'card', condition: 'Excellent', status: 'wishlist', value: 12, notes: 'A card on the wanted list.', added: 4 },
    { id: 'sample-06', name: 'One guilder coin', type: 'coin', condition: 'Good', status: 'owned', value: 6.5, notes: 'Dutch coin; date and mint mark are sample details.', added: 3 },
    { id: 'sample-07', name: 'Botanical garden stamp', type: 'stamp', condition: 'Mint', status: 'sale', value: 3.75, notes: 'Unused stamp from a fictional garden series.', added: 2 },
    { id: 'sample-08', name: 'Moonlit owl Â· No. 032', type: 'card', condition: 'Very good', status: 'wishlist', value: 9, notes: 'A card saved for later.', added: 1 },
  ];

  const els = {
    grid: document.getElementById('collectors-grid'),
    empty: document.getElementById('collectors-empty'),
    search: document.getElementById('collectors-search'),
    category: document.getElementById('collectors-category'),
    sort: document.getElementById('collectors-sort'),
    filters: [...document.querySelectorAll('[data-status-filter]')],
    resultCount: document.getElementById('collectors-results-count'),
    announcement: document.getElementById('collectors-announcement'),
    storageNote: document.getElementById('collectors-storage-note'),
    itemDialog: document.getElementById('collectors-item-dialog'),
    detailTitle: document.getElementById('collectors-item-dialog-title'),
    detailContent: document.getElementById('collectors-detail-content'),
    detailActions: document.getElementById('collectors-detail-actions'),
    formDialog: document.getElementById('collectors-form-dialog'),
    form: document.getElementById('collectors-item-form'),
    formTitle: document.getElementById('collectors-form-title'),
    formId: document.getElementById('collectors-item-id'),
    formName: document.getElementById('collectors-name'),
    formType: document.getElementById('collectors-type'),
    formCondition: document.getElementById('collectors-condition'),
    formStatus: document.getElementById('collectors-status'),
    formValue: document.getElementById('collectors-value'),
    formNotes: document.getElementById('collectors-notes'),
    saveButton: document.getElementById('collectors-save'),
  };

  let items = loadItems();
  let activeStatus = 'all';

  function cloneSamples() {
    return sampleItems.map(item => ({ ...item }));
  }

  function loadItems() {
    try {
      const stored = localStorage.getItem(STORAGE_KEY);
      if (!stored) return cloneSamples();
      const parsed = JSON.parse(stored);
      if (!Array.isArray(parsed)) return cloneSamples();
      return parsed.filter(item => (
        item && typeof item.id === 'string'
        && typeof item.name === 'string'
        && ['card', 'stamp', 'coin'].includes(item.type)
        && ['owned', 'sale', 'wishlist', 'sold'].includes(item.status)
      )).map(item => ({
        id: item.id,
        name: item.name.slice(0, 70),
        type: item.type,
        condition: Object.hasOwn(text.conditions, item.condition) ? item.condition : 'Very good',
        status: item.status,
        value: Number.isFinite(Number(item.value)) ? Math.max(0, Number(item.value)) : 0,
        notes: typeof item.notes === 'string' ? item.notes.slice(0, 240) : '',
        added: Number.isFinite(Number(item.added)) ? Number(item.added) : Date.now(),
      }));
    } catch {
      return cloneSamples();
    }
  }

  function persist() {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(items));
      els.storageNote.textContent = text.storageOk;
    } catch {
      els.storageNote.textContent = text.storageError;
    }
  }

  function announce(message) {
    els.announcement.textContent = '';
    window.requestAnimationFrame(() => {
      els.announcement.textContent = message;
    });
  }

  function makeElement(tag, className, content) {
    const element = document.createElement(tag);
    if (className) element.className = className;
    if (content !== undefined) element.textContent = content;
    return element;
  }

  function makeButton(label, className, onClick) {
    const button = makeElement('button', className, label);
    button.type = 'button';
    button.addEventListener('click', onClick);
    return button;
  }

  function countByStatus(status) {
    return items.filter(item => item.status === status).length;
  }

  function formatMoney(value) {
    return currency.format(Number(value) || 0);
  }

  function updateStats() {
    const active = items.filter(item => item.status !== 'sold');
    const value = items
      .filter(item => item.status === 'owned' || item.status === 'sale')
      .reduce((sum, item) => sum + item.value, 0);

    document.getElementById('stat-total').textContent = String(active.length).padStart(2, '0');
    document.getElementById('stat-sale').textContent = String(countByStatus('sale')).padStart(2, '0');
    document.getElementById('stat-wishlist').textContent = String(countByStatus('wishlist')).padStart(2, '0');
    document.getElementById('stat-value').textContent = formatMoney(value);
    document.getElementById('count-all').textContent = String(items.length);
    document.getElementById('count-owned').textContent = String(countByStatus('owned'));
    document.getElementById('count-sale').textContent = String(countByStatus('sale'));
    document.getElementById('count-wishlist').textContent = String(countByStatus('wishlist'));
    document.getElementById('count-sold').textContent = String(countByStatus('sold'));
  }

  function createArt(item) {
    // The artwork contains visible lettering. Keep it in the button's natural
    // accessible name instead of hiding it behind an aria-label override.
    const art = makeElement('div', `collectors-art collectors-art-${item.type}`);
    const top = makeElement('span', 'collectors-art-top', item.type === 'card' ? 'FIELD NOTES' : item.type === 'stamp' ? 'POSTAGE' : 'COLLECTION');
    const symbol = makeElement('span', 'collectors-art-symbol', item.type === 'card' ? 'âœ³' : item.type === 'stamp' ? 'âœ¿' : 'âœ¦');
    const title = makeElement('strong', 'collectors-art-title', item.type === 'card' ? 'TRADING\nCARD' : item.type === 'stamp' ? 'POST\nSTAMP' : 'COIN');
    const bottom = makeElement('span', 'collectors-art-bottom', item.type === 'coin' ? 'EURO Â· 1964' : item.type === 'stamp' ? 'SERIES Â· 04' : 'NO. 024');
    art.append(top, symbol, title, bottom);
    return art;
  }

  function createCard(item) {
    const card = makeElement('article', 'collectors-item');
    card.setAttribute('role', 'listitem');
    card.dataset.id = item.id;

    const open = makeButton('', 'collectors-item-open', () => openDetails(item.id));
    const artwork = createArt(item);
    const itemDescription = makeElement(
      'span',
      'visually-hidden',
      `${item.name} â€” ${text.statuses[item.status]}`,
    );
    // Let the accessible name include both the visible artwork lettering and
    // the item description. This satisfies WCAG 2.5.3 (Label in Name).
    open.append(artwork, itemDescription);

    const meta = makeElement('div', 'collectors-item-meta');
    const type = makeElement('span', 'collectors-item-type', text.types[item.type]);
    const status = makeElement('span', `collectors-status collectors-status-${item.status}`, text.statuses[item.status]);
    const name = makeElement('h4', 'collectors-item-name', item.name);
    const condition = makeElement('p', 'collectors-item-condition', text.conditions[item.condition] || item.condition);
    const footer = makeElement('div', 'collectors-item-footer');
    const value = makeElement('strong', 'collectors-item-value', formatMoney(item.value));
    const detail = makeButton(language === 'nl' ? 'Details' : 'Details', 'collectors-item-detail', () => openDetails(item.id));
    detail.setAttribute('aria-label', `${language === 'nl' ? 'Details van' : 'Details for'} ${item.name}`);
    footer.append(value, detail);
    meta.append(type, status, name, condition, footer);
    card.append(open, meta);
    return card;
  }

  function getVisibleItems() {
    const query = els.search.value.trim().toLocaleLowerCase(language === 'nl' ? 'nl-NL' : 'en-IE');
    const category = els.category.value;
    const filtered = items.filter(item => {
      const matchesStatus = activeStatus === 'all' || item.status === activeStatus;
      const matchesCategory = category === 'all' || item.type === category;
      const matchesQuery = !query || `${item.name} ${item.notes} ${item.condition}`.toLocaleLowerCase().includes(query);
      return matchesStatus && matchesCategory && matchesQuery;
    });

    const sort = els.sort.value;
    filtered.sort((a, b) => {
      if (sort === 'name') return a.name.localeCompare(b.name, language);
      if (sort === 'value-desc') return b.value - a.value || a.name.localeCompare(b.name, language);
      if (sort === 'value-asc') return a.value - b.value || a.name.localeCompare(b.name, language);
      return b.added - a.added;
    });
    return filtered;
  }

  function render() {
    updateStats();
    const visible = getVisibleItems();
    const fragment = document.createDocumentFragment();
    visible.forEach(item => fragment.append(createCard(item)));
    els.grid.replaceChildren(fragment);
    els.grid.hidden = visible.length === 0;
    els.empty.hidden = visible.length !== 0;
    els.resultCount.textContent = text.resultCount(visible.length, items.length);
    els.filters.forEach(button => {
      const selected = button.dataset.statusFilter === activeStatus;
      button.classList.toggle('is-active', selected);
      button.setAttribute('aria-pressed', String(selected));
    });
  }

  function addDetailRow(parent, label, value) {
    const row = makeElement('div', 'collectors-detail-row');
    row.append(makeElement('dt', '', label), makeElement('dd', '', value));
    parent.append(row);
  }

  function openDetails(id) {
    const item = items.find(entry => entry.id === id);
    if (!item) return;
    els.detailTitle.textContent = item.name;
    els.detailContent.replaceChildren();

    const top = makeElement('div', 'collectors-detail-top');
    top.append(createArt(item));
    const info = makeElement('div', 'collectors-detail-copy');
    info.append(
      makeElement('span', `collectors-status collectors-status-${item.status}`, text.statuses[item.status]),
      makeElement('p', 'collectors-detail-category', text.types[item.type]),
      makeElement('p', 'collectors-detail-price', formatMoney(item.value)),
      makeElement('p', 'collectors-detail-condition', text.conditions[item.condition] || item.condition),
    );
    top.append(info);
    els.detailContent.append(top);

    const list = makeElement('dl', 'collectors-detail-list');
    addDetailRow(list, text.detailType, text.types[item.type]);
    addDetailRow(list, text.detailCondition, text.conditions[item.condition] || item.condition);
    addDetailRow(list, text.detailStatus, text.statuses[item.status]);
    addDetailRow(list, text.detailValue, formatMoney(item.value));
    addDetailRow(list, text.detailNotes, item.notes || text.noNotes);
    els.detailContent.append(list);

    const actions = [];
    actions.push(makeButton(text.edit, 'button ghost', () => openForm(item)));
    if (item.status === 'wishlist') {
      actions.push(makeButton(text.acquire, 'button primary', () => changeStatus(item.id, 'owned')));
    }
    if (item.status === 'owned') {
      actions.push(makeButton(text.list, 'button primary', () => changeStatus(item.id, 'sale')));
    }
    if (item.status === 'sale') {
      actions.push(makeButton(text.sold, 'button primary', () => changeStatus(item.id, 'sold')));
    }
    actions.push(makeButton(text.delete, 'button danger', () => deleteItem(item.id)));
    els.detailActions.replaceChildren(...actions);
    els.itemDialog.showModal();
  }

  function openForm(item = null) {
    els.form.reset();
    els.formId.value = item?.id || '';
    els.formName.value = item?.name || '';
    els.formType.value = item?.type || 'card';
    els.formCondition.value = item?.condition || 'Very good';
    els.formStatus.value = item?.status || 'owned';
    els.formValue.value = String(item?.value ?? 0);
    els.formNotes.value = item?.notes || '';
    els.formTitle.textContent = item ? text.editTitle : text.addTitle;
    els.saveButton.textContent = item ? text.saveButton : text.addButton;
    if (els.itemDialog.open) els.itemDialog.close();
    els.formDialog.showModal();
    window.requestAnimationFrame(() => els.formName.focus());
  }

  function changeStatus(id, status) {
    const item = items.find(entry => entry.id === id);
    if (!item) return;
    item.status = status;
    persist();
    render();
    els.itemDialog.close();
    const messages = {
      owned: text.acquired,
      sale: text.listed,
      sold: text.markedSold,
    };
    announce(messages[status](item.name));
  }

  function deleteItem(id) {
    const item = items.find(entry => entry.id === id);
    if (!item || !window.confirm(text.confirmDelete(item.name))) return;
    items = items.filter(entry => entry.id !== id);
    persist();
    render();
    els.itemDialog.close();
    announce(text.deleted(item.name));
  }

  function resetSamples() {
    if (!window.confirm(text.confirmReset)) return;
    items = cloneSamples();
    activeStatus = 'all';
    els.search.value = '';
    els.category.value = 'all';
    els.sort.value = 'recent';
    persist();
    render();
    announce(text.reset);
  }

  els.form.addEventListener('submit', event => {
    event.preventDefault();
    if (!els.form.reportValidity()) return;

    const name = els.formName.value.trim();
    const value = Number(els.formValue.value);
    if (!name || !Number.isFinite(value) || value < 0) return;

    const id = els.formId.value;
    const existing = items.find(item => item.id === id);
    const record = {
      id: existing?.id || `item-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
      name,
      type: els.formType.value,
      condition: els.formCondition.value,
      status: els.formStatus.value,
      value: Math.round(value * 100) / 100,
      notes: els.formNotes.value.trim(),
      added: existing?.added || Date.now(),
    };

    if (existing) {
      Object.assign(existing, record);
    } else {
      items.unshift(record);
    }
    persist();
    render();
    els.formDialog.close();
    announce(existing ? text.updated(name) : text.created(name));
  });

  els.filters.forEach(button => {
    button.addEventListener('click', () => {
      activeStatus = button.dataset.statusFilter;
      render();
    });
  });

  els.search.addEventListener('input', render);
  els.category.addEventListener('change', render);
  els.sort.addEventListener('change', render);
  document.getElementById('collectors-add').addEventListener('click', () => openForm());
  document.getElementById('collectors-reset').addEventListener('click', resetSamples);
  document.getElementById('collectors-clear-filters').addEventListener('click', () => {
    activeStatus = 'all';
    els.search.value = '';
    els.category.value = 'all';
    els.sort.value = 'recent';
    render();
    els.search.focus();
  });

  document.querySelectorAll('[data-close-dialog]').forEach(button => {
    button.addEventListener('click', () => button.closest('dialog').close());
  });

  [els.itemDialog, els.formDialog].forEach(dialog => {
    dialog.addEventListener('click', event => {
      if (event.target === dialog) dialog.close();
    });
  });

  persist();
  render();
})();
