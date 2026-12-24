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
   if (step.status === 'done') action = btn('dayRevisit', 'Revisit' + context, 'dayTextButton', '', step.key);
   if (step.status === 'skipped') action = btn('dayRestore', 'Restore' + context, 'dayTextButton', '', step.key);
   if (step.status === 'pending') action = btn('daySkip', 'Skip' + context, 'dayTextButton', '', step.key);

   return `<li class="dayAgendaItem"${isCurrent ? ' aria-current="step"' : ''}>
    <div class="dayAgendaCopy"><b>${esc(step.title)}</b>
     <small>${esc(step.minutes)} min${status ? ` · ${status}` : ''}${isCurrent ? ' · Up next' : ''}</small>
    </div>${action}
   </li>`;
  }).join('');
 }

 function language(pack, stats, active) {
  if (!pack?.length) return '';
  const label=active?'Words and expressions':'Today’s language';
  return `<details id="dayLanguage">
   <summary><span>${esc(label)}</span> ${ic('right', 16)}</summary>
   <ul class="dayLanguageList" role="list">${pack.map((item,i) => {
    const info = [item.kind, item.due ? 'Due for review' : item.stage].filter(Boolean).join(' · ');
    const actions = item.id ? `<div class="dayLangActions">${btn('say','Listen','dayTextButton','sound',item.term)}${btn('dayWord','Practise','dayTextButton','arrow',item.id)}</div>` : '';
    return `<li><div class="dayLangHead"><div><b>${esc(item.term)}</b>${info ? `<small>${esc(info)}</small>` : ''}</div>${actions}</div>
     ${item.meaning ? `<p>${esc(item.meaning)}</p>` : ''}
     ${item.example && !pack.slice(0,i).some(x=>x.example===item.example) ? `<p class="dayExample">${esc(item.example)}</p>` : ''}
    </li>`;
   }).join('')}</ul>
   ${stats?.studiedCount ? `<small>All time · ${stats.studiedCount} studied · ${stats.retainedCount} retained</small>` : ''}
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
  const progress = `${done} of ${steps.length}${skipped ? ` · ${skipped} skipped` : ''}`;
  const time = `<span>${esc(plan.minutes)} min</span><span class="dayVisuallyHidden"> · Change lesson preferences</span>${ic('settings', 16)}`;
  const levelChip = typeof state !== 'undefined' && state.level ? btn('chooseLevel', `<span>${esc(state.level)}</span>${ic('right', 14)}`, 'dayLevelChip') : '';

  return `<section class="dayCard" aria-labelledby="dayHeading">
   <div class="dayHeader">
    <div><h1 id="dayHeading">Today’s lesson</h1><p>${esc(plan.singleFocus?'Speaking':focusNames[plan.focus])} · ${esc(plan.target)} goal</p></div>
    <div class="dayHeaderChips">${btn('dayPrefs', time, 'dayTimeButton')}${levelChip}</div>
   </div>
   ${!plan.singleFocus && plan.theme ? `<p class="dayTheme">${esc(plan.theme)}</p>` : ''}
   <div class="dayActivity">
    <div class="dayActivityHead">
     <h2>${current?.key==='learn'&&plan.singleFocus?btn('dayStart',esc(heading),'dayLearnTitle','','learn'):esc(heading)}</h2>
     ${current ? `<small class="dayStepTime">${ic('clock', 15)} <span>${esc(current.minutes)} min</span></small>` : ''}
    </div>
    ${current?.detail ? `<p>${esc(current.detail)}</p>` : ''}
    ${current ? btn('dayStart', done || skipped ? 'Continue lesson' : 'Start lesson', 'btn dayPrimary', 'arrow', current.key) : ''}
    <div class="dayProgress">
     ${current ? `<progress aria-label="Lesson progress" value="${done}" max="${Math.max(1, steps.length)}"></progress>` : ''}
     <small>${progress}</small>
    </div>
   </div>
   ${plan.adaptation?.levelUpReady && plan.adaptation.suggestedLevel ? `<div class="dayResults"><p><b>Ready for ${esc(plan.adaptation.suggestedLevel)}?</b> Your recent independent speaking is consistently above your current level.</p><div class="dayLangActions">${btn('mode','Try placement check','dayTextButton','mic','placement')}${btn('chooseLevel','Change level','dayTextButton','arrow')}</div></div>` : ''}
   ${!current && done ? results(plan) : ''}
   <div class="dayDetails">
    ${plan.singleFocus && current && steps[0]?.key!=='review' ? language(plan.pack,plan.ledgerSummary,true) : ''}
    ${steps.length ? `<details id="dayAgenda"${!current ? ' open' : ''}>
     <summary><span>${!current && done ? 'Revisit lesson plan' : 'Lesson plan'}</span> ${ic('right', 16)}</summary>
     <ol class="dayAgendaList" role="list">${agenda(steps, current)}</ol>
    </details>` : ''}
    ${!plan.singleFocus || !current ? language(plan.pack,plan.ledgerSummary) : ''}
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
