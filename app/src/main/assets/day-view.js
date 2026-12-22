'use strict';

const DayView = (() => {
 const focusNames = {
  balanced: 'Balanced practice',
  fluency: 'Speaking fluency',
  vocabulary: 'Vocabulary',
  work: 'English for work',
  exam: 'Exam practice',
  pronunciation: 'Pronunciation'
 };
 const levels = ['A1', 'A2', 'B1', 'B2', 'C1', 'C2'];

 function agenda(steps, current) {
  return steps.map(step => {
   const isCurrent = step === current;
   const context = `<span class="dayVisuallyHidden"> ${esc(step.title)}</span>`;
   const status = step.status === 'done' ? 'Completed' : step.status === 'skipped' ? 'Skipped' : '';
   let action = '';
   if (step.status === 'skipped') action = btn('dayRestore', 'Restore' + context, 'dayTextButton', '', step.key);
   if (step.status === 'pending') action = btn('daySkip', 'Skip' + context, 'dayTextButton', '', step.key);

   return `<li class="dayAgendaItem"${isCurrent ? ' aria-current="step"' : ''}>
    <div class="dayAgendaCopy"><b>${esc(step.title)}</b>
     <small>${esc(step.minutes)} min${status ? ` · ${status}` : ''}${isCurrent ? ' · Up next' : ''}</small>
    </div>${action}
   </li>`;
  }).join('');
 }

 function language(pack) {
  if (!pack?.length) return '';
  return `<details id="dayLanguage">
   <summary>Today’s language ${ic('right', 18)}</summary>
   <ul class="dayLanguageList" role="list">${pack.map(item => {
    const info = [item.kind, item.due ? 'Due for review' : item.stage].filter(Boolean).join(' · ');
    return `<li><b>${esc(item.term)}</b>${info ? `<small>${esc(info)}</small>` : ''}
     ${item.meaning ? `<p>${esc(item.meaning)}</p>` : ''}
     ${item.example ? `<p class="dayExample">${esc(item.example)}</p>` : ''}
    </li>`;
   }).join('')}</ul>
  </details>`;
 }

 function results(plan) {
  const { summary, difficulty } = plan;
  if (!summary) return '';
  const { minutes, independent, practised } = summary;
  const activity = [
   minutes > 0 ? `${minutes} min recorded` : '',
   independent ? `${independent} used independently` : ''
  ].filter(Boolean).join(' · ');
  const choices = [['easy', 'Too easy'], ['right', 'Just right'], ['hard', 'Too difficult']];
  return `<div class="dayResults">
   ${activity ? `<p>${esc(activity)}</p>` : ''}
   ${practised?.length ? `<p><b>Language practised</b> ${esc(practised.join(', '))}</p>` : ''}
   <fieldset class="dayDifficulty" id="dayDifficulty">
    <legend>How did today’s lesson feel?</legend>
    <div>${choices.map(([value, label]) => `<button type="button" data-a="dayDifficulty" data-v="${value}" aria-pressed="${value === difficulty}">${label}</button>`).join('')}</div>
   </fieldset>
  </div>`;
 }

 function card(plan) {
  const { steps } = plan;
  const current = steps.find(step => step.status === 'pending');
  const done = steps.filter(step => step.status === 'done').length;
  const skipped = steps.filter(step => step.status === 'skipped').length;
  const heading = current ? current.title : skipped ? 'No activities left today' : 'Lesson complete';
  const progress = `${done} of ${steps.length} completed${skipped ? ` · ${skipped} skipped` : ''}`;
  const time = `<span>${esc(plan.minutes)} min</span><span class="dayVisuallyHidden"> · Change lesson preferences</span>${ic('settings', 18)}`;

  return `<section class="dayCard" aria-labelledby="dayHeading">
   <div class="dayHeader">
    <div><h1 id="dayHeading">Today’s lesson</h1><p>${esc(focusNames[plan.focus])} · ${esc(plan.target)} goal</p></div>
    ${btn('dayPrefs', time, 'dayTimeButton')}
   </div>
   ${plan.theme ? `<p class="dayTheme">${esc(plan.theme)}</p>` : ''}
   <div class="dayActivity">
    ${current ? `<small class="dayStepTime">${ic('clock', 16)} ${esc(current.minutes)} min</small>` : ''}
    <h2>${esc(heading)}</h2>
    ${current?.detail ? `<p>${esc(current.detail)}</p>` : ''}
    ${current ? btn('dayStart', done || skipped ? 'Continue lesson' : 'Start lesson', 'btn dayPrimary', 'arrow', current.key) : ''}
   </div>
   <div class="dayProgress">
    ${current ? `<progress aria-hidden="true" value="${done}" max="${Math.max(1, steps.length)}"></progress>` : ''}
    <small>${progress}</small>
   </div>
   ${!current && done ? results(plan) : ''}
   <div class="dayDetails">
    ${steps.length ? `<details id="dayAgenda">
     <summary>Lesson plan ${ic('right', 18)}</summary>
     <ol class="dayAgendaList" role="list">${agenda(steps, current)}</ol>
    </details>` : ''}
    ${language(plan.pack)}
    ${plan.reason ? `<details id="dayReason">
     <summary>Why this lesson? ${ic('right', 18)}</summary><p>${esc(plan.reason)}</p>
    </details>` : ''}
   </div>
  </section>`;
 }

 function field(id, label, choices, selected) {
  return `<label for="${id}"><span>${label}</span><select id="${id}">
   ${choices.map(([value, name]) => `<option value="${esc(value)}"${value === selected ? ' selected' : ''}>${esc(name)}</option>`).join('')}
  </select></label>`;
 }

 function preferences(config) {
  return `<div class="dayPreferences">
   ${field('dayMinutes', 'Daily practice time', [15, 30, 45, 60].map(minutes => [minutes, `${minutes} minutes`]), config.minutes)}
   ${field('dayFocus', 'Practice focus', Object.entries(focusNames), config.focus)}
   ${field('dayTarget', 'Target CEFR level', levels.map(level => [level, level]), config.target)}
   ${btn('daySave', 'Save lesson preferences')}
  </div>`;
 }

 function next(plan) {
  const current = plan?.steps.find(step => step.status === 'pending');
  if (!current) return '';
  return `<section class="dayNext" aria-label="Next activity in today’s lesson">
   <div><small>Up next · ${esc(current.minutes)} min</small><b>${esc(current.title)}</b></div>
   ${btn('dayStart', 'Next activity', 'btn dayPrimary', 'arrow', current.key)}
  </section>`;
 }

 return { card, preferences, next };
})();
