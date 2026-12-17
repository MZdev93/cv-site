/* ==========================================================================
   quiz.js — interactive, bilingual software-development quiz demo
   No dependencies, network requests or persistent user data.
   ========================================================================== */

'use strict';

(() => {
  const app = document.getElementById('quiz-app');
  if (!app) return;

  const language = document.documentElement.lang.toLowerCase().startsWith('en')
    ? 'en'
    : 'nl';

  const copy = {
    nl: {
      question: (current, total) => `Vraag ${current} van ${total}`,
      score: 'Score',
      correct: 'Dat is goed.',
      incorrect: 'Niet helemaal.',
      correctAnswer: 'Het juiste antwoord is:',
      next: 'Volgende vraag',
      finish: 'Bekijk je resultaat',
      choose: 'Kies het beste antwoord.',
      answered: 'Antwoord gekozen. Bekijk de uitleg en ga verder.',
      completedTitle: 'Goed gedaan!',
      strongTitle: 'Uitstekende score!',
      practiceTitle: 'Goed geprobeerd!',
      perfect: 'Alles goed — je hebt alle vragen juist beantwoord.',
      strong: 'Een sterke score. Je hebt de meeste onderwerpen goed onder de knie.',
      practice: 'Een mooie basis om op verder te bouwen. Bekijk de onderwerpen hieronder en probeer het nog eens.',
      missedHeading: 'Onderwerpen om nog eens te bekijken',
      noMisses: 'Je hebt geen vragen gemist. Alles juist!',
      percentage: value => `${value}% goed`,
      progress: (current, total) => `Vraag ${current} van ${total}`,
      notStarted: 'Nog niet gestart',
      answeredReview: (topic, answer) => `${topic} — juist antwoord: ${answer}`,
    },
    en: {
      question: (current, total) => `Question ${current} of ${total}`,
      score: 'Score',
      correct: 'That is correct.',
      incorrect: 'Not quite.',
      correctAnswer: 'The correct answer is:',
      next: 'Next question',
      finish: 'View your result',
      choose: 'Choose the best answer.',
      answered: 'Answer selected. Read the explanation, then continue.',
      completedTitle: 'Well done!',
      strongTitle: 'Excellent score!',
      practiceTitle: 'Good effort!',
      perfect: 'A perfect round — you answered every question correctly.',
      strong: 'A strong result. You have a good grasp of most of these topics.',
      practice: 'A good foundation to build on. Review the topics below and give it another try.',
      missedHeading: 'Topics worth another look',
      noMisses: 'You did not miss any questions. All correct!',
      percentage: value => `${value}% correct`,
      progress: (current, total) => `Question ${current} of ${total}`,
      notStarted: 'Not started',
      answeredReview: (topic, answer) => `${topic} — correct answer: ${answer}`,
    },
  }[language];

  const questionSets = {
    nl: [
      {
        topic: 'SQL',
        question: 'Wat doet een INNER JOIN?',
        explanation: 'Een INNER JOIN combineert rijen wanneer de joinvoorwaarde in beide tabellen een overeenkomst vindt.',
        options: [
          { text: 'Alle rijen uit de eerste tabel tonen, ook zonder overeenkomst.', correct: false },
          { text: 'Alleen rijen met een overeenkomst in beide tabellen combineren.', correct: true },
          { text: 'Alle rijen uit beide tabellen samenvoegen zonder te vergelijken.', correct: false },
          { text: 'Dubbele rijen uit één tabel automatisch verwijderen.', correct: false },
        ],
      },
      {
        topic: 'C#',
        question: 'Wat beschrijft een object in objectgeoriënteerde C# het best?',
        explanation: 'Een class beschrijft de structuur en het gedrag; een object is een concrete instantie daarvan.',
        options: [
          { text: 'Een concrete instantie van een class.', correct: true },
          { text: 'Een bestand waarin alle classes van een project staan.', correct: false },
          { text: 'Een methode die alleen statische gegevens bevat.', correct: false },
          { text: 'Een namespace die automatisch een database aanmaakt.', correct: false },
        ],
      },
      {
        topic: 'HTML',
        question: 'Waarvoor gebruik je het semantische HTML-element <nav>?',
        explanation: 'Het nav-element markeert een sectie met belangrijke navigatielinks, zoals de hoofdnavigatie van een site.',
        options: [
          { text: 'Om de hoofdinhoud van een pagina te groeperen.', correct: false },
          { text: 'Om een sectie met navigatielinks aan te duiden.', correct: true },
          { text: 'Om een afbeelding met een bijschrift te combineren.', correct: false },
          { text: 'Om een formulier automatisch te verzenden.', correct: false },
        ],
      },
      {
        topic: 'CSS',
        question: 'Welke vier onderdelen vormen samen het CSS box model?',
        explanation: 'Van binnen naar buiten bestaat het box model uit content, padding, border en margin.',
        options: [
          { text: 'Content, padding, border en margin.', correct: true },
          { text: 'Width, height, position en display.', correct: false },
          { text: 'Element, selector, specificity en cascade.', correct: false },
          { text: 'Font, line-height, color en background.', correct: false },
        ],
      },
      {
        topic: 'JavaScript',
        question: 'Wat geldt voor const settings = { theme: "dark" }?',
        explanation: 'Const voorkomt dat de variabele opnieuw wordt toegewezen. Het object zelf blijft wel aanpasbaar, dus settings.theme kan veranderen.',
        options: [
          { text: 'De variabele kan niet opnieuw worden toegewezen, maar het object kan wel worden aangepast.', correct: true },
          { text: 'Geen enkele eigenschap van het object kan ooit veranderen.', correct: false },
          { text: 'De variabele kan later opnieuw worden gedeclareerd in hetzelfde bereik.', correct: false },
          { text: 'Het object wordt automatisch omgezet naar JSON-tekst.', correct: false },
        ],
      },
      {
        topic: 'Git',
        question: 'Wat is het doel van git merge?',
        explanation: 'Merge integreert de wijzigingen uit een andere branch in de huidige branch, eventueel met een mergecommit.',
        options: [
          { text: 'De huidige branch permanent verwijderen.', correct: false },
          { text: 'Alle lokale wijzigingen ongedaan maken.', correct: false },
          { text: 'Wijzigingen uit een andere branch integreren in de huidige branch.', correct: true },
          { text: 'Een nieuwe repository op GitHub publiceren.', correct: false },
        ],
      },
      {
        topic: 'Testen',
        question: 'Wat controleert een unit test in de basis?',
        explanation: 'Een unit test controleert een kleine, afgebakende eenheid code, bij voorkeur onafhankelijk van andere onderdelen.',
        options: [
          { text: 'Of de volledige applicatie op de productieserver beschikbaar is.', correct: false },
          { text: 'Of een kleine eenheid code het verwachte gedrag vertoont.', correct: true },
          { text: 'Of gebruikers de vormgeving aantrekkelijk vinden.', correct: false },
          { text: 'Of alle onderdelen samen snel genoeg functioneren.', correct: false },
        ],
      },
      {
        topic: 'Databases',
        question: 'Waarvoor dient een primary key in een relationele tabel?',
        explanation: 'Een primary key identificeert elke rij uniek. De waarde (of combinatie van waarden) mag niet ontbreken en moet uniek zijn.',
        options: [
          { text: 'Om elke rij in de tabel uniek te identificeren.', correct: true },
          { text: 'Om alle tekstvelden automatisch te versleutelen.', correct: false },
          { text: 'Om tabellen alfabetisch te sorteren bij iedere query.', correct: false },
          { text: 'Om dubbele waarden in iedere kolom te verplichten.', correct: false },
        ],
      },
    ],
    en: [
      {
        topic: 'SQL',
        question: 'What does an INNER JOIN do?',
        explanation: 'An INNER JOIN combines rows when the join condition finds a match in both tables.',
        options: [
          { text: 'Returns every row from the first table, even without a match.', correct: false },
          { text: 'Combines only rows with a match in both tables.', correct: true },
          { text: 'Combines every row from both tables without comparing them.', correct: false },
          { text: 'Automatically removes duplicate rows from one table.', correct: false },
        ],
      },
      {
        topic: 'C#',
        question: 'In object-oriented C#, what best describes an object?',
        explanation: 'A class describes structure and behaviour; an object is a concrete instance of that class.',
        options: [
          { text: 'A concrete instance of a class.', correct: true },
          { text: 'A file containing every class in a project.', correct: false },
          { text: 'A method that contains only static data.', correct: false },
          { text: 'A namespace that automatically creates a database.', correct: false },
        ],
      },
      {
        topic: 'HTML',
        question: 'What is the semantic HTML element <nav> used for?',
        explanation: 'The nav element identifies a section containing important navigation links, such as a site’s primary navigation.',
        options: [
          { text: 'Grouping the main content of a page.', correct: false },
          { text: 'Identifying a section containing navigation links.', correct: true },
          { text: 'Combining an image with its caption.', correct: false },
          { text: 'Submitting a form automatically.', correct: false },
        ],
      },
      {
        topic: 'CSS',
        question: 'Which four parts make up the CSS box model?',
        explanation: 'From the inside out, the box model consists of content, padding, border and margin.',
        options: [
          { text: 'Content, padding, border and margin.', correct: true },
          { text: 'Width, height, position and display.', correct: false },
          { text: 'Element, selector, specificity and cascade.', correct: false },
          { text: 'Font, line-height, colour and background.', correct: false },
        ],
      },
      {
        topic: 'JavaScript',
        question: 'What is true of const settings = { theme: "dark" }?',
        explanation: 'Const prevents reassignment of the variable. The object itself remains mutable, so settings.theme can still change.',
        options: [
          { text: 'The variable cannot be reassigned, but the object can be changed.', correct: true },
          { text: 'None of the object’s properties can ever change.', correct: false },
          { text: 'The variable can be redeclared later in the same scope.', correct: false },
          { text: 'The object is automatically converted to JSON text.', correct: false },
        ],
      },
      {
        topic: 'Git',
        question: 'What is the purpose of git merge?',
        explanation: 'Merge integrates changes from another branch into the current branch, sometimes creating a merge commit.',
        options: [
          { text: 'Permanently deleting the current branch.', correct: false },
          { text: 'Undoing all local changes.', correct: false },
          { text: 'Integrating changes from another branch into the current branch.', correct: true },
          { text: 'Publishing a new repository on GitHub.', correct: false },
        ],
      },
      {
        topic: 'Testing',
        question: 'What does a unit test primarily check?',
        explanation: 'A unit test checks a small, isolated unit of code to verify that it behaves as expected.',
        options: [
          { text: 'Whether the entire application is available on its production server.', correct: false },
          { text: 'Whether a small unit of code behaves as expected.', correct: true },
          { text: 'Whether users find the visual design attractive.', correct: false },
          { text: 'Whether all components perform quickly when combined.', correct: false },
        ],
      },
      {
        topic: 'Databases',
        question: 'What is a primary key used for in a relational table?',
        explanation: 'A primary key uniquely identifies each row. Its value (or combination of values) must be present and unique.',
        options: [
          { text: 'Uniquely identifying each row in the table.', correct: true },
          { text: 'Automatically encrypting every text field.', correct: false },
          { text: 'Sorting tables alphabetically for every query.', correct: false },
          { text: 'Requiring duplicate values in every column.', correct: false },
        ],
      },
    ],
  };

  const elements = {
    intro: document.getElementById('quiz-intro'),
    start: document.getElementById('quiz-start'),
    game: document.getElementById('quiz-game'),
    counter: document.getElementById('quiz-counter'),
    score: document.getElementById('quiz-score'),
    progress: document.getElementById('quiz-progress-track'),
    progressFill: document.getElementById('quiz-progress-fill'),
    topic: document.getElementById('quiz-topic'),
    question: document.getElementById('quiz-question'),
    options: document.getElementById('quiz-options'),
    feedback: document.getElementById('quiz-feedback'),
    feedbackTitle: document.getElementById('quiz-feedback-title'),
    feedbackCopy: document.getElementById('quiz-feedback-copy'),
    navigationHint: document.getElementById('quiz-navigation-hint'),
    next: document.getElementById('quiz-next'),
    result: document.getElementById('quiz-result'),
    resultTitle: document.getElementById('quiz-result-title'),
    resultCopy: document.getElementById('quiz-result-copy'),
    finalScore: document.getElementById('quiz-final-score'),
    finalPercent: document.getElementById('quiz-final-percent'),
    reviewWrap: document.getElementById('quiz-review-wrap'),
    review: document.getElementById('quiz-review'),
    restart: document.getElementById('quiz-restart'),
  };

  const totalQuestions = questionSets[language].length;
  let questions = [];
  let currentIndex = 0;
  let score = 0;
  let selectedAnswer = null;
  const missedQuestions = [];

  function shuffle(items) {
    const result = [...items];

    for (let index = result.length - 1; index > 0; index -= 1) {
      const randomIndex = Math.floor(Math.random() * (index + 1));
      [result[index], result[randomIndex]] = [result[randomIndex], result[index]];
    }

    return result;
  }

  function startQuiz() {
    questions = shuffle(questionSets[language].map(question => ({
      ...question,
      options: shuffle(question.options),
    })));
    currentIndex = 0;
    score = 0;
    selectedAnswer = null;
    missedQuestions.length = 0;

    elements.intro.hidden = true;
    elements.result.hidden = true;
    elements.game.hidden = false;
    elements.score.textContent = String(score);

    renderQuestion(true);
  }

  function renderQuestion(moveFocus = false) {
    const question = questions[currentIndex];
    selectedAnswer = null;

    elements.counter.textContent = copy.question(currentIndex + 1, totalQuestions);
    elements.topic.textContent = question.topic;
    elements.question.textContent = question.question;
    elements.options.replaceChildren();
    elements.feedback.hidden = true;
    elements.feedback.removeAttribute('data-result');
    elements.feedbackTitle.textContent = '';
    elements.feedbackCopy.textContent = '';
    elements.navigationHint.textContent = copy.choose;
    elements.next.disabled = true;
    elements.next.innerHTML = currentIndex === totalQuestions - 1
      ? `${copy.finish} <span aria-hidden="true">→</span>`
      : `${copy.next} <span aria-hidden="true">→</span>`;

    const progress = currentIndex + 1;
    elements.progress.setAttribute('aria-valuenow', String(progress));
    elements.progress.setAttribute('aria-valuetext', copy.progress(progress, totalQuestions));
    elements.progressFill.style.width = `${(progress / totalQuestions) * 100}%`;

    question.options.forEach((option, index) => {
      const button = document.createElement('button');
      const number = document.createElement('span');
      const label = document.createElement('span');

      button.type = 'button';
      button.className = 'quiz-option';
      number.className = 'quiz-option-number';
      number.setAttribute('aria-hidden', 'true');
      number.textContent = String.fromCharCode(65 + index);
      label.className = 'quiz-option-label';
      label.textContent = option.text;
      button.append(number, label);
      button.addEventListener('click', () => selectAnswer(option, button));
      elements.options.append(button);
    });

    if (moveFocus) elements.question.focus();
  }

  function selectAnswer(option, selectedButton) {
    if (selectedAnswer) return;
    selectedAnswer = option;

    const question = questions[currentIndex];
    const isCorrect = option.correct === true;

    if (isCorrect) {
      score += 1;
      elements.score.textContent = String(score);
    } else {
      missedQuestions.push(question);
    }

    [...elements.options.querySelectorAll('.quiz-option')].forEach((button, index) => {
      const answer = question.options[index];
      button.disabled = true;
      button.setAttribute('aria-pressed', String(button === selectedButton));

      if (answer.correct) {
        button.dataset.state = 'correct';
      } else if (button === selectedButton) {
        button.dataset.state = 'incorrect';
      }
    });

    elements.feedback.dataset.result = isCorrect ? 'correct' : 'incorrect';
    elements.feedbackTitle.textContent = isCorrect ? copy.correct : copy.incorrect;
    elements.feedbackCopy.textContent = isCorrect
      ? question.explanation
      : `${copy.correctAnswer} ${question.options.find(answer => answer.correct).text} ${question.explanation}`;
    elements.feedback.hidden = false;
    elements.navigationHint.textContent = copy.answered;
    elements.next.disabled = false;
    elements.feedback.focus();
  }

  function showResult() {
    const percentage = Math.round((score / totalQuestions) * 100);

    elements.game.hidden = true;
    elements.result.hidden = false;
    elements.finalScore.textContent = `${score} / ${totalQuestions}`;
    elements.finalPercent.textContent = copy.percentage(percentage);

    if (score === totalQuestions) {
      elements.resultTitle.textContent = copy.strongTitle;
      elements.resultCopy.textContent = copy.perfect;
    } else if (score >= Math.ceil(totalQuestions * 0.625)) {
      elements.resultTitle.textContent = copy.completedTitle;
      elements.resultCopy.textContent = copy.strong;
    } else {
      elements.resultTitle.textContent = copy.practiceTitle;
      elements.resultCopy.textContent = copy.practice;
    }

    elements.review.replaceChildren();
    elements.reviewWrap.hidden = missedQuestions.length === 0;

    missedQuestions.forEach(question => {
      const item = document.createElement('li');
      const topic = document.createElement('strong');
      const answer = document.createElement('span');

      topic.textContent = question.topic;
      answer.textContent = question.options.find(option => option.correct).text;
      item.append(topic, answer);
      elements.review.append(item);
    });

    elements.resultTitle.focus();
  }

  function advance() {
    if (!selectedAnswer) return;

    if (currentIndex === totalQuestions - 1) {
      showResult();
      return;
    }

    currentIndex += 1;
    renderQuestion(true);
  }

  elements.start.addEventListener('click', startQuiz);
  elements.next.addEventListener('click', advance);
  elements.restart.addEventListener('click', startQuiz);
})();
