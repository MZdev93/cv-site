import { test, expect } from '@playwright/test';

const demoPages = [
  { name: 'Dutch maze demo', url: '/demo.html', language: 'nl' },
  { name: 'English maze demo', url: '/en/demo.html', language: 'en' },
];

/* ---------- page loading and interactive structure ---------------------- */

test.describe('maze demo pages', () => {
  for (const demo of demoPages) {
    test(`${demo.name} renders without browser errors`, async ({ page }) => {
      const errors = [];
      page.on('pageerror', error => errors.push(`pageerror: ${error.message}`));
      page.on('console', message => {
        if (message.type() === 'error') errors.push(`console: ${message.text()}`);
      });

      await page.goto(demo.url);

      await expect(page.locator('html')).toHaveAttribute('lang', demo.language);
      await expect(page.locator('h1')).toBeVisible();
      await expect(page.locator('#maze')).toBeVisible();
      await expect(page.locator('#maze .maze-walls')).toBeAttached();
      await expect(page.locator('#maze .maze-path')).toHaveCount(1);
      await expect(page.locator('#maze .maze-player')).toHaveCount(1);
      await expect(page.locator('#maze .maze-player')).toHaveCSS('opacity', '0');
      await expect(page.locator('#maze .maze-robot')).toHaveCount(1);
      await expect(page.locator('#maze .maze-robot-heading')).toHaveCount(0);
      await expect(page.locator('#solve-wall')).toBeEnabled();
      await expect(page.locator('#solve-bfs')).toBeEnabled();
      await expect(page.locator('#new-btn')).toBeEnabled();
      await expect(page.locator('#speed')).toBeEnabled();

      expect(errors).toEqual([]);
    });
  }
});

/* ---------- manual player marker activation ----------------------------- */

test.describe('manual player marker', () => {
  for (const demo of demoPages) {
    test(`${demo.name} reveals the player marker on the first movement key`, async ({ page }) => {
      await page.goto(demo.url);

      const player = page.locator('#maze-player');
      const maze = page.locator('.maze-figure');

      await expect(player).toHaveCSS('opacity', '0');
      await maze.focus();

      // ArrowLeft is blocked by the outer boundary at the starting cell.
      // The marker should still activate because the visitor has used a movement key.
      await page.keyboard.press('ArrowLeft');

      await expect(player).toHaveCSS('opacity', '1');
      await expect(player).toHaveClass(/is-active/);

      // Starting a fresh maze returns the player marker to its hidden default.
      await page.locator('#new-btn').click();
      await expect(player).toHaveCSS('opacity', '0');
      await expect(player).not.toHaveClass(/is-active/);
    });
  }

  test('direction-pad movement also activates the player marker', async ({ page }) => {
    await page.goto('/demo.html');

    const player = page.locator('#maze-player');
    await expect(player).toHaveCSS('opacity', '0');

    // Dispatching the same click event used by the on-screen touch controls.
    await page.locator('[data-maze-move="right"]').dispatchEvent('click');

    await expect(player).toHaveCSS('opacity', '1');
    await expect(player).toHaveClass(/is-active/);
  });
});

/* ---------- live algorithm activity panel ------------------------------ */

test.describe('live activity panel', () => {
  for (const demo of demoPages) {
    test(`${demo.name} starts in a clear ready state`, async ({ page }) => {
      await page.goto(demo.url);

      const panel = page.locator('#maze-activity');
      await expect(panel).toHaveAttribute('data-phase', 'idle');
      await expect(page.locator('#maze-activity-title')).toHaveText(/ready to start|klaar om te starten/i);
      await expect(page.locator('#maze-activity-status')).toHaveText(/ready|gereed/i);
      await expect(page.locator('#maze-activity-progress')).toHaveAttribute('data-visible', 'false');
      await expect(page.locator('#maze-progress-track')).toHaveAttribute('aria-valuenow', '0');
    });

    test(`${demo.name} switches to manual activity when the player is activated`, async ({ page }) => {
      await page.goto(demo.url);
      await page.locator('.maze-figure').focus();
      await page.keyboard.press('ArrowLeft');

      await expect(page.locator('#maze-activity')).toHaveAttribute('data-phase', 'manual');
      await expect(page.locator('#maze-activity-title')).toHaveText(/manual exploration|handmatig verkennen/i);
      await expect(page.locator('#maze-activity-primary-value')).toHaveText('1, 1');
      await expect(page.locator('#maze-activity-progress')).toHaveAttribute('data-visible', 'false');

      await page.locator('#new-btn').click();
      await expect(page.locator('#maze-activity')).toHaveAttribute('data-phase', 'idle');
      await expect(page.locator('#maze-activity-title')).toHaveText(/ready to start|klaar om te starten/i);
    });
  }

});

