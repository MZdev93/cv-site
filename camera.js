/* ========================================================================
   camera.js — extended spreadsheet-style Camera tracker demonstration.
   Fictional records are stored in this browser only.
   ======================================================================== */

(() => {
  'use strict';

  const root = document.getElementById('camera-app');
  if (!root) return;

  const language = document.documentElement.lang === 'en' ? 'en' : 'nl';
  const STORAGE_KEY = 'cv-camera-tracker-demo-v2';
  const LEGACY_STORAGE_KEY = 'cv-camera-tracker-demo-v1';
  const locale = language === 'nl' ? 'nl-NL' : 'en-GB';

  const labels = {
    nl: {
      addTitle: 'Camera toevoegen',
      editTitle: 'Camera bewerken',
      addAction: 'Registratie opslaan',
      saveAction: 'Wijzigingen opslaan',
      edit: 'Bewerken',
      delete: 'Verwijderen',
      resultCount: (shown, total) => `${shown} van ${total} registraties`,
      resultCountSingle: (shown, total) => `${shown} van ${total} registratie`,
      recordAdded: name => `${name} is toegevoegd.`,
      recordUpdated: name => `${name} is bijgewerkt.`,
      recordDeleted: name => `${name} is verwijderd.`,
      confirmDelete: name => `Weet je zeker dat je de registratie “${name}” wilt verwijderen?`,
      confirmReset: 'Alle lokale wijzigingen wissen en de voorbeeldregistraties herstellen?',
      reset: 'De voorbeeldregistraties zijn hersteld.',
      storageOk: 'Wijzigingen worden lokaal in deze browser bewaard.',
      storageError: 'Lokale opslag is niet beschikbaar. Wijzigingen blijven alleen zolang deze pagina openstaat.',
      empty: 'Geen registraties gevonden.',
      noValue: '—',
      installationCaption: 'Installatie',
      type: { fixed: 'Vast', dome: 'Dome', ptz: 'PTZ / draaibaar', bullet: 'Bullet', panoramic: 'Panoramisch' },
      status: { active: 'Actief', maintenance: 'In onderhoud', inactive: 'Inactief' },
      exportName: 'camera-register-voorbeeld.csv',
      exportReady: count => `${count} registraties zijn geëxporteerd naar CSV.`,
      exportEmpty: 'Er zijn geen registraties om te exporteren.',
    },
    en: {
      addTitle: 'Add camera',
      editTitle: 'Edit camera',
      addAction: 'Save record',
      saveAction: 'Save changes',
      edit: 'Edit',
      delete: 'Delete',
      resultCount: (shown, total) => `${shown} of ${total} records`,
      resultCountSingle: (shown, total) => `${shown} of ${total} record`,
      recordAdded: name => `${name} was added.`,
      recordUpdated: name => `${name} was updated.`,
      recordDeleted: name => `${name} was deleted.`,
      confirmDelete: name => `Are you sure you want to delete the “${name}” record?`,
      confirmReset: 'Clear all local changes and restore the sample records?',
      reset: 'The sample records have been restored.',
      storageOk: 'Changes are stored locally in this browser.',
      storageError: 'Local storage is unavailable. Changes will last only while this page stays open.',
      empty: 'No records found.',
      noValue: '—',
      installationCaption: 'Installed',
      type: { fixed: 'Fixed', dome: 'Dome', ptz: 'PTZ / pan-tilt-zoom', bullet: 'Bullet', panoramic: 'Panoramic' },
      status: { active: 'Active', maintenance: 'Maintenance', inactive: 'Inactive' },
      exportName: 'camera-register-sample.csv',
      exportReady: count => `${count} records were exported to CSV.`,
      exportEmpty: 'There are no records to export.',
    },
  }[language];

  const sampleRecords = [
    {
      id: 'sample-01', code: 'CAM-001', name: 'Town square — overview',
      location: 'Roermond · sample zone A', address: 'Example pole 04 · north side',
      installationDate: '2022-09-08', date: '2022-09-14', time: '08:32', timeZone: 'Europe/Amsterdam', type: 'dome', status: 'active',
      latitude: 51.19421, longitude: 5.98713, direction: 'North-east · open square',
      lastVerifiedDate: '2022-09-20', lastVerifiedTime: '09:15',
      operator: 'Example city services',
      source: 'Example municipal register · record 001',
      notes: 'Fictional overview record for the central square.',
    },
    {
      id: 'sample-02', code: 'CAM-002', name: 'Station entrance',
      location: 'Utrecht · sample zone B', address: 'Example entrance · platform side',
      installationDate: '2022-09-29', date: '2022-10-03', time: '11:06', timeZone: 'Europe/Amsterdam', type: 'bullet', status: 'active',
      latitude: 52.09074, longitude: 5.12142, direction: 'South · main entrance',
      lastVerifiedDate: '2022-10-07', lastVerifiedTime: '14:40',
      operator: 'Example transport office',
      source: 'Example transport register · record 014',
      notes: 'Fictional entrance overview.',
    },
    {
      id: 'sample-03', code: 'CAM-003', name: 'Public car park',
      location: 'Eindhoven · sample zone C', address: 'Example level 1 · exit lane',
      installationDate: '2022-10-12', date: '2022-10-18', time: '16:48', timeZone: 'Europe/Amsterdam', type: 'ptz', status: 'maintenance',
      latitude: 51.44164, longitude: 5.46972, direction: 'West · vehicle exit',
      lastVerifiedDate: '2022-10-21', lastVerifiedTime: '10:05',
      operator: 'Example parking services',
      source: 'Example parking register · record 022',
      notes: 'Sample record with a maintenance status.',
    },
    {
      id: 'sample-04', code: 'CAM-004', name: 'Pedestrian bridge',
      location: 'Maastricht · sample zone A', address: 'Example bridge · east approach',
      installationDate: '2022-10-28', date: '2022-11-02', time: '07:54', timeZone: 'Europe/Amsterdam', type: 'fixed', status: 'active',
      latitude: 50.85137, longitude: 5.69097, direction: 'East · walkway',
      lastVerifiedDate: '2022-11-05', lastVerifiedTime: '08:20',
      operator: 'Example public-space team',
      source: 'Example public-space register · record 037',
      notes: 'Fictional pedestrian route record.',
    },
    {
      id: 'sample-05', code: 'CAM-005', name: 'Library entrance',
      location: 'Groningen · sample zone B', address: 'Example building · south facade',
      installationDate: '2022-11-09', date: '2022-11-16', time: '12:22', timeZone: 'Europe/Amsterdam', type: 'dome', status: 'inactive',
      latitude: 53.21938, longitude: 6.56650, direction: 'South-west · entrance doors',
      lastVerifiedDate: '2022-11-19', lastVerifiedTime: '13:10',
      operator: 'Example building services',
      source: 'Example public-building register · record 041',
      notes: 'Example record marked inactive.',
    },
    {
      id: 'sample-06', code: 'CAM-006', name: 'Market street',
      location: 'Roermond · sample zone D', address: 'Example street · market corner',
      installationDate: '2022-11-24', date: '2022-12-01', time: '18:03', timeZone: 'Europe/Amsterdam', type: 'panoramic', status: 'active',
      latitude: 51.19312, longitude: 5.98904, direction: 'Panoramic · street crossing',
      lastVerifiedDate: '2022-12-04', lastVerifiedTime: '18:30',
      operator: 'Example street services',
      source: 'Example street register · record 052',
      notes: 'Sample street-level record.',
    },
    {
      id: 'sample-07', code: 'CAM-007', name: 'Riverside path',
      location: 'Nijmegen · sample zone C', address: 'Example route · riverside bend',
      installationDate: '2022-12-05', date: '2022-12-12', time: '06:41', timeZone: 'Europe/Amsterdam', type: 'fixed', status: 'maintenance',
      latitude: 51.84258, longitude: 5.85462, direction: 'North · footpath',
      lastVerifiedDate: '2022-12-15', lastVerifiedTime: '07:05',
      operator: 'Example route services',
      source: 'Example route register · record 063',
      notes: 'Fictional route record awaiting maintenance.',
    },
  ];

  const els = {
    body: document.getElementById('camera-table-body'),
    search: document.getElementById('camera-search'),
    statusFilter: document.getElementById('camera-status-filter'),
    empty: document.getElementById('camera-empty'),
    resultCount: document.getElementById('camera-results-count'),
    statTotal: document.getElementById('camera-stat-total'),
    statActive: document.getElementById('camera-stat-active'),
    statLocations: document.getElementById('camera-stat-locations'),
    statCoordinates: document.getElementById('camera-stat-coordinates'),
    storageNote: document.getElementById('camera-storage-note'),
    announcement: document.getElementById('camera-announcement'),
    dialog: document.getElementById('camera-dialog'),
    form: document.getElementById('camera-form'),
    dialogTitle: document.getElementById('camera-dialog-title'),
    id: document.getElementById('camera-id'),
    code: document.getElementById('camera-code'),
    name: document.getElementById('camera-name'),
    location: document.getElementById('camera-location'),
    address: document.getElementById('camera-address'),
    date: document.getElementById('camera-date'),
    time: document.getElementById('camera-time'),
    timeZone: document.getElementById('camera-timezone'),
    installationDate: document.getElementById('camera-install-date'),
    type: document.getElementById('camera-type'),
    status: document.getElementById('camera-status'),
    latitude: document.getElementById('camera-latitude'),
    longitude: document.getElementById('camera-longitude'),
    direction: document.getElementById('camera-direction'),
    verifiedDate: document.getElementById('camera-verified-date'),
    verifiedTime: document.getElementById('camera-verified-time'),
    operator: document.getElementById('camera-operator'),
    source: document.getElementById('camera-source'),
    notes: document.getElementById('camera-notes'),
    save: document.getElementById('camera-save'),
  };

  let records = loadRecords();
  let sortKey = 'name';
  let sortDirection = 'asc';
  let storageAvailable = true;

  function cloneSamples() {
    return sampleRecords.map(record => ({ ...record }));
  }

  function localDateValue() {
    const now = new Date();
    const local = new Date(now.getTime() - now.getTimezoneOffset() * 60000);
    return local.toISOString().slice(0, 10);
  }

  function localTimeValue() {
    const now = new Date();
    return `${String(now.getHours()).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')}`;
  }

  function normalizeRecord(record, index = 0) {
    const date = typeof record.date === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(record.date)
      ? record.date
      : '2022-01-01';
    const time = typeof record.time === 'string' && /^([01]\d|2[0-3]):[0-5]\d$/.test(record.time)
      ? record.time
      : '09:00';
    const status = ['active', 'maintenance', 'inactive'].includes(record.status) ? record.status : 'active';
    const type = ['fixed', 'dome', 'ptz', 'bullet', 'panoramic'].includes(record.type) ? record.type : 'fixed';
    return {
      id: typeof record.id === 'string' ? record.id : `legacy-${index + 1}`,
      code: typeof record.code === 'string' && record.code ? record.code : `CAM-${String(index + 1).padStart(3, '0')}`,
      name: String(record.name || '').slice(0, 80),
      location: String(record.location || '').slice(0, 100),
      address: typeof record.address === 'string' ? record.address.slice(0, 140) : '',
      installationDate: typeof record.installationDate === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(record.installationDate) ? record.installationDate : '',
      date,
      time,
      timeZone: ['Europe/Amsterdam', 'UTC', 'Europe/London', 'Europe/Brussels', 'Europe/Berlin'].includes(record.timeZone) ? record.timeZone : 'Europe/Amsterdam',
      type,
      status,
      latitude: Number(record.latitude),
      longitude: Number(record.longitude),
      direction: typeof record.direction === 'string' ? record.direction.slice(0, 100) : '',
      lastVerifiedDate: typeof record.lastVerifiedDate === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(record.lastVerifiedDate)
        ? record.lastVerifiedDate
        : date,
      lastVerifiedTime: typeof record.lastVerifiedTime === 'string' && /^([01]\d|2[0-3]):[0-5]\d$/.test(record.lastVerifiedTime)
        ? record.lastVerifiedTime
        : time,
      operator: typeof record.operator === 'string' ? record.operator.slice(0, 100) : '',
      source: typeof record.source === 'string' ? record.source.slice(0, 140) : '',
      notes: typeof record.notes === 'string' ? record.notes.slice(0, 300) : '',
    };
  }

  function isValidRecord(record) {
    return record
      && typeof record.id === 'string'
      && typeof record.name === 'string'
      && typeof record.location === 'string'
      && /^\d{4}-\d{2}-\d{2}$/.test(record.date)
      && Number.isFinite(Number(record.latitude))
      && Number(record.latitude) >= -90
      && Number(record.latitude) <= 90
      && Number.isFinite(Number(record.longitude))
      && Number(record.longitude) >= -180
      && Number(record.longitude) <= 180;
  }

  function loadRecords() {
    try {
      let stored = localStorage.getItem(STORAGE_KEY);
      if (!stored) {
        const legacy = localStorage.getItem(LEGACY_STORAGE_KEY);
        if (legacy) {
          stored = legacy;
          localStorage.setItem(STORAGE_KEY, legacy);
        }
      }
      if (!stored) return cloneSamples();
      const parsed = JSON.parse(stored);
      if (!Array.isArray(parsed)) return cloneSamples();
      return parsed.filter(isValidRecord).map(normalizeRecord);
    } catch {
      return cloneSamples();
    }
  }

  function persist() {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(records));
      storageAvailable = true;
    } catch {
      storageAvailable = false;
    }
    els.storageNote.textContent = storageAvailable ? labels.storageOk : labels.storageError;
  }

  function announce(message) {
    els.announcement.textContent = '';
    window.requestAnimationFrame(() => {
      els.announcement.textContent = message;
    });
  }

  function formatDate(value) {
    if (!value) return labels.noValue;
    const date = new Date(`${value}T12:00:00`);
    return new Intl.DateTimeFormat(locale, { day: '2-digit', month: 'short', year: 'numeric' }).format(date);
  }

  function appendSubtext(parent, text, className = '') {
    const span = document.createElement('span');
    if (className) span.className = className;
    span.textContent = text;
    parent.append(span);
  }

  function createCell(value, className = '') {
    const cell = document.createElement('td');
    if (className) cell.className = className;
    cell.textContent = value;
    return cell;
  }

  function createLocationCell(record) {
    const cell = createCell('', 'camera-cell-location');
    appendSubtext(cell, record.location, 'camera-cell-primary');
    if (record.address) appendSubtext(cell, record.address, 'camera-cell-secondary');
    return cell;
  }

  function createDateTimeCell(dateValue, timeValue, className = '', timeZone = '', installationDate = '') {
    const cell = createCell('', `camera-cell-datetime ${className}`.trim());
    appendSubtext(cell, formatDate(dateValue), 'camera-cell-primary');
    if (timeValue) appendSubtext(cell, timeValue, 'camera-cell-secondary camera-cell-time');
    if (timeZone) appendSubtext(cell, timeZone, 'camera-cell-secondary camera-cell-zone');
    if (installationDate) appendSubtext(cell, `${labels.installationCaption}: ${formatDate(installationDate)}`, 'camera-cell-secondary');
    return cell;
  }

  function createCoordinatesCell(record) {
    const cell = createCell('', 'camera-cell-coordinate');
    appendSubtext(cell, Number(record.latitude).toFixed(5), 'camera-cell-primary');
    appendSubtext(cell, Number(record.longitude).toFixed(5), 'camera-cell-secondary');
    return cell;
  }

  function createStatusCell(status) {
    const cell = createCell('');
    const badge = document.createElement('span');
    badge.className = `camera-status-badge is-${status}`;
    badge.textContent = labels.status[status] || labels.status.inactive;
    cell.append(badge);
    return cell;
  }

  function compareValue(record, key) {
    if (key === 'date') return `${record.date} ${record.time}`;
    if (key === 'lastVerifiedDate') return `${record.lastVerifiedDate} ${record.lastVerifiedTime}`;
    return record[key] ?? '';
  }

  function sortRecords(items) {
    const copy = [...items];
    copy.sort((a, b) => {
      const first = String(compareValue(a, sortKey)).toLocaleLowerCase(locale);
      const second = String(compareValue(b, sortKey)).toLocaleLowerCase(locale);
      const comparison = first.localeCompare(second, locale, { numeric: true });
      return comparison * (sortDirection === 'asc' ? 1 : -1);
    });
    return copy;
  }

  function visibleRecords() {
    const query = els.search.value.trim().toLocaleLowerCase(locale);
    const selectedStatus = els.statusFilter.value;
    const filtered = records.filter(record => {
      const searchable = Object.values(record).join(' ').toLocaleLowerCase(locale);
      return searchable.includes(query) && (selectedStatus === 'all' || record.status === selectedStatus);
    });
    return sortRecords(filtered);
  }

  function updateStats() {
    els.statTotal.textContent = String(records.length).padStart(2, '0');
    els.statActive.textContent = String(records.filter(record => record.status === 'active').length).padStart(2, '0');
    els.statLocations.textContent = String(new Set(records.map(record => record.location)).size).padStart(2, '0');
    els.statCoordinates.textContent = String(records.filter(record => (
      Number.isFinite(record.latitude) && Number.isFinite(record.longitude)
    )).length).padStart(2, '0');
  }

  function render() {
    const items = visibleRecords();
    const fragment = document.createDocumentFragment();

    items.forEach(record => {
      const row = document.createElement('tr');
      row.dataset.recordId = record.id;
      row.append(
        createCell(record.code, 'camera-cell-code'),
        createCell(record.name, 'camera-cell-name'),
        createLocationCell(record),
        createDateTimeCell(record.date, record.time, '', record.timeZone, record.installationDate),
        createCell(labels.type[record.type] || labels.type.fixed),
        createStatusCell(record.status),
        createCoordinatesCell(record),
        createCell(record.direction || labels.noValue, 'camera-cell-direction'),
        createDateTimeCell(record.lastVerifiedDate, record.lastVerifiedTime, '', record.timeZone),
      );

      const actions = document.createElement('td');
      actions.className = 'camera-row-actions no-print';
      const editButton = document.createElement('button');
      editButton.type = 'button';
      editButton.className = 'camera-row-action';
      editButton.dataset.cameraAction = 'edit';
      editButton.dataset.cameraId = record.id;
      editButton.textContent = labels.edit;
      editButton.setAttribute('aria-label', `${labels.edit}: ${record.name}`);
      const deleteButton = document.createElement('button');
      deleteButton.type = 'button';
      deleteButton.className = 'camera-row-action is-delete';
      deleteButton.dataset.cameraAction = 'delete';
      deleteButton.dataset.cameraId = record.id;
      deleteButton.textContent = labels.delete;
      deleteButton.setAttribute('aria-label', `${labels.delete}: ${record.name}`);
      actions.append(editButton, deleteButton);
      row.append(actions);
      fragment.append(row);
    });

    els.body.replaceChildren(fragment);
    els.empty.hidden = items.length > 0;
    els.resultCount.textContent = items.length === 1
      ? labels.resultCountSingle(items.length, records.length)
      : labels.resultCount(items.length, records.length);
    updateStats();
    updateSortIndicators();
  }

  function updateSortIndicators() {
    document.querySelectorAll('[data-sort-cell]').forEach(cell => {
      const active = cell.dataset.sortCell === sortKey;
      if (active) {
        cell.setAttribute('aria-sort', sortDirection === 'asc' ? 'ascending' : 'descending');
      } else {
        cell.removeAttribute('aria-sort');
      }
    });
  }

  function nextCameraCode() {
    const highest = records.reduce((max, record) => {
      const match = /^CAM-(\d+)$/i.exec(record.code || '');
      return match ? Math.max(max, Number(match[1])) : max;
    }, 0);
    return `CAM-${String(highest + 1).padStart(3, '0')}`;
  }

  function openForm(record = null) {
    const editing = Boolean(record);
    const today = localDateValue();
    const now = localTimeValue();
    els.form.reset();
    els.id.value = editing ? record.id : '';
    els.code.value = editing ? record.code : nextCameraCode();
    els.name.value = editing ? record.name : '';
    els.location.value = editing ? record.location : '';
    els.address.value = editing ? record.address : '';
    els.date.value = editing ? record.date : today;
    els.time.value = editing ? record.time : now;
    els.timeZone.value = editing ? record.timeZone : 'Europe/Amsterdam';
    els.installationDate.value = editing ? record.installationDate : '';
    els.type.value = editing ? record.type : 'fixed';
    els.status.value = editing ? record.status : 'active';
    els.latitude.value = editing ? String(record.latitude) : '';
    els.longitude.value = editing ? String(record.longitude) : '';
    els.direction.value = editing ? record.direction : '';
    els.verifiedDate.value = editing ? record.lastVerifiedDate : today;
    els.verifiedTime.value = editing ? record.lastVerifiedTime : now;
    els.operator.value = editing ? record.operator : '';
    els.source.value = editing ? record.source : '';
    els.notes.value = editing ? record.notes : '';
    els.dialogTitle.textContent = editing ? labels.editTitle : labels.addTitle;
    els.save.textContent = editing ? labels.saveAction : labels.addAction;
    els.dialog.showModal();
    els.name.focus();
  }

  function closeForm() {
    if (els.dialog.open) els.dialog.close();
  }

  function handleSubmit(event) {
    event.preventDefault();
    if (!els.form.reportValidity()) return;

    const id = els.id.value || `camera-${Date.now()}`;
    const previous = records.find(record => record.id === id);
    const record = {
      id,
      code: els.code.value.trim(),
      name: els.name.value.trim(),
      location: els.location.value.trim(),
      address: els.address.value.trim(),
      installationDate: els.installationDate.value,
      date: els.date.value,
      time: els.time.value,
      timeZone: els.timeZone.value,
      type: els.type.value,
      status: els.status.value,
      latitude: Number(els.latitude.value),
      longitude: Number(els.longitude.value),
      direction: els.direction.value.trim(),
      lastVerifiedDate: els.verifiedDate.value,
      lastVerifiedTime: els.verifiedTime.value,
      operator: els.operator.value.trim(),
      source: els.source.value.trim(),
      notes: els.notes.value.trim(),
    };

    if (!record.code || !record.name || !record.location || !record.date
      || !/^([01]\d|2[0-3]):[0-5]\d$/.test(record.time)
      || !['Europe/Amsterdam', 'UTC', 'Europe/London', 'Europe/Brussels', 'Europe/Berlin'].includes(record.timeZone)
      || !['fixed', 'dome', 'ptz', 'bullet', 'panoramic'].includes(record.type)
      || !['active', 'maintenance', 'inactive'].includes(record.status)
      || !Number.isFinite(record.latitude) || !Number.isFinite(record.longitude)
      || record.latitude < -90 || record.latitude > 90
      || record.longitude < -180 || record.longitude > 180) return;

    if (record.lastVerifiedDate && !record.lastVerifiedTime) record.lastVerifiedTime = '';
    if (!record.lastVerifiedDate) record.lastVerifiedTime = '';

    if (previous) {
      records = records.map(item => item.id === id ? record : item);
      announce(labels.recordUpdated(record.name));
    } else {
      records = [...records, record];
      announce(labels.recordAdded(record.name));
    }

    persist();
    render();
    closeForm();
  }

  function handleRowAction(event) {
    const button = event.target.closest('[data-camera-action]');
    if (!button) return;
    const record = records.find(item => item.id === button.dataset.cameraId);
    if (!record) return;

    if (button.dataset.cameraAction === 'edit') {
      openForm(record);
      return;
    }

    if (button.dataset.cameraAction === 'delete' && window.confirm(labels.confirmDelete(record.name))) {
      records = records.filter(item => item.id !== record.id);
      persist();
      render();
      announce(labels.recordDeleted(record.name));
    }
  }

  function csvValue(value) {
    let text = String(value ?? '');
    if (typeof value === 'string' && /^[\s]*[=+@-]/.test(text)) text = `'${text}`;
    return `"${text.replaceAll('"', '""')}"`;
  }

  function exportCsv() {
    const items = visibleRecords();
    if (!items.length) {
      announce(labels.exportEmpty);
      return;
    }

    const headings = [
      'Camera ID', 'Name', 'Location', 'Address / position', 'Installation date',
      'Registration date', 'Registration time', 'Time zone', 'Camera type', 'Status',
      'Latitude', 'Longitude', 'Viewing direction / coverage', 'Last verified date',
      'Last verified time', 'Operator / organisation', 'Source / reference', 'Notes',
    ];
    const rows = items.map(record => [
      record.code, record.name, record.location, record.address, record.installationDate,
      record.date, record.time, record.timeZone, labels.type[record.type], labels.status[record.status],
      record.latitude, record.longitude, record.direction, record.lastVerifiedDate,
      record.lastVerifiedTime, record.operator, record.source, record.notes,
    ]);
    const csv = [headings, ...rows].map(row => row.map(csvValue).join(',')).join('\r\n');
    const blob = new Blob([`\uFEFF${csv}`], { type: 'text/csv;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const anchor = document.createElement('a');
    anchor.href = url;
    anchor.download = labels.exportName;
    document.body.append(anchor);
    anchor.click();
    anchor.remove();
    window.setTimeout(() => URL.revokeObjectURL(url), 1000);
    announce(labels.exportReady(items.length));
  }

  document.getElementById('camera-add').addEventListener('click', () => openForm());
  document.getElementById('camera-reset').addEventListener('click', () => {
    if (!window.confirm(labels.confirmReset)) return;
    records = cloneSamples();
    els.search.value = '';
    els.statusFilter.value = 'all';
    sortKey = 'name';
    sortDirection = 'asc';
    persist();
    render();
    announce(labels.reset);
  });
  document.getElementById('camera-export').addEventListener('click', exportCsv);
  document.getElementById('camera-clear-search').addEventListener('click', () => {
    els.search.value = '';
    els.statusFilter.value = 'all';
    render();
    els.search.focus();
  });
  document.getElementById('camera-close').addEventListener('click', closeForm);
  document.getElementById('camera-cancel').addEventListener('click', closeForm);
  els.form.addEventListener('submit', handleSubmit);
  els.body.addEventListener('click', handleRowAction);
  els.search.addEventListener('input', render);
  els.statusFilter.addEventListener('change', render);

  document.querySelectorAll('[data-camera-sort]').forEach(button => {
    button.addEventListener('click', () => {
      const key = button.dataset.cameraSort;
      if (!['code', 'name', 'location', 'date', 'type', 'status', 'direction', 'lastVerifiedDate'].includes(key)) return;
      if (sortKey === key) {
        sortDirection = sortDirection === 'asc' ? 'desc' : 'asc';
      } else {
        sortKey = key;
        sortDirection = ['date', 'lastVerifiedDate'].includes(key) ? 'desc' : 'asc';
      }
      render();
    });
  });

  els.storageNote.textContent = labels.storageOk;
  render();
})();
