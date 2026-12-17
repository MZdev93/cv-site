(() => {
  'use strict';

  const STORAGE_KEY = 'cv-party-demo-v1';
  const language = document.documentElement.lang === 'nl' ? 'nl' : 'en';
  const isDutch = language === 'nl';
  const text = {
    nl: {
      date: value => new Intl.DateTimeFormat('nl-NL', { dateStyle: 'long' }).format(new Date(`${value}T12:00:00`)),
      eventOption: (title, date) => `${title} · ${date}`,
      total: n => `${n} ${n === 1 ? 'gast' : 'gasten'}`,
      noGuests: 'Er zijn nog geen gasten voor dit evenement.',
      noMatches: 'Geen gasten gevonden met deze zoekterm of filter.',
      edit: 'Bewerken', delete: 'Verwijderen',
      status: { accepted: 'Aanwezig', pending: 'Wacht op reactie', declined: 'Afgezegd' },
      group: { Friends: 'Vrienden', Family: 'Familie', Work: 'Werk', Other: 'Overig' },
      createdEvent: 'Evenement toegevoegd.', updatedEvent: 'Evenement bijgewerkt.',
      deletedEvent: 'Evenement verwijderd.', createdGuest: 'Gast toegevoegd.',
      updatedGuest: 'Gast bijgewerkt.', deletedGuest: 'Gast verwijderd.',
      statusChanged: name => `RSVP-status van ${name} bijgewerkt.`,
      eventDeleteConfirm: name => `Weet je zeker dat je “${name}” en de bijbehorende gastenlijst wilt verwijderen?`,
      guestDeleteConfirm: name => `Weet je zeker dat je ${name} wilt verwijderen?`,
      resetConfirm: 'Alle wijzigingen wissen en de voorbeeldgegevens herstellen?',
      storageAvailable: 'Demo-opslag: je wijzigingen worden lokaal in deze browser bewaard. Er worden geen uitnodigingen verstuurd.',
      storageUnavailable: 'Lokale opslag is niet beschikbaar. Je wijzigingen blijven alleen bestaan zolang deze pagina geopend is.',
      noStorageSave: 'Wijziging verwerkt, maar niet lokaal opgeslagen.',
      addEventTitle: 'Nieuw evenement', editEventTitle: 'Evenement bewerken',
      addGuestTitle: 'Gast toevoegen', editGuestTitle: 'Gast bewerken',
      eventSaved: 'Evenement opslaan', guestSaved: 'Gast opslaan',
      resultCount: n => `${n} ${n === 1 ? 'gast weergegeven' : 'gasten weergegeven'}`,
      emptySearch: 'Geen gasten gevonden', noEvents: 'Voeg eerst een evenement toe.',
      resetDone: 'Voorbeeldgegevens hersteld.', lastEvent: 'Je moet ten minste één evenement behouden.',
    },
    en: {
      date: value => new Intl.DateTimeFormat('en-GB', { dateStyle: 'long' }).format(new Date(`${value}T12:00:00`)),
      eventOption: (title, date) => `${title} · ${date}`,
      total: n => `${n} ${n === 1 ? 'guest' : 'guests'}`,
      noGuests: 'There are no guests for this event yet.',
      noMatches: 'No guests match this search or filter.',
      edit: 'Edit', delete: 'Delete',
      status: { accepted: 'Attending', pending: 'Awaiting reply', declined: 'Declined' },
      group: { Friends: 'Friends', Family: 'Family', Work: 'Work', Other: 'Other' },
      createdEvent: 'Event added.', updatedEvent: 'Event updated.',
      deletedEvent: 'Event deleted.', createdGuest: 'Guest added.',
      updatedGuest: 'Guest updated.', deletedGuest: 'Guest deleted.',
      statusChanged: name => `RSVP status updated for ${name}.`,
      eventDeleteConfirm: name => `Are you sure you want to delete “${name}” and its guest list?`,
      guestDeleteConfirm: name => `Are you sure you want to delete ${name}?`,
      resetConfirm: 'Clear all changes and restore the sample data?',
      storageAvailable: 'Demo storage: your changes are saved locally in this browser. No invitations are sent.',
      storageUnavailable: 'Local storage is unavailable. Changes will only last while this page remains open.',
      noStorageSave: 'Change applied, but could not be saved locally.',
      addEventTitle: 'New event', editEventTitle: 'Edit event',
      addGuestTitle: 'Add guest', editGuestTitle: 'Edit guest',
      eventSaved: 'Save event', guestSaved: 'Save guest',
      resultCount: n => `${n} ${n === 1 ? 'guest shown' : 'guests shown'}`,
      emptySearch: 'No guests found', noEvents: 'Add an event first.',
      resetDone: 'Sample data restored.', lastEvent: 'You need to keep at least one event.',
    },
  }[language];

  const sampleState = () => ({
    version: 1,
    selectedEventId: 'event-summer',
    events: [
      {
        id: 'event-summer',
        title: isDutch ? 'Zomerfeest in de tuin' : 'Summer garden party',
        date: '2027-08-22',
        time: '18:30',
        location: isDutch ? 'Stadstuin' : 'City garden',
        guests: [
          { id: 'guest-sophie', name: 'Sophie Janssen', email: 'sophie@example.com', group: 'Friends', rsvp: 'accepted' },
          { id: 'guest-milan', name: 'Milan Bakker', email: 'milan@example.com', group: 'Friends', rsvp: 'pending' },
          { id: 'guest-eva', name: 'Eva de Groot', email: 'eva@example.com', group: 'Family', rsvp: 'accepted' },
          { id: 'guest-noah', name: 'Noah Vermeer', email: 'noah@example.com', group: 'Family', rsvp: 'declined' },
          { id: 'guest-lotte', name: 'Lotte Visser', email: 'lotte@example.com', group: 'Work', rsvp: 'accepted' },
          { id: 'guest-daan', name: 'Daan Smit', email: 'daan@example.com', group: 'Other', rsvp: 'pending' },
        ],
      },
      {
        id: 'event-games',
        title: isDutch ? 'Spelletjesavond' : 'Board game night',
        date: '2027-09-11',
        time: '19:00',
        location: isDutch ? 'Huiskamer' : 'Living room',
        guests: [
          { id: 'guest-amelia', name: 'Amelia de Wit', email: 'amelia@example.com', group: 'Friends', rsvp: 'accepted' },
          { id: 'guest-jules', name: 'Jules Peters', email: 'jules@example.com', group: 'Friends', rsvp: 'pending' },
          { id: 'guest-sam', name: 'Sam van Leeuwen', email: 'sam@example.com', group: 'Work', rsvp: 'accepted' },
        ],
      },
    ],
  });

  const elements = {
    app: document.getElementById('party-app'),
    picker: document.getElementById('party-event-picker'),
    eventCard: document.getElementById('party-event-card'),
    eventName: document.getElementById('party-event-name'),
    eventDate: document.getElementById('party-event-date'),
    eventTime: document.getElementById('party-event-time'),
    eventLocation: document.getElementById('party-event-location'),
    deleteEvent: document.getElementById('party-delete-event'),
    guestList: document.getElementById('party-guest-list'),
    guestSearch: document.getElementById('party-guest-search'),
    empty: document.getElementById('party-empty'),
    clearFilters: document.getElementById('party-clear-filters'),
    results: document.getElementById('party-results-count'),
    announcement: document.getElementById('party-announcement'),
    storageNote: document.getElementById('party-storage-note'),
    eventDialog: document.getElementById('party-event-dialog'),
    guestDialog: document.getElementById('party-guest-dialog'),
    eventForm: document.getElementById('party-event-form'),
    guestForm: document.getElementById('party-guest-form'),
  };

  if (!elements.app || !elements.picker) return;

  let storageAvailable = true;
  let state = loadState();
  let activeFilter = 'all';
  let editingEventId = null;
  let editingGuestId = null;

  function loadState() {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (!saved) return sampleState();
      const parsed = JSON.parse(saved);
      if (parsed?.version !== 1 || !Array.isArray(parsed.events)) return sampleState();
      const validEvents = parsed.events.filter(event =>
        event && typeof event.id === 'string' && typeof event.title === 'string' &&
        typeof event.date === 'string' && typeof event.time === 'string' &&
        typeof event.location === 'string' && Array.isArray(event.guests)
      ).map(event => ({
        ...event,
        guests: event.guests.filter(guest =>
          guest && typeof guest.id === 'string' && typeof guest.name === 'string' &&
          ['accepted', 'pending', 'declined'].includes(guest.rsvp)
        ),
      }));
      if (!validEvents.length) return sampleState();
      return {
        version: 1,
        selectedEventId: validEvents.some(event => event.id === parsed.selectedEventId)
          ? parsed.selectedEventId
          : validEvents[0].id,
        events: validEvents,
      };
    } catch {
      storageAvailable = false;
      return sampleState();
    }
  }

  function persist() {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
      storageAvailable = true;
    } catch {
      storageAvailable = false;
    }
    elements.storageNote.textContent = storageAvailable ? text.storageAvailable : text.noStorageSave;
  }

  function currentEvent() {
    return state.events.find(event => event.id === state.selectedEventId) || state.events[0] || null;
  }

  function makeId(prefix) {
    const random = globalThis.crypto?.randomUUID?.() || `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 9)}`;
    return `${prefix}-${random}`;
  }

  function escapeHtml(value) {
    return String(value ?? '').replace(/[&<>"']/g, character => ({
      '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;',
    })[character]);
  }

  function announce(message) {
    elements.announcement.textContent = '';
    window.setTimeout(() => { elements.announcement.textContent = message; }, 20);
  }

  function render() {
    const event = currentEvent();
    elements.picker.innerHTML = state.events.map(item =>
      `<option value="${escapeHtml(item.id)}">${escapeHtml(text.eventOption(item.title, text.date(item.date)))}</option>`
    ).join('');
    elements.picker.value = event?.id || '';
    elements.eventCard.hidden = !event;
    document.getElementById('party-guests-heading').textContent = isDutch ? 'Uitnodigingen en reacties' : 'Invitations and responses';

    if (!event) return;

    elements.eventName.textContent = event.title;
    elements.eventDate.textContent = text.date(event.date);
    elements.eventTime.textContent = event.time;
    elements.eventLocation.textContent = event.location;
    elements.deleteEvent.disabled = state.events.length <= 1;
    elements.deleteEvent.title = state.events.length <= 1 ? text.lastEvent : '';

    const counts = {
      all: event.guests.length,
      accepted: event.guests.filter(guest => guest.rsvp === 'accepted').length,
      pending: event.guests.filter(guest => guest.rsvp === 'pending').length,
      declined: event.guests.filter(guest => guest.rsvp === 'declined').length,
    };
    document.getElementById('party-stat-total').textContent = String(counts.all).padStart(2, '0');
    document.getElementById('party-stat-accepted').textContent = String(counts.accepted).padStart(2, '0');
    document.getElementById('party-stat-pending').textContent = String(counts.pending).padStart(2, '0');
    document.getElementById('party-stat-declined').textContent = String(counts.declined).padStart(2, '0');
    document.getElementById('party-count-all').textContent = counts.all;
    document.getElementById('party-count-accepted').textContent = counts.accepted;
    document.getElementById('party-count-pending').textContent = counts.pending;
    document.getElementById('party-count-declined').textContent = counts.declined;

    document.querySelectorAll('[data-rsvp-filter]').forEach(button => {
      const active = button.dataset.rsvpFilter === activeFilter;
      button.classList.toggle('is-active', active);
      button.setAttribute('aria-pressed', String(active));
    });

    const query = elements.guestSearch.value.trim().toLocaleLowerCase(language);
    const filtered = event.guests.filter(guest => {
      const matchesStatus = activeFilter === 'all' || guest.rsvp === activeFilter;
      const matchesQuery = !query || `${guest.name} ${guest.email}`.toLocaleLowerCase(language).includes(query);
      return matchesStatus && matchesQuery;
    });

    elements.guestList.innerHTML = filtered.map(guest => {
      const initial = guest.name.trim().charAt(0).toLocaleUpperCase(language) || '?';
      const groupLabel = text.group[guest.group] || text.group.Other;
      return `
        <article class="party-guest-row" role="listitem" data-guest-id="${escapeHtml(guest.id)}">
          <div class="party-guest-person">
            <span class="party-avatar" aria-hidden="true">${escapeHtml(initial)}</span>
            <div class="party-guest-copy">
              <h4>${escapeHtml(guest.name)}</h4>
              <p>${escapeHtml(guest.email || (isDutch ? 'Geen e-mailadres' : 'No email address'))}</p>
            </div>
          </div>
          <span class="party-group">${escapeHtml(groupLabel)}</span>
          <div class="party-rsvp-wrap">
            <label class="visually-hidden" for="party-rsvp-${escapeHtml(guest.id)}">${isDutch ? 'RSVP-status voor' : 'RSVP status for'} ${escapeHtml(guest.name)}</label>
            <select class="party-rsvp-select party-rsvp-${escapeHtml(guest.rsvp)}" id="party-rsvp-${escapeHtml(guest.id)}" data-guest-status="${escapeHtml(guest.id)}">
              <option value="pending" ${guest.rsvp === 'pending' ? 'selected' : ''}>${escapeHtml(text.status.pending)}</option>
              <option value="accepted" ${guest.rsvp === 'accepted' ? 'selected' : ''}>${escapeHtml(text.status.accepted)}</option>
              <option value="declined" ${guest.rsvp === 'declined' ? 'selected' : ''}>${escapeHtml(text.status.declined)}</option>
            </select>
            <span class="party-rsvp-dot" aria-hidden="true"></span>
          </div>
          <div class="party-guest-actions no-print">
            <button type="button" class="button ghost" data-party-action="edit-guest" data-guest-id="${escapeHtml(guest.id)}" aria-label="${text.edit} — ${escapeHtml(guest.name)}">${text.edit}</button>
            <button type="button" class="button ghost party-delete-button" data-party-action="delete-guest" data-guest-id="${escapeHtml(guest.id)}" aria-label="${text.delete} — ${escapeHtml(guest.name)}">${text.delete}</button>
          </div>
        </article>`;
    }).join('');

    elements.empty.hidden = filtered.length > 0;
    elements.guestList.hidden = filtered.length === 0;
    const isFiltered = Boolean(query) || activeFilter !== 'all';
    elements.clearFilters.hidden = !isFiltered;
    elements.empty.querySelector('h4').textContent = isFiltered ? text.emptySearch : (isDutch ? 'Nog geen gasten' : 'No guests yet');
    elements.empty.querySelector('p').textContent = isFiltered ? text.noMatches : text.noGuests;
    elements.results.textContent = text.resultCount(filtered.length);
  }

  function showEventDialog(event = null) {
    editingEventId = event?.id || null;
    elements.eventForm.reset();
    document.getElementById('party-event-dialog-title').textContent = event ? text.editEventTitle : text.addEventTitle;
    document.getElementById('party-event-save').textContent = text.eventSaved;
    document.getElementById('party-event-title').value = event?.title || '';
    document.getElementById('party-event-date-input').value = event?.date || '';
    document.getElementById('party-event-time-input').value = event?.time || '18:00';
    document.getElementById('party-event-location-input').value = event?.location || '';
    elements.eventDialog.showModal();
    document.getElementById('party-event-title').focus();
  }

  function showGuestDialog(guest = null) {
    if (!currentEvent()) return;
    editingGuestId = guest?.id || null;
    elements.guestForm.reset();
    document.getElementById('party-guest-dialog-title').textContent = guest ? text.editGuestTitle : text.addGuestTitle;
    document.getElementById('party-guest-save').textContent = text.guestSaved;
    document.getElementById('party-guest-name').value = guest?.name || '';
    document.getElementById('party-guest-email').value = guest?.email || '';
    document.getElementById('party-guest-group').value = guest?.group || 'Friends';
    document.getElementById('party-guest-rsvp').value = guest?.rsvp || 'pending';
    elements.guestDialog.showModal();
    document.getElementById('party-guest-name').focus();
  }

  function findGuest(id) {
    return currentEvent()?.guests.find(guest => guest.id === id) || null;
  }

  document.getElementById('party-add-event').addEventListener('click', () => showEventDialog());
  document.getElementById('party-edit-event').addEventListener('click', () => showEventDialog(currentEvent()));
  document.getElementById('party-add-guest').addEventListener('click', () => showGuestDialog());
  document.getElementById('party-guest-search').addEventListener('input', render);
  document.getElementById('party-clear-filters').addEventListener('click', () => {
    elements.guestSearch.value = '';
    activeFilter = 'all';
    render();
  });

  elements.picker.addEventListener('change', () => {
    state.selectedEventId = elements.picker.value;
    activeFilter = 'all';
    elements.guestSearch.value = '';
    persist();
    render();
    announce(currentEvent()?.title || '');
  });

  document.querySelectorAll('[data-rsvp-filter]').forEach(button => {
    button.addEventListener('click', () => {
      activeFilter = button.dataset.rsvpFilter;
      render();
    });
  });

  elements.guestList.addEventListener('change', event => {
    const select = event.target.closest('[data-guest-status]');
    if (!select) return;
    const guest = findGuest(select.dataset.guestStatus);
    if (!guest) return;
    guest.rsvp = select.value;
    persist();
    render();
    announce(text.statusChanged(guest.name));
  });

  elements.guestList.addEventListener('click', event => {
    const button = event.target.closest('[data-party-action]');
    if (!button) return;
    const guest = findGuest(button.dataset.guestId);
    if (!guest) return;
    if (button.dataset.partyAction === 'edit-guest') {
      showGuestDialog(guest);
    } else if (button.dataset.partyAction === 'delete-guest' && window.confirm(text.guestDeleteConfirm(guest.name))) {
      const eventItem = currentEvent();
      eventItem.guests = eventItem.guests.filter(item => item.id !== guest.id);
      persist();
      render();
      announce(text.deletedGuest);
    }
  });

  elements.eventForm.addEventListener('submit', event => {
    event.preventDefault();
    const formData = new FormData(elements.eventForm);
    const details = {
      title: String(formData.get('title')).trim(),
      date: String(formData.get('date')),
      time: String(formData.get('time')),
      location: String(formData.get('location')).trim(),
    };
    if (!details.title || !details.date || !details.time || !details.location) return;

    if (editingEventId) {
      const target = state.events.find(item => item.id === editingEventId);
      if (!target) return;
      Object.assign(target, details);
    } else {
      const created = { id: makeId('event'), ...details, guests: [] };
      state.events.push(created);
      state.selectedEventId = created.id;
      activeFilter = 'all';
      elements.guestSearch.value = '';
    }
    persist();
    render();
    elements.eventDialog.close();
    announce(editingEventId ? text.updatedEvent : text.createdEvent);
    editingEventId = null;
  });

  elements.guestForm.addEventListener('submit', event => {
    event.preventDefault();
    const formData = new FormData(elements.guestForm);
    const details = {
      name: String(formData.get('name')).trim(),
      email: String(formData.get('email')).trim(),
      group: String(formData.get('group')),
      rsvp: String(formData.get('rsvp')),
    };
    if (!details.name || !['Friends', 'Family', 'Work', 'Other'].includes(details.group) || !['accepted', 'pending', 'declined'].includes(details.rsvp)) return;

    const eventItem = currentEvent();
    if (!eventItem) return;
    if (editingGuestId) {
      const target = eventItem.guests.find(item => item.id === editingGuestId);
      if (!target) return;
      Object.assign(target, details);
    } else {
      eventItem.guests.push({ id: makeId('guest'), ...details });
    }
    persist();
    render();
    elements.guestDialog.close();
    announce(editingGuestId ? text.updatedGuest : text.createdGuest);
    editingGuestId = null;
  });

  document.getElementById('party-delete-event').addEventListener('click', () => {
    const event = currentEvent();
    if (!event || state.events.length <= 1) {
      if (event) announce(text.lastEvent);
      return;
    }
    if (!window.confirm(text.eventDeleteConfirm(event.title))) return;
    state.events = state.events.filter(item => item.id !== event.id);
    state.selectedEventId = state.events[0].id;
    activeFilter = 'all';
    elements.guestSearch.value = '';
    persist();
    render();
    announce(text.deletedEvent);
  });

  document.getElementById('party-reset').addEventListener('click', () => {
    if (!window.confirm(text.resetConfirm)) return;
    state = sampleState();
    activeFilter = 'all';
    elements.guestSearch.value = '';
    persist();
    render();
    announce(text.resetDone);
  });

  document.querySelectorAll('[data-close-dialog]').forEach(button => {
    button.addEventListener('click', () => button.closest('dialog').close());
  });

  for (const dialog of [elements.eventDialog, elements.guestDialog]) {
    dialog.addEventListener('click', event => {
      if (event.target === dialog) dialog.close();
    });
  }

  elements.storageNote.textContent = storageAvailable ? text.storageAvailable : text.storageUnavailable;
  render();
})();
