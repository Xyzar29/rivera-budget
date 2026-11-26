// Savings goals: the things the household is setting money aside for, with
// how far along each one is. Contributions add to the goal and appear as a
// savings transaction in November.

import { money, pct } from './format.js';
import { goalsWithProgress, totalSaved } from './store.js';
import { progressBar } from './charts.js';
import { escapeHtml } from './format.js';

export function renderGoals(state) {
  const goals = goalsWithProgress();
  const totalTarget = goals.reduce((s, g) => s + g.target, 0);
  const saved = totalSaved();

  const cards = goals.map((g) => `
    <article class="goal-card">
      <div class="goal-head">
        <span class="goal-dot" style="background:${g.color}"></span>
        <h3>${escapeHtml(g.name)}</h3>
      </div>
      <p class="goal-note">${escapeHtml(g.note)}</p>
      <p class="goal-figures"><strong>${money(g.saved)}</strong> <span class="muted">of ${money(g.target)}</span></p>
      ${progressBar(g.progress, g.progress >= 1 ? 'done' : 'save')}
      <p class="goal-status">${g.progress >= 1
        ? 'Fully funded — well done.'
        : `${pct(g.saved, g.target)}% saved · ${money(g.remaining)} to go`}</p>
      <form class="goal-form" data-form="contribute" data-goal="${g.id}">
        <label class="sr-only" for="amt-${g.id}">Add to ${escapeHtml(g.name)}</label>
        <input id="amt-${g.id}" type="number" name="amount" min="1" step="1" placeholder="$" required>
        <button type="submit" class="btn btn-primary btn-small">Add money</button>
      </form>
    </article>`).join('');

  return `
  <section class="page-head">
    <div>
      <h1>Savings goals</h1>
      <p class="page-sub">Three things the Riveras are saving for, and how close each one is. Adding money moves it from this month’s spending into the goal.</p>
    </div>
  </section>

  <div class="stat-strip">
    <div class="stat-card"><span class="stat-label">Saved in total</span><strong class="stat-value is-income">${money(saved)}</strong><span class="stat-note">Across ${goals.length} goals</span></div>
    <div class="stat-card"><span class="stat-label">Target in total</span><strong class="stat-value">${money(totalTarget)}</strong><span class="stat-note">All goals together</span></div>
    <div class="stat-card"><span class="stat-label">Overall progress</span><strong class="stat-value">${pct(saved, totalTarget)}%</strong><span class="stat-note">${money(totalTarget - saved)} still to save</span></div>
  </div>

  <section class="goal-grid" aria-label="Savings goals">
    ${cards}
  </section>

  <form class="form-card" data-form="add-goal">
    <h3>Start a new goal</h3>
    <div class="form-grid">
      <label>Goal name
        <input type="text" name="name" placeholder="e.g. New washing machine" required maxlength="60">
      </label>
      <label>Target amount ($)
        <input type="number" name="target" min="1" step="1" placeholder="0" required>
      </label>
      <label class="form-wide">Why this goal <span class="optional">(optional)</span>
        <input type="text" name="note" placeholder="e.g. The old one is on its last legs" maxlength="120">
      </label>
    </div>
    <div class="form-actions">
      <button type="submit" class="btn btn-primary">Create goal</button>
    </div>
  </form>`;
}