/* ---------- progressive route drawing and robot following --------------- */

const solvers = [
  {
    name: 'wall-follower',
    button: '#solve-wall',
    expectedStats: /Muurvolger ·|Muurvolger niet beschikbaar · BFS-noodoplossing/,
  },
  {
    name: 'BFS shortest path',
    button: '#solve-bfs',
    expectedStats: /kortste pad:/i,
  },
];

test.describe('maze route rendering', () => {
  test.beforeEach(async ({}, testInfo) => {
    test.skip(
      testInfo.project.name !== 'chromium',
      'Full route animations run once in desktop Chromium to keep the cross-browser suite fast.'
    );
  });

  for (const solver of solvers) {
    test(`${solver.name} draws one forward route before moving the robot`, async ({ page }) => {
      test.setTimeout(90_000);

      await page.goto('/demo.html');
      await page.selectOption('#speed', '1.5');

      // Observe every route/path and robot-position mutation. The route must
      // remain a single open SVG subpath that grows from start to goal.
      await page.evaluate(() => {
        const svg = document.getElementById('maze');
        const route = document.getElementById('maze-path');
        const robot = document.getElementById('maze-robot');
        const goal = svg.querySelector('.maze-goal');
        const startX = Number(robot.getAttribute('cx'));
        const startY = Number(robot.getAttribute('cy'));
        const audit = {
          samples: 0,
          maxSubpaths: 0,
          maxSvgPaths: 0,
          hasClosedPath: false,
          hasUnexpectedCommand: false,
          lengthRegressed: false,
          robotMovedBeforeRouteComplete: false,
          previousLength: 0,
        };

        const capture = () => {
          const d = route.getAttribute('d') || '';
          if (!d) return;

          audit.samples++;
          const commands = d.match(/[a-z]/gi) || [];
          const subpaths = commands.filter(command => command.toLowerCase() === 'm').length;
          audit.maxSubpaths = Math.max(audit.maxSubpaths, subpaths);
          audit.maxSvgPaths = Math.max(audit.maxSvgPaths, svg.querySelectorAll('path').length);
          audit.hasClosedPath ||= commands.some(command => command.toLowerCase() === 'z');
          audit.hasUnexpectedCommand ||= commands.some(
            command => !['m', 'l'].includes(command.toLowerCase())
          );

          const length = route.getTotalLength();
          if (length + 0.5 < audit.previousLength) audit.lengthRegressed = true;
          audit.previousLength = Math.max(audit.previousLength, length);

          const robotX = Number(robot.getAttribute('cx'));
          const robotY = Number(robot.getAttribute('cy'));
          const robotHasMoved = Math.hypot(robotX - startX, robotY - startY) > 0.25;

          if (robotHasMoved) {
            const endpoint = route.getPointAtLength(length);
            const goalX = Number(goal.getAttribute('cx'));
            const goalY = Number(goal.getAttribute('cy'));
            const endpointIsGoal = Math.hypot(endpoint.x - goalX, endpoint.y - goalY) <= 0.5;
            if (!endpointIsGoal) audit.robotMovedBeforeRouteComplete = true;
          }
        };

        capture();

        const observer = new MutationObserver(capture);
        observer.observe(svg, {
          subtree: true,
          childList: true,
          attributes: true,
          attributeFilter: ['d', 'cx', 'cy'],
        });

        window.__mazeRouteAudit = { audit, observer };
      });

      await page.click(solver.button);

      const activityPanel = page.locator('#maze-activity');
      const initialPhase = solver.name === 'wall-follower' ? 'drawing' : 'exploring';
      await expect(activityPanel).toHaveAttribute('data-phase', initialPhase);
      await expect.poll(
        () => activityPanel.getAttribute('data-phase'),
        { timeout: 30_000 }
      ).toBe('drawing');
      await expect(activityPanel).toHaveAttribute('data-phase', 'solving', { timeout: 30_000 });

      await expect(page.locator('#maze-announcement')).toHaveText(
        /robot heeft het doel bereikt\./i,
        { timeout: 90_000 }
      );
      await expect(page.locator('#maze-stats')).toContainText(solver.expectedStats);
      await expect(activityPanel).toHaveAttribute('data-phase', 'done');
      await expect(page.locator('#maze-activity-title')).toHaveText('Doel bereikt');
      await expect(page.locator('#maze-progress-track')).toHaveAttribute('aria-valuenow', '100');
      await expect(page.locator('#maze-activity-secondary-value')).not.toHaveText('—');

      const result = await page.evaluate(() => {
        const { audit, observer } = window.__mazeRouteAudit;
        observer.disconnect();

        const svg = document.getElementById('maze');
        const route = document.getElementById('maze-path');
        const robot = document.getElementById('maze-robot');
        const goal = svg.querySelector('.maze-goal');
        const d = route.getAttribute('d') || '';
        const length = route.getTotalLength();
        const endpoint = route.getPointAtLength(length);

        return {
          audit,
          pathCount: svg.querySelectorAll('path').length,
          subpathCount: (d.match(/[Mm]/g) || []).length,
          hasCloseCommand: /[Zz]/.test(d),
          pathLength: length,
          endpoint: { x: endpoint.x, y: endpoint.y },
          goal: {
            x: Number(goal.getAttribute('cx')),
            y: Number(goal.getAttribute('cy')),
          },
          robot: {
            x: Number(robot.getAttribute('cx')),
            y: Number(robot.getAttribute('cy')),
          },
        };
      });

      expect(result.audit.samples).toBeGreaterThan(2);
      expect(result.audit.maxSubpaths).toBe(1);
      expect(result.audit.maxSvgPaths).toBe(1);
      expect(result.audit.hasClosedPath).toBe(false);
      expect(result.audit.hasUnexpectedCommand).toBe(false);
      expect(result.audit.lengthRegressed).toBe(false);
      expect(result.audit.robotMovedBeforeRouteComplete).toBe(false);

      expect(result.pathCount).toBe(1);
      expect(result.subpathCount).toBe(1);
      expect(result.hasCloseCommand).toBe(false);
      expect(result.pathLength).toBeGreaterThan(0);
      expect(result.endpoint.x).toBeCloseTo(result.goal.x, 1);
      expect(result.endpoint.y).toBeCloseTo(result.goal.y, 1);
      expect(result.robot.x).toBeCloseTo(result.goal.x, 1);
      expect(result.robot.y).toBeCloseTo(result.goal.y, 1);
    });
  }

  test('generating a new maze cancels an in-progress route reveal', async ({ page }) => {
    test.setTimeout(20_000);

    await page.goto('/demo.html');
    await page.selectOption('#speed', '1.5');
    await page.click('#solve-wall');

    await expect.poll(
      () => page.locator('#maze-path').getAttribute('d'),
      { timeout: 10_000 }
    ).toMatch(/\bL\b/);

    await page.click('#new-btn');

    await expect.poll(() => page.locator('#maze-path').getAttribute('d')).toBeNull();
    await expect(page.locator('#maze-path')).toHaveCount(1);
    await expect(page.locator('#maze-robot')).toHaveCSS('opacity', '0');

    await page.evaluate(() => new Promise(resolve => requestAnimationFrame(() => requestAnimationFrame(resolve))));
    await expect(page.locator('#maze-path')).not.toHaveAttribute('d', /.+/);
  });
});
