/* ==========================================================================
   demo.js — interactive maze demonstration
   Maze generation, wall-follower + BFS, independent player movement,
   accessible controls and reduced-motion support.
   ========================================================================== */

'use strict';

(() => {
  const svg = document.getElementById('maze');
  if (!svg) return;

  const mazeFigure = svg.closest('.maze-figure');
  const solveWallBtn = document.getElementById('solve-wall');
  const solveBfsBtn = document.getElementById('solve-bfs');
  const newBtn = document.getElementById('new-btn');
  const speedEl = document.getElementById('speed');
  const statsEl = document.getElementById('maze-stats');
  const announcementEl = document.getElementById('maze-announcement');
  const activityEl = document.getElementById('maze-activity');
  const activityTitleEl = document.getElementById('maze-activity-title');
  const activityStatusEl = document.getElementById('maze-activity-status');
  const activityDescriptionEl = document.getElementById('maze-activity-description');
  const activityPrimaryLabelEl = document.getElementById('maze-activity-primary-label');
  const activityPrimaryValueEl = document.getElementById('maze-activity-primary-value');
  const activitySecondaryLabelEl = document.getElementById('maze-activity-secondary-label');
  const activitySecondaryValueEl = document.getElementById('maze-activity-secondary-value');
  const activityProgressEl = document.getElementById('maze-activity-progress');
  const progressLabelEl = document.getElementById('maze-progress-label');
  const progressValueEl = document.getElementById('maze-progress-value');
  const progressTrackEl = document.getElementById('maze-progress-track');
  const progressFillEl = document.getElementById('maze-progress-fill');
  const progressNoteEl = document.getElementById('maze-progress-note');
  const moveButtons = document.querySelectorAll('[data-maze-move]');

  const SVG_NS = 'http://www.w3.org/2000/svg';
  const COLS = 18;
  const ROWS = 12;
  const CELL = 32;
  const WIDTH = COLS * CELL;
  const HEIGHT = ROWS * CELL;

  const CELL_INTERVAL = 20;
  // The route is revealed first, then the robot follows the completed line.
  // Both phases respect the selected speed; robot travel is deliberately slower.
  const PATH_DRAW_CELL_MS = 55;
  const PATH_CELL_MS = 340;
  const MAX_FRAME_MS = 100;

  const isEN = document.documentElement.lang.toLowerCase().startsWith('en');

  const DIRECTIONS = [
    { dx: 0, dy: -1, wall: 'n' },
    { dx: 1, dy: 0, wall: 'e' },
    { dx: 0, dy: 1, wall: 's' },
    { dx: -1, dy: 0, wall: 'w' },
  ];

  const MOVES = {
    up: { dx: 0, dy: -1 },
    right: { dx: 1, dy: 0 },
    down: { dx: 0, dy: 1 },
    left: { dx: -1, dy: 0 },
  };

  /* ---------- state ------------------------------------------------------ */

  let cells = null;
  let exploreOrder = [];
  let path = [];
  let step = 0;
  let phase = 'idle'; // idle | exploring | drawing | solving | done | failed
  let activeAlgorithm = null;
  let fallbackUsed = false;
  let handle = null;
  let lastTime = 0;
  let accum = 0;
  let drawnLength = 0;
  let totalRouteLength = 0;
  let speed = 1;

  // The visitor and the automated robot have independent positions.
  // The player marker stays hidden until the visitor first uses a movement control.
  let player = { x: 0, y: 0 };
  let playerActive = false;

  // Cache frequently accessed SVG elements after each render.
  let exploredGroup = null;
  let pathElement = null;
  let playerElement = null;
  let robotElement = null;

  /* ---------- small helpers --------------------------------------------- */

  function t(nl, en) {
    return isEN ? en : nl;
  }

  function announce(message) {
    if (announcementEl) announcementEl.textContent = message;
  }

  function svgElement(name, attrs = {}) {
    const node = document.createElementNS(SVG_NS, name);
    for (const [key, value] of Object.entries(attrs)) {
      node.setAttribute(key, String(value));
    }
    return node;
  }

  function cellRect(x, y) {
    return svgElement('rect', {
      x: x * CELL + 2,
      y: y * CELL + 2,
      width: CELL - 4,
      height: CELL - 4,
      rx: 3,
      class: 'maze-cell',
    });
  }

  function setCirclePosition(element, x, y) {
    if (!element) return;
    element.setAttribute('cx', x * CELL + CELL / 2);
    element.setAttribute('cy', y * CELL + CELL / 2);
  }

  function setPlayerPosition(x, y) {
    player = { x, y };
    setCirclePosition(playerElement, x, y);
    updatePlayerClass();
  }

  function activatePlayer() {
    if (playerActive) return;
    playerActive = true;
    updatePlayerClass();
    updateActivityPanel();
  }

  function updatePlayerClass() {
    if (!playerElement) return;
    const atGoal = player.x === COLS - 1 && player.y === ROWS - 1;
    playerElement.classList.toggle('is-active', playerActive);
    playerElement.classList.toggle('won', playerActive && atGoal);
  }

  function cancelAnimation() {
    if (handle !== null) {
      cancelAnimationFrame(handle);
      handle = null;
    }
  }

  /* ---------- maze generation (DFS backtracking) ----------------------- */

  function generateMaze() {
    const maze = [];

    for (let y = 0; y < ROWS; y++) {
      const row = [];
      for (let x = 0; x < COLS; x++) {
        row.push({ n: true, s: true, e: true, w: true, visited: false });
      }
      maze.push(row);
    }

    const stack = [{ x: 0, y: 0 }];
    maze[0][0].visited = true;

    while (stack.length > 0) {
      const current = stack[stack.length - 1];
      const neighbours = [];

      if (current.y > 0 && !maze[current.y - 1][current.x].visited) {
        neighbours.push({ x: current.x, y: current.y - 1, dir: 'n', opposite: 's' });
      }
      if (current.x < COLS - 1 && !maze[current.y][current.x + 1].visited) {
        neighbours.push({ x: current.x + 1, y: current.y, dir: 'e', opposite: 'w' });
      }
      if (current.y < ROWS - 1 && !maze[current.y + 1][current.x].visited) {
        neighbours.push({ x: current.x, y: current.y + 1, dir: 's', opposite: 'n' });
      }
      if (current.x > 0 && !maze[current.y][current.x - 1].visited) {
        neighbours.push({ x: current.x - 1, y: current.y, dir: 'w', opposite: 'e' });
      }

      if (neighbours.length === 0) {
        stack.pop();
        continue;
      }

      const next = neighbours[Math.floor(Math.random() * neighbours.length)];
      maze[current.y][current.x][next.dir] = false;
      maze[next.y][next.x][next.opposite] = false;
      maze[next.y][next.x].visited = true;
      stack.push({ x: next.x, y: next.y });
    }

    // Create a real entrance and exit. This gives the wall-follower a
    // boundary entrance/exit, which is the condition its guarantee needs.
    maze[0][0].w = false;
    maze[ROWS - 1][COLS - 1].e = false;

    return maze;
  }

  /* ---------- BFS ------------------------------------------------------- */

  function solveBFS(maze) {
    const total = COLS * ROWS;
    const startId = 0;
    const goalId = total - 1;
    const previous = new Int32Array(total);
    previous.fill(-1);

    const visited = new Uint8Array(total);
    const queue = new Int32Array(total);
    let head = 0;
    let tail = 0;
    const order = [];

    queue[tail++] = startId;
    visited[startId] = 1;

    while (head < tail) {
      const currentId = queue[head++];
      const x = currentId % COLS;
      const y = Math.floor(currentId / COLS);
      order.push({ x, y });

      if (currentId === goalId) {
        const resultPath = [];
        for (let id = goalId; id !== -1; id = previous[id]) {
          resultPath.push({ x: id % COLS, y: Math.floor(id / COLS) });
        }
        resultPath.reverse();
        return { order, path: resultPath };
      }

      const cell = maze[y][x];
      for (const direction of DIRECTIONS) {
        const nx = x + direction.dx;
        const ny = y + direction.dy;

        if (nx < 0 || nx >= COLS || ny < 0 || ny >= ROWS) continue;
        if (cell[direction.wall]) continue;

        const nextId = ny * COLS + nx;
        if (visited[nextId]) continue;

        visited[nextId] = 1;
        previous[nextId] = currentId;
        queue[tail++] = nextId;
      }
    }

    return { order, path: [] };
  }

  /* ---------- wall-follower (right-hand rule) --------------------------- */

  function solveWallFollower(maze) {
    let x = 0;
    let y = 0;
    let direction = 1; // Enter through the west opening, facing east.

    const goalX = COLS - 1;
    const goalY = ROWS - 1;
    const route = [{ x, y }];
    const seenStates = new Set();
    const maxStates = COLS * ROWS * 4;

    // Try right, straight, left, then reverse.
    const turnOrder = [1, 0, 3, 2];

    for (let count = 0; count < maxStates; count++) {
      if (x === goalX && y === goalY) {
        return { path: route, reached: true };
      }

      const stateKey = `${x},${y},${direction}`;
      if (seenStates.has(stateKey)) {
        return { path: route, reached: false };
      }
      seenStates.add(stateKey);

      const cell = maze[y][x];
      let moved = false;

      for (const turn of turnOrder) {
        const nextDirection = (direction + turn) % 4;
        const vector = DIRECTIONS[nextDirection];
        const nx = x + vector.dx;
        const ny = y + vector.dy;

        if (nx < 0 || nx >= COLS || ny < 0 || ny >= ROWS) continue;
        if (cell[vector.wall]) continue;

        x = nx;
        y = ny;
        direction = nextDirection;
        route.push({ x, y });
        moved = true;
        break;
      }

      if (!moved) return { path: route, reached: false };
    }

    return { path: route, reached: false };
  }

  /* ---------- SVG rendering --------------------------------------------- */

  function renderMaze() {
    svg.replaceChildren();
    svg.setAttribute('viewBox', `0 0 ${WIDTH} ${HEIGHT}`);
    svg.setAttribute('preserveAspectRatio', 'xMidYMid meet');
    svg.setAttribute('role', 'img');
    svg.setAttribute('aria-labelledby', 'maze-svg-title maze-svg-description');

    const title = svgElement('title', { id: 'maze-svg-title' });
    title.textContent = t('Doolhof', 'Maze');

    const description = svgElement('desc', { id: 'maze-svg-description' });
    description.textContent = t(
      'Een willekeurig gegenereerd doolhof met een ingang linksboven en een uitgang rechtsonder.',
      'A randomly generated maze with an entrance in the top-left corner and an exit in the bottom-right corner.'
    );
    svg.append(title, description);

    const walls = svgElement('g', { class: 'maze-walls' });

    for (let y = 0; y < ROWS; y++) {
      for (let x = 0; x < COLS; x++) {
        const cell = cells[y][x];
        const px = x * CELL;
        const py = y * CELL;

        if (cell.n) walls.appendChild(svgElement('line', { x1: px, y1: py, x2: px + CELL, y2: py }));
        if (cell.w) walls.appendChild(svgElement('line', { x1: px, y1: py, x2: px, y2: py + CELL }));
        if (y === ROWS - 1 && cell.s) {
          walls.appendChild(svgElement('line', { x1: px, y1: py + CELL, x2: px + CELL, y2: py + CELL }));
        }
        if (x === COLS - 1 && cell.e) {
          walls.appendChild(svgElement('line', { x1: px + CELL, y1: py, x2: px + CELL, y2: py + CELL }));
        }
      }
    }

    svg.appendChild(walls);

    exploredGroup = svgElement('g', { class: 'maze-explored', id: 'maze-explored' });
    svg.appendChild(exploredGroup);

    svg.appendChild(svgElement('circle', {
      cx: CELL / 2,
      cy: CELL / 2,
      r: CELL * 0.35,
      class: 'maze-start',
    }));

    svg.appendChild(svgElement('circle', {
      cx: WIDTH - CELL / 2,
      cy: HEIGHT - CELL / 2,
      r: CELL * 0.35,
      class: 'maze-goal',
    }));

    // This is an open route, not a filled shape. Set fill='none' directly
    // on the SVG element so the browser cannot draw an extra closing edge
    // from the goal back to the start.
    pathElement = svgElement('path', {
      class: 'maze-path',
      id: 'maze-path',
      fill: 'none',
    });
    pathElement.style.fill = 'none';
    pathElement.style.opacity = '0';
    // JavaScript controls route drawing frame-by-frame. Prevent CSS transitions
    // or keyframe animations from creating a second, lagging-looking stroke.
    pathElement.style.transition = 'none';
    pathElement.style.animation = 'none';
    svg.appendChild(pathElement);

    playerElement = svgElement('circle', {
      class: 'maze-player',
      id: 'maze-player',
      r: CELL * 0.25,
      cx: player.x * CELL + CELL / 2,
      cy: player.y * CELL + CELL / 2,
    });
    svg.appendChild(playerElement);

    robotElement = svgElement('circle', {
      class: 'maze-robot',
      id: 'maze-robot',
      r: CELL * 0.34,
      cx: CELL / 2,
      cy: CELL / 2,
    });
    robotElement.style.opacity = '0';
    svg.appendChild(robotElement);

    step = 0;
    phase = 'idle';
    updatePlayerClass();
    updateStats();
  }

  function renderPlayer() {
    setCirclePosition(playerElement, player.x, player.y);
    updatePlayerClass();
  }

  function revealNextCell() {
    if (step >= exploreOrder.length || !exploredGroup) return false;
    const position = exploreOrder[step];
    exploredGroup.appendChild(cellRect(position.x, position.y));
    step++;
    return true;
  }

  /* ---------- live activity panel --------------------------------------- */

  function getUniqueRouteCellCount() {
    return new Set(path.map(position => `${position.x},${position.y}`)).size;
  }

  function updateActivityPanel() {
    if (!activityEl) return;

    const routeSteps = Math.max(path.length - 1, 0);
    const uniqueRouteCells = getUniqueRouteCellCount();
    const playerAtGoal = player.x === COLS - 1 && player.y === ROWS - 1;
    let panelPhase = phase;
    let title = t('Klaar om te starten', 'Ready to start');
    let status = t('Gereed', 'Ready');
    let description = t(
      'Kies een algoritme om te zien hoe het het doolhof verkent en de uitgang bereikt.',
      'Choose an algorithm to see how it explores the maze and reaches the exit.'
    );
    let primaryLabel = t('Verkende cellen', 'Cells explored');
    let primaryValue = '—';
    let secondaryLabel = t('Route-stappen', 'Route steps');
    let secondaryValue = '—';
    let progressVisible = false;
    let progressLabel = t('Voortgang', 'Progress');
    let progress = 0;
    let progressNote = t('Wacht op de start van een algoritme.', 'Waiting for an algorithm to start.');

    if (phase === 'idle' && playerActive) {
      panelPhase = 'manual';
      title = t('Handmatig verkennen', 'Manual exploration');
      status = t('Speler actief', 'Player active');
      description = playerAtGoal
        ? t('Je hebt de uitgang bereikt. Genereer een nieuw doolhof om opnieuw te spelen.', 'You reached the exit. Generate a new maze to play again.')
        : t('Navigeer zelf door het doolhof met WASD, de pijltjestoetsen of de bediening op het scherm.', 'Navigate the maze yourself with WASD, the arrow keys or the on-screen controls.');
      primaryLabel = t('Spelerpositie', 'Player position');
      primaryValue = `${player.x + 1}, ${player.y + 1}`;
      secondaryLabel = t('Doel', 'Goal');
      secondaryValue = playerAtGoal ? t('Bereikt', 'Reached') : t('Nog niet bereikt', 'Not reached');
    } else if (phase === 'exploring') {
      panelPhase = 'exploring';
      title = t('BFS verkent het doolhof', 'BFS is exploring the maze');
      status = t('Verkennen', 'Exploring');
      description = t(
        'BFS onderzoekt cellen laag voor laag en markeert iedere bezochte cel totdat de uitgang is gevonden.',
        'BFS checks cells in expanding layers and marks each visited cell until it reaches the exit.'
      );
      primaryLabel = t('Verkende cellen', 'Cells explored');
      primaryValue = `${step} / ${exploreOrder.length}`;
      secondaryLabel = t('Route', 'Route');
      secondaryValue = t('Wordt gezocht', 'Searching');
      progressVisible = true;
      progressLabel = t('Verkenning', 'Exploration');
      progress = exploreOrder.length > 0 ? (step / exploreOrder.length) * 100 : 0;
      progressNote = t(
        `${step} van ${exploreOrder.length} cellen verkend`,
        `${step} of ${exploreOrder.length} cells explored`
      );
    } else if (phase === 'drawing') {
      panelPhase = 'drawing';
      title = t('Route wordt getekend', 'Drawing the route');
      status = t('Route tekenen', 'Drawing');
      description = t(
        'De volledige route wordt eerst zichtbaar gemaakt. Daarna volgt de robot dezelfde lijn naar de uitgang.',
        'The complete route is drawn first. The robot will then follow that exact line to the exit.'
      );
      primaryLabel = t('Unieke routecellen', 'Unique route cells');
      primaryValue = String(uniqueRouteCells);
      secondaryLabel = t('Route-stappen', 'Route steps');
      secondaryValue = String(routeSteps);
      progressVisible = true;
      progressLabel = t('Route tekenen', 'Route drawing');
      progress = totalRouteLength > 0 ? (drawnLength / totalRouteLength) * 100 : 0;
      const drawnSteps = Math.min(routeSteps, Math.floor((drawnLength + 0.001) / CELL));
      progressNote = t(
        `${drawnSteps} van ${routeSteps} stappen getekend`,
        `${drawnSteps} of ${routeSteps} route steps drawn`
      );
    } else if (phase === 'solving') {
      panelPhase = 'solving';
      title = t('Robot volgt de route', 'Robot is following the route');
      status = t('Onderweg', 'Moving');
      description = t(
        'De route is compleet zichtbaar. De robot volgt nu de lijn stap voor stap naar de uitgang.',
        'The route is fully visible. The robot is now following the line step by step to the exit.'
      );
      const completedSteps = Math.min(routeSteps, Math.floor((drawnLength + 0.001) / CELL));
      const remainingSteps = Math.max(0, routeSteps - completedSteps);
      primaryLabel = t('Robotstap', 'Robot step');
      primaryValue = `${completedSteps} / ${routeSteps}`;
      secondaryLabel = t('Resterende stappen', 'Steps remaining');
      secondaryValue = String(remainingSteps);
      progressVisible = true;
      progressLabel = t('Robotvoortgang', 'Robot progress');
      progress = totalRouteLength > 0 ? (drawnLength / totalRouteLength) * 100 : 0;
      progressNote = t(
        `${completedSteps} van ${routeSteps} stappen afgelegd`,
        `${completedSteps} of ${routeSteps} steps travelled`
      );
    } else if (phase === 'done') {
      panelPhase = 'done';
      title = t('Doel bereikt', 'Goal reached');
      status = t('Voltooid', 'Complete');
      if (fallbackUsed) {
        description = t(
          'De muurvolger vond geen route. BFS nam het over en bracht de robot naar de uitgang.',
          'The wall-follower could not find a route. BFS took over and brought the robot to the exit.'
        );
      } else if (activeAlgorithm === 'wall') {
        description = t(
          'De muurvolger heeft de uitgang bereikt door de rechterhandregel te volgen.',
          'The wall-follower reached the exit by following the right-hand rule.'
        );
      } else {
        description = t(
          'BFS heeft de uitgang bereikt via een route met het kleinste aantal stappen.',
          'BFS reached the exit using a route with the fewest steps.'
        );
      }
      primaryLabel = t('Unieke routecellen', 'Unique route cells');
      primaryValue = String(uniqueRouteCells);
      secondaryLabel = t('Route-stappen', 'Route steps');
      secondaryValue = String(routeSteps);
      progressVisible = true;
      progressLabel = t('Voltooid', 'Completed');
      progress = 100;
      progressNote = t(
        `De robot bereikte de uitgang in ${routeSteps} stappen.`,
        `The robot reached the exit in ${routeSteps} steps.`
      );
    } else if (phase === 'failed') {
      panelPhase = 'failed';
      title = t('Geen route gevonden', 'No route found');
      status = t('Mislukt', 'Failed');
      description = t(
        'Er kon geen geldige route naar de uitgang worden getoond. Probeer een nieuw doolhof.',
        'A valid route to the exit could not be displayed. Try generating a new maze.'
      );
      primaryLabel = t('Verkende cellen', 'Cells explored');
      primaryValue = String(step);
      secondaryLabel = t('Route-stappen', 'Route steps');
      secondaryValue = '—';
    }

    activityEl.dataset.phase = panelPhase;
    if (activityTitleEl) activityTitleEl.textContent = title;
    if (activityStatusEl) activityStatusEl.textContent = status;
    if (activityDescriptionEl) activityDescriptionEl.textContent = description;
    if (activityPrimaryLabelEl) activityPrimaryLabelEl.textContent = primaryLabel;
    if (activityPrimaryValueEl) activityPrimaryValueEl.textContent = primaryValue;
    if (activitySecondaryLabelEl) activitySecondaryLabelEl.textContent = secondaryLabel;
    if (activitySecondaryValueEl) activitySecondaryValueEl.textContent = secondaryValue;

    if (activityProgressEl) activityProgressEl.dataset.visible = String(progressVisible);
    if (progressLabelEl) progressLabelEl.textContent = progressLabel;
    if (progressValueEl) progressValueEl.textContent = `${Math.round(progress)}%`;
    if (progressFillEl) progressFillEl.style.width = `${Math.max(0, Math.min(100, progress))}%`;
    if (progressTrackEl) {
      const roundedProgress = Math.round(Math.max(0, Math.min(100, progress)));
      progressTrackEl.setAttribute('aria-valuenow', String(roundedProgress));
      progressTrackEl.setAttribute('aria-valuetext', `${progressLabel}: ${roundedProgress}%`);
    }
    if (progressNoteEl) progressNoteEl.textContent = progressNote;
  }

  /* ---------- statistics and announcements ----------------------------- */

  function updateStats() {
    if (!statsEl) return;

    const playerAtGoal = player.x === COLS - 1 && player.y === ROWS - 1;
    const playerPosition = t(
      `Speler: ${player.x + 1}, ${player.y + 1}`,
      `Player: ${player.x + 1}, ${player.y + 1}`
    );

    let message = '';

    if (phase === 'exploring') {
      message = t(
        `BFS verkent ${step} van ${exploreOrder.length} cellen · ${playerPosition}`,
        `BFS exploring ${step} of ${exploreOrder.length} cells · ${playerPosition}`
      );
    } else if (phase === 'drawing') {
      message = t(
        `Route wordt getekend · ${playerPosition}`,
        `Drawing route · ${playerPosition}`
      );
    } else if (phase === 'solving' || phase === 'done') {
      if (fallbackUsed) {
        message = t(
          `Muurvolger niet beschikbaar · BFS-noodoplossing · ${path.length - 1} stappen`,
          `Wall-follower unavailable · BFS fallback · ${path.length - 1} steps`
        );
      } else if (activeAlgorithm === 'wall') {
        const uniqueCells = new Set(path.map(position => `${position.x},${position.y}`)).size;
        message = t(
          `Muurvolger · ${path.length - 1} stappen · ${uniqueCells} unieke cellen`,
          `Wall-follower · ${path.length - 1} steps · ${uniqueCells} unique cells`
        );
      } else {
        message = t(
          `${exploreOrder.length} verkende cellen · kortste pad: ${path.length - 1} stappen`,
          `${exploreOrder.length} explored cells · shortest path: ${path.length - 1} steps`
        );
      }
      message += ` · ${playerPosition}`;
    } else if (phase === 'failed') {
      message = t('Er kon geen route worden gevonden.', 'No route could be found.');
    } else if (playerAtGoal) {
      message = t('Je hebt het doel bereikt!', 'You reached the goal!');
    } else {
      message = playerPosition;
    }

    statsEl.textContent = message;
    updateActivityPanel();
  }

  /* ---------- player movement ------------------------------------------- */

  function movePlayer(dx, dy) {
    if (!cells || phase === 'exploring' || phase === 'drawing' || phase === 'solving') return;

    const cell = cells[player.y][player.x];
    const direction = DIRECTIONS.find(item => item.dx === dx && item.dy === dy);
    if (!direction || cell[direction.wall]) return;

    const nx = player.x + dx;
    const ny = player.y + dy;
    if (nx < 0 || nx >= COLS || ny < 0 || ny >= ROWS) return;

    const wasAtGoal = player.x === COLS - 1 && player.y === ROWS - 1;
    setPlayerPosition(nx, ny);
    updateStats();

    const isAtGoal = nx === COLS - 1 && ny === ROWS - 1;
    if (isAtGoal && !wasAtGoal) {
      announce(t('Je hebt het doel bereikt!', 'You reached the goal!'));
    }
  }

  /* ---------- animation completion -------------------------------------- */

  function completeRobotAnimation() {
    cancelAnimation();
    if (robotElement) {
      setCirclePosition(robotElement, COLS - 1, ROWS - 1);
      robotElement.style.opacity = '1';
    }
    phase = 'done';
    updateStats();
    announce(t('De robot heeft het doel bereikt.', 'The robot reached the goal.'));
  }

  /* ---------- BFS exploration animation --------------------------------- */

  function startExploring() {
    if (phase === 'exploring' || exploreOrder.length === 0) return;

    phase = 'exploring';
    accum = 0;
    lastTime = performance.now();
    updateStats();
    announce(t('BFS is het doolhof aan het verkennen.', 'BFS is exploring the maze.'));

    function frame(now) {
      if (phase !== 'exploring') return;

      const delta = Math.min(now - lastTime, MAX_FRAME_MS);
      lastTime = now;
      accum += delta * speed;

      let changed = false;
      while (accum >= CELL_INTERVAL && step < exploreOrder.length) {
        if (!revealNextCell()) break;
        accum -= CELL_INTERVAL;
        changed = true;
      }

      if (changed) updateStats();

      if (step >= exploreOrder.length) {
        handle = null;
        phase = 'idle';
        drawPath();
      } else {
        handle = requestAnimationFrame(frame);
      }
    }

    handle = requestAnimationFrame(frame);
  }

  /* ---------- solution-path animation ----------------------------------- */

  // Build only the already-travelled prefix of the route. Unlike a dash-offset
  // reveal, this can only grow from the start toward the goal; it cannot expose
  // a second dash from the far end of the SVG path.
  function buildRoutePrefix(segmentLengths, distance) {
    const first = path[0];
    const startX = first.x * CELL + CELL / 2;
    const startY = first.y * CELL + CELL / 2;
    const commands = [`M ${startX} ${startY}`];
    let remaining = Math.max(0, distance);

    for (let index = 0; index < segmentLengths.length; index++) {
      const from = path[index];
      const to = path[index + 1];
      const fromX = from.x * CELL + CELL / 2;
      const fromY = from.y * CELL + CELL / 2;
      const deltaX = (to.x - from.x) * CELL;
      const deltaY = (to.y - from.y) * CELL;
      const segmentLength = segmentLengths[index];

      if (remaining <= 0) break;

      const travelled = Math.min(remaining, segmentLength);
      const ratio = travelled / segmentLength;
      const endX = fromX + deltaX * ratio;
      const endY = fromY + deltaY * ratio;
      commands.push(`L ${endX} ${endY}`);
      remaining -= travelled;

      if (travelled < segmentLength) break;
    }

    return commands.join(' ');
  }

  function startRobotAnimation(totalLength) {
    if (!pathElement || !robotElement) return;

    // The route element now contains its complete final geometry. The robot
    // reads positions from this same geometry for pixel-accurate line following.
    setCirclePosition(robotElement, path[0].x, path[0].y);
    robotElement.style.opacity = '1';

    phase = 'solving';
    drawnLength = 0;
    lastTime = performance.now();
    updateStats();
    announce(t(
      'De route is compleet. De robot volgt nu de lijn naar de uitgang.',
      'The route is complete. The robot is now following the line to the exit.'
    ));

    const segmentCount = Math.max(path.length - 1, 1);
    const baseDuration = segmentCount * PATH_CELL_MS;
    const baseRate = totalLength / baseDuration;

    function animateRobot(now) {
      if (phase !== 'solving') return;

      const delta = Math.min(now - lastTime, MAX_FRAME_MS);
      lastTime = now;
      drawnLength = Math.min(drawnLength + delta * baseRate * speed, totalLength);

      const point = pathElement.getPointAtLength(drawnLength);
      robotElement.setAttribute('cx', String(point.x));
      robotElement.setAttribute('cy', String(point.y));
      updateActivityPanel();

      if (drawnLength < totalLength) {
        handle = requestAnimationFrame(animateRobot);
      } else {
        handle = null;
        completeRobotAnimation();
      }
    }

    handle = requestAnimationFrame(animateRobot);
  }

  function drawPath() {
    if (!pathElement || !robotElement || path.length === 0) {
      phase = 'failed';
      updateStats();
      announce(t('Er kon geen route worden getoond.', 'No route could be displayed.'));
      return;
    }

    const segmentLengths = [];
    let totalLength = 0;

    for (let index = 0; index < path.length - 1; index++) {
      const current = path[index];
      const next = path[index + 1];
      const dx = (next.x - current.x) * CELL;
      const dy = (next.y - current.y) * CELL;
      const segmentLength = Math.hypot(dx, dy);

      // Every valid maze step must connect two adjacent cells. Reject malformed
      // geometry rather than drawing a stray line across the maze.
      if (!Number.isFinite(segmentLength) || segmentLength !== CELL) {
        phase = 'failed';
        robotElement.style.opacity = '0';
        updateStats();
        announce(t('De route bevat een ongeldige stap.', 'The route contains an invalid step.'));
        return;
      }

      segmentLengths.push(segmentLength);
      totalLength += segmentLength;
    }

    if (!Number.isFinite(totalLength) || totalLength <= 0) {
      totalRouteLength = 0;
      phase = 'failed';
      robotElement.style.opacity = '0';
      updateStats();
      announce(t('De route kon niet worden getekend.', 'The route could not be rendered.'));
      return;
    }

    totalRouteLength = totalLength;

    // Start with a move-to command only: there is no stroke at the goal yet.
    pathElement.setAttribute('d', buildRoutePrefix(segmentLengths, 0));
    pathElement.style.opacity = '1';
    setCirclePosition(robotElement, path[0].x, path[0].y);
    robotElement.style.opacity = '1';

    // Phase 1: extend the actual path geometry from start to goal. The robot
    // waits at the start until the whole route has been drawn.
    phase = 'drawing';
    drawnLength = 0;
    lastTime = performance.now();
    updateStats();
    announce(t(
      'De route is gevonden en wordt nu getekend.',
      'The route has been found and is now being drawn.'
    ));

    const segmentCount = segmentLengths.length;
    const baseDuration = segmentCount * PATH_DRAW_CELL_MS;
    const baseRate = totalLength / baseDuration;

    function animatePath(now) {
      if (phase !== 'drawing') return;

      const delta = Math.min(now - lastTime, MAX_FRAME_MS);
      lastTime = now;
      drawnLength = Math.min(drawnLength + delta * baseRate * speed, totalLength);
      pathElement.setAttribute('d', buildRoutePrefix(segmentLengths, drawnLength));
      updateActivityPanel();

      if (drawnLength < totalLength) {
        handle = requestAnimationFrame(animatePath);
      } else {
        handle = null;
        // Ensure the exact complete route is present before robot movement.
        pathElement.setAttribute('d', buildRoutePrefix(segmentLengths, totalLength));
        startRobotAnimation(totalLength);
      }
    }

    handle = requestAnimationFrame(animatePath);
  }

  /* ---------- controls --------------------------------------------------- */

  function reset(shouldAnnounce = true) {
    cancelAnimation();
    cells = generateMaze();
    exploreOrder = [];
    path = [];
    step = 0;
    drawnLength = 0;
    totalRouteLength = 0;
    phase = 'idle';
    activeAlgorithm = null;
    fallbackUsed = false;
    player = { x: 0, y: 0 };
    playerActive = false;
    renderMaze();
    if (shouldAnnounce) {
      announce(t('Nieuw doolhof gegenereerd. Focus op het doolhof om het met het toetsenbord te besturen.', 'New maze generated. Focus the maze to control it with the keyboard.'));
    }
  }

  function prepareAndSolve(selectedAlgorithm) {
    if (!cells) return;

    cancelAnimation();
    activeAlgorithm = selectedAlgorithm;
    fallbackUsed = false;
    exploreOrder = [];
    path = [];
    step = 0;
    drawnLength = 0;
    totalRouteLength = 0;
    phase = 'idle';

    if (exploredGroup) exploredGroup.replaceChildren();
    if (pathElement) {
      pathElement.style.opacity = '0';
      pathElement.style.removeProperty('stroke-dasharray');
      pathElement.style.removeProperty('stroke-dashoffset');
      pathElement.removeAttribute('stroke-dasharray');
      pathElement.removeAttribute('stroke-dashoffset');
      pathElement.setAttribute('d', '');
    }
    if (robotElement) robotElement.style.opacity = '0';

    if (selectedAlgorithm === 'bfs') {
      const result = solveBFS(cells);
      exploreOrder = result.order;
      path = result.path;
    } else {
      const wallResult = solveWallFollower(cells);
      if (wallResult.reached) {
        path = wallResult.path;
      } else {
        // Keep the demo usable, but report the fallback honestly in the UI.
        fallbackUsed = true;
        activeAlgorithm = 'bfs';
        const result = solveBFS(cells);
        exploreOrder = result.order;
        path = result.path;
      }
    }

    if (path.length === 0) {
      phase = 'failed';
      updateStats();
      announce(t('Er kon geen route worden gevonden.', 'No route could be found.'));
      return;
    }

    if (fallbackUsed) {
      announce(t('De muurvolger vond geen route. BFS wordt als terugval gebruikt.', 'The wall-follower did not find a route. BFS is being used as a fallback.'));
    } else if (selectedAlgorithm === 'bfs') {
      announce(t('BFS is gestart.', 'BFS has started.'));
    } else {
      announce(t('De muurvolger is gestart.', 'The wall-follower has started.'));
    }

    if (activeAlgorithm === 'bfs') {
      startExploring();
    } else {
      drawPath();
    }
  }

  function applySpeed() {
    if (!speedEl) return;
    const nextSpeed = Number(speedEl.value);
    if (Number.isFinite(nextSpeed) && nextSpeed > 0) speed = nextSpeed;
  }

  function handleMazeKeydown(event) {
    if (event.ctrlKey || event.metaKey || event.altKey || event.isComposing) return;

    const target = event.target;
    if (target instanceof HTMLElement && (
      target.isContentEditable ||
      target.matches('input, textarea, select, button, a')
    )) return;

    const key = event.key.toLowerCase();
    const movement = {
      w: MOVES.up,
      arrowup: MOVES.up,
      d: MOVES.right,
      arrowright: MOVES.right,
      s: MOVES.down,
      arrowdown: MOVES.down,
      a: MOVES.left,
      arrowleft: MOVES.left,
    }[key];

    if (movement) {
      event.preventDefault();
      // Do not activate the manual player while an automated solver is moving.
      if (phase !== 'exploring' && phase !== 'drawing' && phase !== 'solving') {
        activatePlayer();
        movePlayer(movement.dx, movement.dy);
      }
      return;
    }

    if (key === 'f') {
      event.preventDefault();
      prepareAndSolve('wall');
    } else if (key === 'b') {
      event.preventDefault();
      prepareAndSolve('bfs');
    } else if (key === 'n') {
      event.preventDefault();
      reset();
    }
  }

  if (solveWallBtn) solveWallBtn.addEventListener('click', () => prepareAndSolve('wall'));
  if (solveBfsBtn) solveBfsBtn.addEventListener('click', () => prepareAndSolve('bfs'));
  if (newBtn) newBtn.addEventListener('click', () => reset());
  if (speedEl) speedEl.addEventListener('change', applySpeed);
  if (mazeFigure) {
    mazeFigure.addEventListener('keydown', handleMazeKeydown);
    mazeFigure.addEventListener('pointerdown', () => {
      mazeFigure.focus({ preventScroll: true });
    });
  }

  for (const button of moveButtons) {
    button.addEventListener('click', () => {
      const move = MOVES[button.dataset.mazeMove];
      if (!move || phase === 'exploring' || phase === 'drawing' || phase === 'solving') return;
      activatePlayer();
      movePlayer(move.dx, move.dy);
    });
  }

  applySpeed();
  reset(false);
})();
