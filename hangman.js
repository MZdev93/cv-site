(() => {
  'use strict';

  const app = document.getElementById('hangman-app');
  if (!app) return;

  const lang = document.documentElement.lang === 'nl' ? 'nl' : 'en';
  const copy = {
    nl: {
      win: 'Goed gedaan — je hebt het woord geraden!', loss: 'Helaas, je pogingen zijn op.',
      already: 'Die letter heb je al geprobeerd.', correct: 'Goed! Die letter komt voor in het woord.',
      incorrect: 'Die letter komt niet voor in het woord.', hint: 'Hint gebruikt: een letter is onthuld.',
      hintEmpty: 'Er zijn geen letters meer om te onthullen.', newRound: 'Nieuw woord geladen.',
      resetConfirm: 'Alle lokale Galgje-statistieken wissen?', reset: 'Statistieken gewist.',
      noWords: 'Geen woorden beschikbaar voor deze selectie.', guessWord: 'Het woord was', points: 'punten',
      gameOver: 'Ronde afgelopen', won: 'Gewonnen', lost: 'Niet geraden', start: 'Kies een letter om te beginnen.',
      category: { daily: 'Dagelijks', nature: 'Natuur', technology: 'Technologie' },
      difficulty: { easy: 'Makkelijk', medium: 'Gemiddeld', hard: 'Moeilijk' },
      wins: 'gewonnen', of: 'van',
    },
    en: {
      win: 'Well done — you guessed the word!', loss: 'Out of attempts. Better luck next time.',
      already: 'You have already tried that letter.', correct: 'Good guess! That letter is in the word.',
      incorrect: 'That letter is not in the word.', hint: 'Hint used: one letter has been revealed.',
      hintEmpty: 'There are no letters left to reveal.', newRound: 'A new word is ready.',
      resetConfirm: 'Clear all local Hangman statistics?', reset: 'Statistics cleared.',
      noWords: 'No words are available for this selection.', guessWord: 'The word was', points: 'points',
      gameOver: 'Round complete', won: 'Won', lost: 'Not guessed', start: 'Choose a letter to begin.',
      category: { daily: 'Everyday', nature: 'Nature', technology: 'Technology' },
      difficulty: { easy: 'Easy', medium: 'Medium', hard: 'Hard' },
      wins: 'won', of: 'of',
    },
  }[lang];

  const dictionaries = {
    en: [
      { word: 'book', category: 'daily', difficulty: 'easy', clue: 'A collection of pages you can read.' },
      { word: 'lamp', category: 'daily', difficulty: 'easy', clue: 'It provides light in a room.' },
      { word: 'chair', category: 'daily', difficulty: 'easy', clue: 'You can sit on it.' },
      { word: 'tree', category: 'nature', difficulty: 'easy', clue: 'It has a trunk, branches and leaves.' },
      { word: 'cloud', category: 'nature', difficulty: 'easy', clue: 'A white or grey shape floating in the sky.' },
      { word: 'river', category: 'nature', difficulty: 'easy', clue: 'A natural stream of flowing water.' },
      { word: 'code', category: 'technology', difficulty: 'easy', clue: 'Instructions written for a computer.' },
      { word: 'mouse', category: 'technology', difficulty: 'easy', clue: 'A common computer pointing device.' },
      { word: 'pixel', category: 'technology', difficulty: 'easy', clue: 'A tiny unit in a digital image.' },
      { word: 'garden', category: 'daily', difficulty: 'medium', clue: 'A place where people grow flowers or vegetables.' },
      { word: 'window', category: 'daily', difficulty: 'medium', clue: 'An opening in a wall, usually with glass.' },
      { word: 'camera', category: 'daily', difficulty: 'medium', clue: 'A device used to take photographs.' },
      { word: 'rainbow', category: 'nature', difficulty: 'medium', clue: 'A colourful arc sometimes seen after rain.' },
      { word: 'meadow', category: 'nature', difficulty: 'medium', clue: 'An open field of grass and wild flowers.' },
      { word: 'seashell', category: 'nature', difficulty: 'medium', clue: 'A hard outer covering found on a beach.' },
      { word: 'screen', category: 'technology', difficulty: 'medium', clue: 'The display on a computer or phone.' },
      { word: 'network', category: 'technology', difficulty: 'medium', clue: 'Connected devices that can exchange data.' },
      { word: 'browser', category: 'technology', difficulty: 'medium', clue: 'An application used to visit websites.' },
      { word: 'notebook', category: 'daily', difficulty: 'hard', clue: 'A book of blank or lined pages for notes.' },
      { word: 'calendar', category: 'daily', difficulty: 'hard', clue: 'A chart showing days, weeks and months.' },
      { word: 'suitcase', category: 'daily', difficulty: 'hard', clue: 'A case used to carry clothes when travelling.' },
      { word: 'waterfall', category: 'nature', difficulty: 'hard', clue: 'Water that drops vertically from a height.' },
      { word: 'wildflower', category: 'nature', difficulty: 'hard', clue: 'A flower that grows naturally without being planted.' },
      { word: 'telescope', category: 'nature', difficulty: 'hard', clue: 'An instrument used to observe distant objects in space.' },
      { word: 'algorithm', category: 'technology', difficulty: 'hard', clue: 'A defined sequence of steps for solving a problem.' },
      { word: 'framework', category: 'technology', difficulty: 'hard', clue: 'A reusable structure that helps organise software.' },
      { word: 'encryption', category: 'technology', difficulty: 'hard', clue: 'The process of turning readable data into coded form.' },
    ],
    nl: [
      { word: 'boek', category: 'daily', difficulty: 'easy', clue: 'Een verzameling pagina’s die je kunt lezen.' },
      { word: 'lamp', category: 'daily', difficulty: 'easy', clue: 'Geeft licht in een kamer.' },
      { word: 'stoel', category: 'daily', difficulty: 'easy', clue: 'Hier kun je op zitten.' },
      { word: 'boom', category: 'nature', difficulty: 'easy', clue: 'Heeft een stam, takken en bladeren.' },
      { word: 'wolk', category: 'nature', difficulty: 'easy', clue: 'Drijft als een witte of grijze vorm door de lucht.' },
      { word: 'regen', category: 'nature', difficulty: 'easy', clue: 'Water dat uit de wolken valt.' },
      { word: 'code', category: 'technology', difficulty: 'easy', clue: 'Instructies die een computer kan uitvoeren.' },
      { word: 'muis', category: 'technology', difficulty: 'easy', clue: 'Een aanwijsapparaat voor de computer.' },
      { word: 'pixel', category: 'technology', difficulty: 'easy', clue: 'Een klein onderdeel van een digitaal beeld.' },
      { word: 'agenda', category: 'daily', difficulty: 'medium', clue: 'Hierin houd je afspraken en plannen bij.' },
      { word: 'keuken', category: 'daily', difficulty: 'medium', clue: 'Een ruimte waar je eten klaarmaakt.' },
      { word: 'koffer', category: 'daily', difficulty: 'medium', clue: 'Een tas waarin je kleding meeneemt op reis.' },
      { word: 'vlinder', category: 'nature', difficulty: 'medium', clue: 'Een insect met kleurrijke vleugels.' },
      { word: 'bloemen', category: 'nature', difficulty: 'medium', clue: 'Kleurrijke delen van veel planten.' },
      { word: 'waterval', category: 'nature', difficulty: 'medium', clue: 'Water dat van een hoogte naar beneden stroomt.' },
      { word: 'scherm', category: 'technology', difficulty: 'medium', clue: 'Hierop zie je het beeld van een computer.' },
      { word: 'browser', category: 'technology', difficulty: 'medium', clue: 'Een programma om websites te bezoeken.' },
      { word: 'netwerk', category: 'technology', difficulty: 'medium', clue: 'Verbonden apparaten die gegevens uitwisselen.' },
      { word: 'notitieboek', category: 'daily', difficulty: 'hard', clue: 'Een boekje met pagina’s om aantekeningen te maken.' },
      { word: 'verrekijker', category: 'daily', difficulty: 'hard', clue: 'Een hulpmiddel om verre voorwerpen dichterbij te halen.' },
      { word: 'bibliotheek', category: 'daily', difficulty: 'hard', clue: 'Een plek waar je boeken kunt lenen.' },
      { word: 'dennenappel', category: 'nature', difficulty: 'hard', clue: 'Een houtachtige kegel die aan een naaldboom groeit.' },
      { word: 'regenboog', category: 'nature', difficulty: 'hard', clue: 'Een gekleurde boog die je soms na regen ziet.' },
      { word: 'nachtvlinder', category: 'nature', difficulty: 'hard', clue: 'Een vlinderachtige nachtelijke vlieger.' },
      { word: 'algoritme', category: 'technology', difficulty: 'hard', clue: 'Een vaste reeks stappen om een probleem op te lossen.' },
      { word: 'programmeur', category: 'technology', difficulty: 'hard', clue: 'Iemand die software schrijft.' },
      { word: 'wachtwoord', category: 'technology', difficulty: 'hard', clue: 'Een geheime combinatie om toegang te krijgen.' },
    ],
  };

  const maxMistakes = 6;
  const alphabet = 'abcdefghijklmnopqrstuvwxyz';
  const categorySelect = document.getElementById('hangman-category');
  const difficultySelect = document.getElementById('hangman-difficulty');
  const wordOutput = document.getElementById('hangman-word');
  const lettersRoot = document.getElementById('hangman-letters');
  const clueOutput = document.getElementById('hangman-clue');
  const wrongOutput = document.getElementById('hangman-wrong');
  const missesOutput = document.getElementById('hangman-misses');
  const messageOutput = document.getElementById('hangman-message');
  const roundState = document.getElementById('hangman-round-state');
  const hintButton = document.getElementById('hangman-hint');
  const nextButton = document.getElementById('hangman-next');
  const statsKey = `cv-hangman-stats-v1-${lang}`;
  const parts = ['head', 'body', 'left-arm', 'right-arm', 'left-leg', 'right-leg'];
  const scoreByDifficulty = { easy: 10, medium: 20, hard: 30 };
  let current = null;
  let guessed = new Set();
  let wrong = [];
  let finished = false;
  let hintUsed = false;
  let lastWord = '';
  let stats = { played: 0, won: 0, streak: 0, bestStreak: 0, score: 0, bestScore: 0 };

  function loadStats() {
    try {
      const value = JSON.parse(localStorage.getItem(statsKey) || 'null');
      if (value && typeof value === 'object') {
        stats = { ...stats, ...value };
        for (const key of Object.keys(stats)) {
          if (!Number.isFinite(stats[key]) || stats[key] < 0) stats[key] = 0;
        }
      }
    } catch { /* Local statistics are optional. */ }
  }

  function saveStats() {
    try { localStorage.setItem(statsKey, JSON.stringify(stats)); } catch { /* Storage is optional. */ }
  }

  function updateStats() {
    document.getElementById('hangman-score').textContent = String(stats.score);
    document.getElementById('hangman-streak').textContent = String(stats.streak);
    document.getElementById('hangman-best').textContent = String(stats.bestScore);
    document.getElementById('hangman-played').textContent = String(stats.played);
    document.getElementById('hangman-won').textContent = String(stats.won);
    document.getElementById('hangman-winrate').textContent = `${stats.played ? Math.round((stats.won / stats.played) * 100) : 0}%`;
    document.getElementById('hangman-best-streak').textContent = String(stats.bestStreak);
  }

  function availableWords() {
    return dictionaries[lang].filter(word =>
      (categorySelect.value === 'all' || word.category === categorySelect.value)
      && word.difficulty === difficultySelect.value
    );
  }

  function setRoundMessage(text, kind = '') {
    messageOutput.textContent = text;
    messageOutput.className = `hangman-message${kind ? ` is-${kind}` : ''}`;
  }

  function createLetterButtons() {
    lettersRoot.replaceChildren();
    for (const letter of alphabet) {
      const button = document.createElement('button');
      button.type = 'button';
      button.className = 'hangman-letter';
      button.dataset.letter = letter;
      button.textContent = letter.toUpperCase();
      button.setAttribute('aria-label', letter.toUpperCase());
      lettersRoot.append(button);
    }
  }

  function renderWord() {
    wordOutput.replaceChildren();
    if (!current) return;
    for (const letter of current.word) {
      const cell = document.createElement('span');
      cell.className = 'hangman-word-letter';
      cell.textContent = guessed.has(letter) || finished ? letter.toUpperCase() : '';
      cell.setAttribute('aria-hidden', 'true');
      wordOutput.append(cell);
    }
    wordOutput.setAttribute('aria-label', current.word.split('').map(letter => guessed.has(letter) || finished ? letter : 'blank').join(' '));
  }

  function renderWrong() {
    wrongOutput.textContent = wrong.length ? wrong.map(letter => letter.toUpperCase()).join(' · ') : '—';
    const usedAttempts = wrong.length + (hintUsed ? 1 : 0);
    missesOutput.textContent = `${maxMistakes - usedAttempts} / ${maxMistakes}`;
    for (let index = 0; index < parts.length; index += 1) {
      const element = document.getElementById(`hangman-part-${parts[index]}`);
      element.toggleAttribute('hidden', index >= usedAttempts);
    }
  }

  function updateButtons() {
    lettersRoot.querySelectorAll('button[data-letter]').forEach(button => {
      const letter = button.dataset.letter;
      button.disabled = finished || guessed.has(letter) || wrong.includes(letter);
      button.classList.toggle('is-correct', guessed.has(letter));
      button.classList.toggle('is-wrong', wrong.includes(letter));
    });
    hintButton.disabled = finished || hintUsed;
    hintButton.setAttribute('aria-disabled', String(finished || hintUsed));
    nextButton.hidden = !finished;
  }

  function finish(won) {
    if (finished) return;
    finished = true;
    stats.played += 1;
    if (won) {
      stats.won += 1;
      stats.streak += 1;
      stats.bestStreak = Math.max(stats.bestStreak, stats.streak);
      const attemptsUsed = wrong.length + (hintUsed ? 1 : 0);
      const earned = Math.max(0, scoreByDifficulty[current.difficulty] + (maxMistakes - attemptsUsed) * 2 - (hintUsed ? 5 : 0));
      stats.score += earned;
      stats.bestScore = Math.max(stats.bestScore, stats.score);
      setRoundMessage(`${copy.win} +${earned} ${copy.points}.`, 'win');
      roundState.textContent = copy.won;
    } else {
      stats.streak = 0;
      setRoundMessage(`${copy.loss} ${copy.guessWord}: ${current.word.toUpperCase()}.`, 'loss');
      roundState.textContent = copy.lost;
    }
    saveStats();
    updateStats();
    renderWord();
    updateButtons();
  }

  function checkComplete() {
    return [...current.word].every(letter => guessed.has(letter));
  }

  function guess(letter) {
    if (finished || !/^[a-z]$/.test(letter)) return;
    if (guessed.has(letter) || wrong.includes(letter)) {
      setRoundMessage(copy.already, 'neutral');
      return;
    }
    if (current.word.includes(letter)) {
      guessed.add(letter);
      renderWord();
      setRoundMessage(copy.correct, 'win');
      if (checkComplete()) finish(true);
    } else {
      wrong.push(letter);
      renderWrong();
      setRoundMessage(copy.incorrect, 'loss');
      if (wrong.length + (hintUsed ? 1 : 0) >= maxMistakes) finish(false);
    }
    updateButtons();
  }

  function useHint() {
    if (finished || hintUsed) return;
    const hiddenLetters = [...new Set(current.word)].filter(letter => !guessed.has(letter));
    if (!hiddenLetters.length) {
      setRoundMessage(copy.hintEmpty, 'neutral');
      hintButton.disabled = true;
      return;
    }
    const letter = hiddenLetters[Math.floor(Math.random() * hiddenLetters.length)];
    hintUsed = true;
    guessed.add(letter);
    renderWord();
    renderWrong();
    setRoundMessage(copy.hint, 'neutral');
    if (checkComplete()) finish(true);
    else if (wrong.length + 1 >= maxMistakes) finish(false);
    updateButtons();
  }

  function startRound() {
    const options = availableWords();
    if (!options.length) {
      current = null;
      setRoundMessage(copy.noWords, 'loss');
      return;
    }
    const pool = options.length > 1 ? options.filter(item => item.word !== lastWord) : options;
    current = pool[Math.floor(Math.random() * pool.length)];
    lastWord = current.word;
    guessed = new Set();
    wrong = [];
    finished = false;
    hintUsed = false;
    document.getElementById('hangman-category-label').textContent = copy.category[current.category];
    document.getElementById('hangman-difficulty-label').textContent = copy.difficulty[current.difficulty];
    clueOutput.textContent = current.clue;
    renderWord();
    renderWrong();
    setRoundMessage(copy.start);
    roundState.textContent = lang === 'nl' ? 'Bezig' : 'In progress';
    updateButtons();
  }

  lettersRoot.addEventListener('click', event => {
    const button = event.target.closest('button[data-letter]');
    if (button) guess(button.dataset.letter);
  });

  document.addEventListener('keydown', event => {
    if (event.ctrlKey || event.metaKey || event.altKey) return;
    const target = event.target;
    if (target instanceof HTMLElement && ['INPUT', 'TEXTAREA', 'SELECT'].includes(target.tagName)) return;
    if (/^[a-zA-Z]$/.test(event.key)) guess(event.key.toLowerCase());
  });

  categorySelect.addEventListener('change', startRound);
  difficultySelect.addEventListener('change', startRound);
  document.getElementById('hangman-new').addEventListener('click', startRound);
  hintButton.addEventListener('click', useHint);
  nextButton.addEventListener('click', startRound);
  document.getElementById('hangman-reset-stats').addEventListener('click', () => {
    if (!window.confirm(copy.resetConfirm)) return;
    stats = { played: 0, won: 0, streak: 0, bestStreak: 0, score: 0, bestScore: 0 };
    saveStats();
    updateStats();
    setRoundMessage(copy.reset, 'neutral');
  });

  loadStats();
  updateStats();
  createLetterButtons();
  startRound();
})();
