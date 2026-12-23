/* Offline speaking practice. No provider, storage, clock or DOM dependencies. */
(function () {
  'use strict';

  const scenarios = {
    past: [
      ['travel', 'Tell a friend what happened when you headed to the wrong station.'],
      ['work', 'Brief a colleague on a problem that interrupted a shift and how the team responded.'],
      ['study', 'Describe an unexpected result from an activity you completed for class.'],
      ['community', 'Retell the moment an outdoor event had to move indoors.'],
      ['home', 'Explain how a small household repair turned into a bigger job.']
    ],
    agreement: [
      ['travel', 'Compare one regular passenger with several visitors. Describe how each group gets around.'],
      ['work', 'Explain the daily routine of a supervisor and the routines of the people on their team.'],
      ['study', 'Compare how your study partner and your classmates prepare for a difficult test.'],
      ['community', 'Describe how one volunteer and a team of volunteers open a weekend market.'],
      ['home', 'Explain which chores one person handles and which chores everyone shares.']
    ],
    articles: [
      ['travel', 'Describe an object you spotted in a hotel lobby. Mention it again when you explain where it ended up.'],
      ['work', 'Tell a colleague about a tool you found in a shared office and say who needed it.'],
      ['study', 'Describe a book you picked up in a library and explain what made that book memorable.'],
      ['community', 'Describe a stall you noticed at a fair and say what drew you back there.'],
      ['home', 'Describe something unfamiliar you found in the kitchen and explain where you put it.']
    ],
    perfect: [
      ['travel', 'Tell a travel companion which trip preparations are complete and which are still pending.'],
      ['work', 'Give a progress update at the halfway point of a project. Cover completed work and open tasks.'],
      ['study', 'Compare your working habits at the start of a course with the progress you can see today.'],
      ['community', 'Report which parts of a park clean-up volunteers can sign off on today.'],
      ['home', 'Update someone on preparations for visitors who are about to arrive.']
    ],
    duration: [
      ['travel', 'Tell a fellow passenger about a route you began using some time ago and still use today.'],
      ['work', 'Update your manager on an ongoing problem. Include when it began and how long it has affected your team.'],
      ['study', 'Explain when a learning habit started and how long it has been part of your routine.'],
      ['community', 'Tell a new resident about a local service that started in the past and is still running.'],
      ['home', 'Describe an ongoing home project and give a sense of when you started it.']
    ],
    conditional: [
      ['travel', 'Make a plan for a trip with two possible weather outcomes. Explain your response in each case.'],
      ['work', 'A colleague may miss a deadline. Explain how your team could respond under two different circumstances.'],
      ['study', 'A school could move a course online. Anticipate two possible outcomes and explain what would lead to each.'],
      ['community', 'Explain how you would run a street fair with twice as many guests or half as many helpers.'],
      ['home', 'Plan for a gathering that could turn out to be larger or smaller than expected.']
    ],
    passive: [
      ['travel', 'Explain what happens to a borrowed bicycle between drop-off and the next hire. Focus on the bicycle.'],
      ['work', 'Walk a new customer through what happens to a request before it reaches a decision. Focus on the request.'],
      ['study', 'Describe what happens to a soil sample from collection to analysis. Keep the sample at the centre of your account.'],
      ['community', 'Describe the journey of a donated coat before it reaches someone who needs it.'],
      ['home', 'Walk through what happens to a package from dispatch to delivery. Keep the package at the centre of your account.']
    ],
    reported: [
      ['travel', 'A station worker announced a platform change. Relay the update to a friend who missed it.'],
      ['work', 'Brief someone who missed a team meeting on another colleague’s request and the group’s decision.'],
      ['study', 'Explain to a classmate what their tutor asked the group to prepare and what another student suggested.'],
      ['community', 'A neighbour missed a public meeting. Pass on a resident’s concern and the organiser’s response.'],
      ['home', 'Someone took a delivery call for you. Recount what the caller communicated to the rest of your household.']
    ],
    questions: [
      ['travel', 'Ask a ticket agent several questions about a replacement route after a cancellation.'],
      ['work', 'Interview a colleague about how a new system works and what help is available.'],
      ['study', 'Ask a classmate about an assignment you missed, including timing and what it involves.'],
      ['community', 'Ask an organiser about joining a volunteer shift and what you need to bring.'],
      ['home', 'Ask a repair technician about a recurring problem and what they plan to check.']
    ],
    order: [
      ['travel', 'Tell someone how you usually spend your first morning in a new city. Include an activity and how often you do it.'],
      ['work', 'Brief a colleague on your usual morning routine and describe one part that changes occasionally.'],
      ['study', 'Tell a classmate where you normally study, how you prepare and what you rarely bring.'],
      ['community', 'Describe how a group runs its weekly event. Explain who usually arrives first and what often happens next.'],
      ['home', 'Tell a guest how your household spends weekday evenings. Explain which routines are frequent or occasional.']
    ],
    plural: [
      ['travel', 'Count aloud the items two people packed and explain what each person needs to borrow.'],
      ['work', 'Read out an inventory using several quantities and explain what the office needs to order.'],
      ['study', 'Describe the supplies that two small groups need for a project. Be specific about quantities.'],
      ['community', 'Explain how many tables, seats and other supplies different groups need for a public event.'],
      ['home', 'Describe what you found while sorting several boxes and say how many items you kept.']
    ],
    modal: [
      ['travel', 'Explain an airport rule to a first-time visitor and offer one personal suggestion.'],
      ['work', 'Advise a colleague about a difficult message. Separate firm requirements from recommendations.'],
      ['study', 'Help a classmate decide what work is compulsory and what might be useful if they have time.'],
      ['community', 'Welcome a new volunteer. Distinguish a safety requirement from your own advice.'],
      ['home', 'Offer a guest advice about using an appliance and explain one thing they need to do first.']
    ],
    comparison: [
      ['travel', 'Compare two ways to reach the same destination and recommend one for a family with small children.'],
      ['work', 'Compare two methods for tracking a task and recommend one for a small team.'],
      ['study', 'Compare two ways to prepare for an oral exam. Explain which works for you and why.'],
      ['community', 'Compare two venues for an event. Explain their strengths for different visitors.'],
      ['home', 'Compare two ways to make space in a small room and explain their trade-offs.']
    ],
    place: [
      ['travel', 'Guide a visitor from the main entrance of a station to a spot where you can meet.'],
      ['work', 'Explain where to find a spare charger in a busy office and describe nearby objects.'],
      ['study', 'Guide someone around a classroom that has been rearranged overnight.'],
      ['community', 'Help a visitor find an accessible entrance and the welcome desk at a community centre.'],
      ['home', 'Explain the positions of objects around a room to someone arranging it over the phone.']
    ],
    time: [
      ['travel', 'Tell a friend how the timing of your trip changes between weekdays and weekends.'],
      ['work', 'Give your team a short schedule with a day, a specific starting time and a longer period.'],
      ['study', 'Tell a study partner when three different course activities take place.'],
      ['community', 'Announce an event schedule for a particular date and describe which activities start when.'],
      ['home', 'Tell a relative when to visit and describe when different people will be home.']
    ],
    future: [
      ['travel', 'Talk through your plans for an upcoming trip and make a decision about an activity you just discovered.'],
      ['work', 'Tell your team what is already arranged for tomorrow and make one decision about a new request.'],
      ['study', 'Explain what you intend to study next week and decide how to handle a change to your exam timetable.'],
      ['community', 'Describe preparations already planned for a local event and decide how to handle a new request.'],
      ['home', 'Tell a friend what you have arranged for visitors and decide what to do about a new dietary request.']
    ],
    verbForms: [
      ['travel', 'Discuss the activities you enjoy on trips and one new activity you plan to try.'],
      ['work', 'Explain a task you avoid doing alone and something you want to learn.'],
      ['study', 'Talk about a study technique you have stopped using and one you hope to adopt.'],
      ['community', 'Describe an activity you are considering for a local group and what you hope it achieves.'],
      ['home', 'Discuss chores you enjoy, one you dislike and something you need to finish this week.']
    ],
    plans: [
      ['travel', 'A route you planned is unavailable. Explain your response and the next step.'],
      ['work', 'A team is falling behind on a small project. Explain what is happening and propose a response.'],
      ['study', 'Explain how you would recover from a setback on a group assignment.'],
      ['community', 'A service is busy and people have started waiting outside. Explain what you would do.'],
      ['home', 'Two commitments overlap this weekend. Explain your decision to someone affected.']
    ],
    experiences: [
      ['travel', 'Tell a friend about a memorable moment from a day away and explain what made it stand out.'],
      ['work', 'Tell a colleague about a recent moment that changed how you approach a task.'],
      ['study', 'Tell a classmate about a time when your first approach to a problem did not work.'],
      ['community', 'Share something that surprised you at a neighbourhood event.'],
      ['home', 'Retell a memorable moment from an ordinary day and explain why you remember it.']
    ],
    choices: [
      ['travel', 'Recommend one of two destinations to a friend with a tight budget. Explain your priorities.'],
      ['work', 'Recommend a small improvement to a service and explain how it would affect two groups.'],
      ['study', 'Recommend one of two ways to prepare a class presentation. Explain your reasoning.'],
      ['community', 'Propose a weekend activity that works for people with different needs. Justify your proposal.'],
      ['home', 'Settle a disagreement over how to spend a shared gift. Explain the compromise you would suggest.']
    ]
  };

  // Explicitly map the correction label. Unknown labels have no authored
  // elicitation pattern, so they are not represented as targeted exercises.
  const grammarFamilies = [
    ['past', /\b(?:past (?:simple|tense|continuous|perfect)|simple past|tense consistency|past narrative|narrative tenses?)\b/],
    ['duration', /\b(?:since and for|for and since|since vs for|for vs since|duration|present perfect continuous)\b/],
    ['perfect', /\b(?:present perfect|have you ever|already and yet)\b/],
    ['agreement', /\b(?:agreement|third person singular|present simple|simple present)\b/],
    ['articles', /\b(?:articles?|a an the|definite articles?|indefinite articles?)\b/],
    ['conditional', /\b(?:conditionals?|hypotheticals?|unreal past|wish clauses?)\b/],
    ['passive', /\bpassiv(?:e|es)\b/],
    ['reported', /\b(?:reported speech|indirect speech|backshift)\b/],
    ['questions', /\b(?:questions?|inversion|auxiliaries|auxiliary verbs?)\b/],
    ['order', /\b(?:word order|adverb position|adverb placement)\b/],
    ['plural', /\b(?:plurals?|countable|uncountable|quantifiers?|noun number|count nouns?)\b/],
    ['modal', /\b(?:modals?|obligation|permission|advice)\b/],
    ['comparison', /\b(?:comparisons?|comparatives?|superlatives?)\b/],
    ['place', /\b(?:prepositions? of (?:place|movement)|place prepositions?)\b/],
    ['time', /\b(?:prepositions? of time|time prepositions?)\b/],
    ['future', /\b(?:future|going to)\b/],
    ['verbForms', /\b(?:verb patterns?|gerunds?|infinitives?)\b/]
  ];

  const domains = {
    travel: /\b(?:trip|travel|tourism|train|hotel|station|airport|flights?|vacation|holiday|journey|abroad|commut\w+)\b/i,
    work: /\b(?:workplace|office|manager|colleague|shift|boss|work team|work|presentation|interview|client|customer|career|meeting)\b/i,
    study: /\b(?:study|school|college|course|exam|student|teacher|tutor|class|academic|university|assignment)\b/i,
    community: /\b(?:community|volunteer|neighbou?rhood|neighbou?r|resident|festival|fair|park|local event)\b/i,
    home: /\b(?:home|family|household|kitchen|chores?|flat|room|house|apartment|relatives?|parents?)\b/i
  };

  const levels = ['A1', 'A2', 'B1', 'B2', 'C1', 'C2'];
  const levelInstructions = [
    'Give one short detail.',
    'Give two short details.',
    'Explain one reason or result.',
    'Explain your reasoning and give a specific example.',
    'Add a qualification that matters to your listener.',
    'Anticipate a point your listener might question and explain how you would respond.'
  ];
  const vocabFamilies = [
    ['plans', /\b(?:delays?|deadline|schedule|plans?|progress|postpone|priority|setback|manage|time|arrange|cope)\b/i],
    ['choices', /\b(?:choice|choose|compare|options?|compromise|decision|agree|prefer|value|advantage|trade off)\b/i]
  ];
  const optionalTag = /^(?:optional(?: wording| improvement| alternative)?|style|stylistic(?: preference| improvement)?|naturalness|more natural(?: phrasing)?|word choice \(optional\))$/i;
  const optionalReason = /^(?:optional\b|both (?:are|versions are) correct\b|your (?:original|sentence|wording) (?:is|was) (?:also )?(?:correct|natural)\b)/i;
  const array = value => Array.isArray(value) ? value : [];
  const text = value => typeof value === 'string' ? value.trim() : '';
  const identifier = value => typeof value === 'number' && Number.isFinite(value) ? String(value) : text(value);
  const words = value => (text(value).toLowerCase().match(/[\p{L}\p{N}]+/gu) || []).join(' ');

  function termPattern(value, flexible = false) {
    const term = text(value).replace(/[.!?]+$/, '');
    if (!words(term)) return null;
    const body = flexible
      ? words(term).split(' ').join('[^\\p{L}\\p{N}]+')
      : term.replace(/[.*+?^${}()|[\]\\]/g, '\\$&').replace(/['’‘]/g, "['’‘]").replace(/\s+/g, '\\s+');
    return new RegExp('(?<![\\p{L}\\p{N}])' + body + '(?![\\p{L}\\p{N}])', 'giu');
  }

  function containsTerm(haystack, needle, flexible = false) {
    return !!termPattern(needle, flexible)?.test(haystack);
  }

  function learnerLines(session) {
    if (session.mode === 'geminiChat') return [];
    if (session.mode === 'live' || Array.isArray(session.turns)) {
      return array(session.turns).filter(turn => turn?.who === 'input').map(turn => text(turn.text)).filter(Boolean);
    }
    const line = text(session.caption) || text(session.ai?.transcript);
    return line ? [line] : [];
  }

  function contextKeys(source) {
    const description = [source?.prompt, source?.heading, source?.topic, source?.topicTitle, source?.esl23?.title]
      .map(text).join(' ');
    const normalized = words(description);
    const matchingContexts = Object.values(scenarios).flatMap(set =>
      set.filter(([, prompt]) => (' ' + normalized + ' ').includes(' ' + words(prompt) + ' '))
        .map(([domain]) => domain)
    );
    return [
      text(source?.contextId), text(source?.domain), ...matchingContexts,
      ...Object.keys(domains).filter(key => domains[key].test(description))
    ].filter(Boolean);
  }

  function grammarTargets(session, lines) {
    const sessionId = identifier(session.id);
    const dismissed = new Set(array(session.ai.dismissedCorrections).map(words).filter(Boolean));
    return array(session.ai.corrections).flatMap((fix, index) => {
      const said = text(fix?.said), better = text(fix?.better), tag = text(fix?.tag), why = text(fix?.why);
      if (!words(said) || !words(better) || words(said) === words(better) || dismissed.has(words(said))) return [];
      if (fix.kind === 'usage' || fix.optional === true || optionalTag.test(tag) || optionalReason.test(why)) return [];
      if (!lines.some(line => containsTerm(line, said))) return [];
      const matched = grammarFamilies.find(([, pattern]) => pattern.test(words(tag)))?.[0];
      if (!matched) return [];
      const family = matched === 'order' && (said.endsWith('?') || better.endsWith('?')) ? 'questions' : matched;
      return [{
        kind: 'grammar', family, level: session.level, avoid: contextKeys(session),
        source: {collection: 'corrections', sessionId, index},
        recognition: {prompt: 'Say the corrected version of this excerpt aloud.', quote: said},
        cue: tag, reveal: {answer: better, explanation: why}
      }];
    });
  }

  function vocabularyTarget(item, source, origin, lines) {
    const phrase = text(item.phrase);
    const key = words(phrase);
    if (!key || /^(?:none|n a|null|undefined|phrase|new expression)$/.test(key)) return null;
    const meaningful = value => {
      const remaining = words(value.replace(termPattern(phrase, true), ''));
      return remaining.split(' ').filter(Boolean).length >= 2;
    };
    const mask = value => value.replace(termPattern(phrase, true), '____');
    const example = text(item.example), improved = text(item.improved), meaning = text(item.meaning);
    const quoted = text(item.source);
    const context = [improved, example].find(value => containsTerm(value, phrase, true) && meaningful(value));
    const definition = meaningful(meaning) ? mask(meaning) : '';
    const quote = quoted && lines.some(line => containsTerm(line, quoted)) && !containsTerm(quoted, phrase, true) ? quoted : '';
    if (!context && !definition && !quote) return null;
    const recognition = context
      ? {prompt: 'Say this example with the missing expression.', quote: mask(context)}
      : definition
        ? {prompt: 'Recall the expression that fits this meaning.', quote: definition}
        : {prompt: 'Recall the expression suggested for this excerpt.', quote};
    const family = vocabFamilies.find(([, pattern]) => pattern.test([meaning, quoted, phrase].join(' ')))?.[0] || 'experiences';
    return {
      kind: 'vocabulary', family, level: origin.level, avoid: contextKeys(origin), source,
      recognition, cue: context ? definition : '',
      reveal: {
        answer: phrase,
        example: context || '',
        explanation: text(item.usage) || text(item.usageNote),
        ...(quote ? {learnerQuote: quote} : {})
      }
    };
  }

  function candidates(options) {
    const sessions = array(options.sessions);
    const byId = new Map(sessions.filter(session => identifier(session?.id)).map(session => [identifier(session.id), session]));
    const fromReports = sessions.flatMap(session => {
      const sessionId = identifier(session?.id);
      const ai = session?.ai;
      if (!sessionId || !ai || ai.usable === false || session.flagged || session.mode === 'shadow' || ai.shadow) return [];
      const lines = learnerLines(session);
      const corrections = options.kind === 'vocabulary' ? [] : grammarTargets(session, lines);
      if (options.kind === 'grammar') return corrections;
      const vocabulary = array(ai.phrases).map((entry, index) => vocabularyTarget({
        ...array(ai.phraseDetails)[index],
        ...(typeof entry === 'string' ? {phrase: entry} : entry),
        example: text(entry?.example) || array(ai.examples)[index]
      }, {collection: 'phrases', sessionId, index}, session, lines)).filter(Boolean);
      return [...corrections, ...vocabulary];
    });
    const fromDeck = options.kind === 'grammar' ? [] : array(options.deck).flatMap(item => {
      const key = identifier(item?.key);
      const sessionId = identifier(item?.sessionId);
      const session = byId.get(sessionId);
      if (!key || session?.flagged) return [];
      const source = {collection: 'deck', key, ...(sessionId ? {sessionId} : {})};
      const target = vocabularyTarget(item, source, {...session, ...item}, session ? learnerLines(session) : []);
      return target ? [target] : [];
    });
    return [...fromReports, ...fromDeck];
  }

  function sourceMatches(source, filter) {
    // A source returned by this module can be passed back to keep the same
    // report index or deck key even when the caller uses a reordered list.
    return ['collection', 'sessionId', 'index', 'key'].every(field =>
      filter[field] === undefined || filter[field] === source[field]);
  }

  function changedWording(quote, answer) {
    const original = words(quote).split(' '), replacement = words(answer).split(' ');
    while (original.length && replacement.length && original[0] === replacement[0]) {
      original.shift();
      replacement.shift();
    }
    while (original.length && replacement.length && original[original.length - 1] === replacement[replacement.length - 1]) {
      original.pop();
      replacement.pop();
    }
    return replacement.join(' ');
  }

  function contextSet(contexts) {
    return new Set(array(contexts).flatMap(context => {
      const id = typeof context === 'string' ? context : text(context?.id);
      const domain = typeof context === 'string' ? context.split('-').pop() : text(context?.domain);
      return [id, Object.prototype.hasOwnProperty.call(domains, domain) ? domain : ''].filter(Boolean);
    }));
  }

  function makeExercise(target, options) {
    const level = levels.includes(options.level) ? options.level : levels.includes(target.level) ? target.level : 'B1';
    const instruction = levelInstructions[levels.indexOf(level)];
    const excluded = contextSet([...target.avoid, ...array(options.usedContexts)]);
    const protectedTerms = [target.reveal.answer, target.recognition.quote];
    if (target.kind === 'grammar') {
      const changed = changedWording(target.recognition.quote, target.reveal.answer);
      // A function word appearing incidentally in a question is not a model
      // answer. Filter distinctive replacement wording and complete answers.
      if (changed.length > 3 && !/^(?:have|were|will|does|been|would|could|should|must|might|shall|that|than|this|with|from|there|these|those)$/.test(changed))
        protectedTerms.push(changed);
    }
    const scenes = scenarios[target.family].map(([domain, scenario]) => ({
      id: target.family + '-' + domain, domain, prompt: scenario + ' ' + instruction
    })).filter(scene => !excluded.has(scene.id) && !excluded.has(scene.domain) &&
      !protectedTerms.some(term => containsTerm(scene.prompt, term, true)));
    if (scenes.length < 3) return null;
    const [retrieval, production, ...delayed] = scenes;
    return {
      kind: target.kind, source: {...target.source}, level,
      recognition: {...target.recognition},
      retrieval: {
        ...retrieval,
        prompt: (target.kind === 'grammar'
          ? 'Recall the language point you just practised. '
          : 'Recall the expression you just practised and use it if it fits. ') + retrieval.prompt
      },
      production,
      // The caller controls timing and records context IDs after an attempt.
      delayed: delayed.slice(0, 2),
      hints: target.cue ? {retrieval: target.cue} : {},
      reveal: {...target.reveal}
    };
  }

  /**
   * Select one exercise from saved reports and/or profile().deck rows.
   * Options: { sessions, deck, kind, level, source, usedContexts }.
   * kind is "grammar" or "vocabulary"; omit to consider both. Sessions use
   * caller order. source may specify collection, sessionId, index or key.
   * usedContexts accepts prior IDs, domain strings or {id, domain} objects.
   * Returns null if there is no eligible target with distinct contexts.
   * Only render production/delayed prompt fields for unassisted speaking.
   * Reveal and optional retrieval hint are separately disclosed by the caller.
   */
  function selectExercise(options = {}) {
    if (!options || typeof options !== 'object') return null;
    if (options.source != null && (typeof options.source !== 'object' || Array.isArray(options.source))) return null;
    if (options.kind !== undefined && !['grammar', 'vocabulary'].includes(options.kind)) return null;
    for (const candidate of candidates(options)) {
      if (options.source && !sourceMatches(candidate.source, options.source)) continue;
      const exercise = makeExercise(candidate, options);
      if (exercise) return exercise;
    }
    return null;
  }

  // Advanced paths are original open-ended role plays. Criteria guide
  // reflection. They are not scoring rules or a proficiency estimate.
  const advancedPaths = [
    {
      id: 'interview', title: 'Job interview', focus: 'Translate experience into evidence of your own contribution.',
      stages: [
        {
          title: 'Tell the story of a decision', seconds: 75,
          prompt: 'An interviewer asks about a time you had to decide with incomplete information. Describe your options, your own action and what happened.',
          followUps: ['Which part of the decision was yours?', 'What information would you seek first today?'],
          criteria: ['Name two plausible options.', 'Connect your action to an observable outcome.']
        },
        {
          title: 'Explain a difficult feedback conversation', seconds: 90,
          prompt: 'Describe feedback that changed how you worked. Explain how you responded initially, what you changed and how you checked the result.',
          followUps: ['What evidence showed that your change helped?', 'What part of the feedback did you question?'],
          criteria: ['Distinguish the feedback from your interpretation.', 'Give a before-and-after example.']
        },
        {
          title: 'Handle a follow-up challenge', seconds: 120,
          prompt: 'The interviewer doubts whether your example transfers to a small team with fewer resources. Adapt your approach and explain what you would test in the first week.',
          followUps: ['What could you learn without extra budget?', 'What evidence would make you abandon your first plan?'],
          criteria: ['Acknowledge a genuine constraint.', 'State a feasible action and a sign that it worked.']
        }
      ]
    },
    {
      id: 'workplace', title: 'Workplace decisions', focus: 'Explain trade-offs and negotiate ownership under constraints.',
      stages: [
        {
          title: 'Report a project risk', seconds: 75,
          prompt: 'Your team may miss a deadline because a supplier is late. Brief your lead on what you know, what remains uncertain and the next decision.',
          followUps: ['How soon can you confirm the supplier’s estimate?', 'What work can continue today?'],
          criteria: ['Separate known facts from assumptions.', 'Name a decision with a time limit.']
        },
        {
          title: 'Negotiate a reduced scope', seconds: 90,
          prompt: 'A partner wants the whole project delivered on the original date. Propose a smaller first release and explain how you would respond to their objections.',
          followUps: ['Which part would you keep if capacity fell again?', 'What can you offer the partner in return?'],
          criteria: ['Describe one meaningful trade-off.', 'Tie your proposal to a concern the partner would have.']
        },
        {
          title: 'Lead an incident debrief', seconds: 120,
          prompt: 'A rushed handover led to an avoidable error. Lead a short debrief with people who disagree about the cause. Propose one change and assign a next step without blaming anyone.',
          followUps: ['How would you invite a quieter team member to contribute?', 'How would you know whether the change reduced errors?'],
          criteria: ['Describe contributing factors without personal blame.', 'Give the next action an owner and a way to check it.']
        }
      ]
    },
    {
      id: 'academic', title: 'Academic discussion', focus: 'Explain evidence, limitations and a way to test competing accounts.',
      stages: [
        {
          title: 'Explain an observation', seconds: 75,
          prompt: 'A class survey found that students who joined a study group submitted more assignments. Explain the finding to someone who missed class.',
          followUps: ['What does the survey actually measure?', 'What question would you ask before trusting the comparison?'],
          criteria: ['State the observed relationship accurately.', 'Give one limit on what can be concluded.']
        },
        {
          title: 'Defend a research design', seconds: 90,
          prompt: 'Design a follow-up study that distinguishes the effect of study groups from differences in motivation. Explain your design to a tutor.',
          followUps: ['How would you recruit the groups?', 'What would you record before the study begins?'],
          criteria: ['Name a competing explanation.', 'Describe a comparison that addresses it.']
        },
        {
          title: 'Interpret mixed results', seconds: 120,
          prompt: 'Your follow-up found higher submission rates but no difference in exam results. Present a balanced interpretation to a seminar and propose one test that could distinguish two explanations.',
          followUps: ['What result would favor your second explanation?', 'How would you revise the claim in the seminar summary?'],
          criteria: ['Keep both findings visible in the interpretation.', 'Explain how the proposed test separates the explanations.']
        }
      ]
    },
    {
      id: 'debate', title: 'Debate and rebuttal', focus: 'Defend a position while engaging fairly with different priorities.',
      stages: [
        {
          title: 'Make a bounded argument', seconds: 75,
          prompt: 'A town is considering longer library hours by reducing opening elsewhere in the week. Take a position and explain who would benefit and who might lose access.',
          followUps: ['Which group does your plan serve least well?', 'What local fact would you want to verify?'],
          criteria: ['Make a specific claim.', 'Identify who bears a concrete cost.']
        },
        {
          title: 'Respond to a strong objection', seconds: 90,
          prompt: 'Your opponent argues that the change would hurt people who rely on daytime access. Restate their strongest point fairly, then respond with evidence you would seek or a change to the proposal.',
          followUps: ['What part of their argument do you accept?', 'What fact would alter your recommendation?'],
          criteria: ['Present the objection in terms an opponent might accept.', 'Address the objection directly.']
        },
        {
          title: 'Argue the other side', seconds: 120,
          prompt: 'Switch positions. Make the best case for your opponent, then suggest a time-limited trial with a condition for continuing it.',
          followUps: ['How would you measure access for different groups?', 'How should the council decide if the numbers conflict?'],
          criteria: ['Give the opposing position a substantive argument.', 'State what the trial needs to demonstrate.']
        }
      ]
    },
    {
      id: 'storytelling', title: 'Storytelling', focus: 'Build a clear sequence, a turning point and a meaningful ending.',
      stages: [
        {
          title: 'Find the turning point', seconds: 75,
          prompt: 'Tell a story about a parcel delivered to the wrong address. Begin close to the moment of discovery and explain why it mattered to the person waiting.',
          followUps: ['What detail places the listener in the scene?', 'What changed once the mistake was discovered?'],
          criteria: ['Establish whose goal was interrupted.', 'Make the turning point recognizable.']
        },
        {
          title: 'Retell from another viewpoint', seconds: 90,
          prompt: 'Tell the parcel story from the viewpoint of the person who received it by mistake. Give that person a plausible goal and let their choices shape the ending.',
          followUps: ['What information can this character plausibly know?', 'What would the original speaker and this character remember differently?'],
          criteria: ['Keep a consistent viewpoint.', 'Connect a character choice to a later consequence.']
        },
        {
          title: 'Adapt the story for a listener', seconds: 120,
          prompt: 'Tell a new story about an everyday misunderstanding. First tell it to a friend. Retell the crucial moment for an audience who needs enough background to understand the stakes.',
          followUps: ['Which details changed because of the audience?', 'Where could you pause to give a listener time to follow?'],
          criteria: ['Preserve the event sequence across both versions.', 'Give each audience the context it needs.']
        }
      ]
    },
    {
      id: 'register', title: 'Formal and informal register', focus: 'Adapt requests and explanations to relationship and responsibility.',
      stages: [
        {
          title: 'Make the same request twice', seconds: 75,
          prompt: 'You need to move a planned meeting by one day. Ask a close friend, then an organisation that requires an appointment. Keep the same reason and proposed date.',
          followUps: ['How did you open each request?', 'Which details did each listener need to reply?'],
          criteria: ['Keep the underlying request consistent.', 'Adapt directness and courtesy to each relationship.']
        },
        {
          title: 'Communicate unwelcome news', seconds: 90,
          prompt: 'A shared room is temporarily unavailable. Explain the change to a teammate and then to the visitors who reserved it. Give the same facts and adapt the remedy for each audience.',
          followUps: ['Which audience needs you to take responsibility explicitly?', 'What can you offer without making a promise you cannot keep?'],
          criteria: ['State the practical impact clearly.', 'Offer a credible next step in an appropriate tone.']
        },
        {
          title: 'Handle a shift in formality', seconds: 120,
          prompt: 'You are talking casually with a coworker about a missed deadline when a client joins. Continue the discussion, acknowledge the client’s concern and ask for a decision about the revised schedule.',
          followUps: ['How would you answer an accusatory question professionally?', 'How can you signal a change of audience without interrupting the conversation?'],
          criteria: ['Change register smoothly while preserving the facts.', 'Close with a specific request the client can answer.']
        }
      ]
    },
    {
      id: 'negotiation', title: 'Negotiation and persuasion', focus: 'Persuade with clear trade-offs, handle disagreement and reach a workable compromise.',
      stages: [
        {
          title: 'Pitch a practical change', seconds: 75,
          prompt: 'You want your team or community group to adopt a new schedule. State your proposal concisely, give two supporting examples and name one cost honestly.',
          followUps: ['Which group benefits least from your proposal?', 'What single detail would persuade a reluctant listener?'],
          criteria: ['State a concrete recommendation early.', 'Support it with a specific example rather than general claims.']
        },
        {
          title: 'Handle realistic disagreement', seconds: 90,
          prompt: 'The other side rejects your first offer because of budget and time constraints. Acknowledge their main objection, propose a phased trial and explain what you can concede.',
          followUps: ['What is your fallback if they still say no?', 'How would you verify the trial is working?'],
          criteria: ['Restate the other side’s concern accurately.', 'Offer a conditional concession tied to a shared goal.']
        },
        {
          title: 'Resolve an unexpected complication', seconds: 120,
          prompt: 'Just before signing off, a key supplier withdraws and cuts your capacity in half. Renegotiate priorities on the spot without losing trust.',
          followUps: ['What stays non-negotiable despite the setback?', 'How do you keep the other party committed to the new timeline?'],
          criteria: ['Adapt the plan calmly under new constraints.', 'Close with a clear, mutually acceptable next step.']
        }
      ]
    },
    {
      id: 'paraphrase', title: 'Paraphrasing and concise explanations', focus: 'Explain ideas clearly without specialized vocabulary and structure concise answers.',
      stages: [
        {
          title: 'Speak around a missing word', seconds: 60,
          prompt: 'Explain how a familiar device or service works to a newcomer without using technical jargon. If you cannot recall a word, describe its function or give an everyday comparison.',
          followUps: ['How would you shorten that explanation to two sentences?', 'Which comparison made the idea clearest?'],
          criteria: ['Avoid stalling when a word is missing.', 'Use function, contrast or an example to stay fluent.']
        },
        {
          title: 'Give a structured concise brief', seconds: 75,
          prompt: 'Summarise a recent decision or problem in three clear parts: the situation, the main trade-off and your recommendation. Keep every sentence focused.',
          followUps: ['What detail did you leave out on purpose?', 'How would you expand point two if asked?'],
          criteria: ['Use clear signposting between the three parts.', 'Finish with a direct recommendation.']
        },
        {
          title: 'Clarify a misunderstanding', seconds: 90,
          prompt: 'A listener misunderstood your earlier explanation and repeated back the wrong conclusion. Rephrase your point concisely without sounding defensive.',
          followUps: ['What wording caused the confusion?', 'How do you check that you are now aligned?'],
          criteria: ['Clarify the difference politely and concretely.', 'Confirm shared understanding in one short question.']
        }
      ]
    },
    {
      id: 'nuance', title: 'Uncertainty, nuance and diplomacy', focus: 'Qualify claims accurately, express uncertainty and disagree diplomatically.',
      stages: [
        {
          title: 'Express bounded uncertainty', seconds: 75,
          prompt: 'You are asked to forecast the outcome of a new policy with incomplete data. Separate what is confirmed, what seems likely and what remains unknown.',
          followUps: ['What evidence would change your view?', 'Why is overconfidence risky here?'],
          criteria: ['Use hedging language accurately without sounding vague.', 'Distinguish evidence from speculation.']
        },
        {
          title: 'Disagree diplomatically', seconds: 90,
          prompt: 'A senior colleague suggests a shortcut that could create long-term problems. Validate their urgency, explain the hidden risk tactfully and propose a safer middle ground.',
          followUps: ['How would you respond if they insist on speed?', 'Which phrase softened the disagreement while keeping the warning clear?'],
          criteria: ['Preserve respect while keeping the core risk unmistakable.', 'Offer a constructive alternative.']
        },
        {
          title: 'Balance competing values under pressure', seconds: 120,
          prompt: 'A sudden change forces a choice between speed, fairness and cost. Explain the nuance to two stakeholders who care about different priorities.',
          followUps: ['Which trade-off is hardest to justify?', 'What condition would trigger a review later?'],
          criteria: ['Acknowledge both perspectives fairly.', 'Frame a nuanced decision with explicit boundaries.']
        }
      ]
    }
  ];

  const spontaneousBank14 = {
    A1: ['Describe your favourite room and why you like it.', 'Tell a friend what you did last weekend in four clear sentences.', 'Explain how to make a simple meal without looking at notes.'],
    A2: ['Your bus is late and you will miss a dinner. Explain what happened and suggest a new plan.', 'Compare two places you enjoy visiting and say which is better for a quiet afternoon.', 'Describe an object you use every day without naming it directly.'],
    B1: ['A friend disagrees with your choice of holiday destination. Give two reasons and a concrete example.', 'Tell a short story about a small mistake that taught you something useful.', 'Explain a rule from your workplace or school to someone who has never heard of it.'],
    B2: ['A colleague challenges your priority list after an unexpected delay. Defend your top choice diplomatically.', 'Explain a complex habit or tool in 45 seconds using plain everyday words.', 'Weigh the trade-offs of working remotely versus in person, then qualify your conclusion.'],
    C1: ['Concede a strong objection to a policy you favour, then reframe why a limited trial still makes sense.', 'Negotiate a reduced scope on the spot after a key resource drops out unexpectedly.', 'Explain an uncertain forecast to a sceptical manager without overstating the evidence.'],
    C2: ['Reconcile two competing principles in a high-stakes decision while addressing an unexpected complication.', 'Reframe an apparent contradiction in your earlier position with precision and diplomacy.', 'Persuade a divided audience to endorse a provisional compromise under time pressure.']
  };

  function spontaneousPrompt14(level = 'B1', seed = 0) {
    const lvl = Object.prototype.hasOwnProperty.call(spontaneousBank14, level) ? level : 'B1';
    const list = spontaneousBank14[lvl];
    const idx = Math.abs(Math.floor(Number(seed) || 0)) % list.length;
    return { level: lvl, prep: 0, seconds: lvl === 'A1' || lvl === 'A2' ? 45 : 75, prompt: list[idx] };
  }

  /**
   * Choose a future attempt from exercise.delayed. Pass previously attempted
   * contexts as IDs, domains or {id, domain} objects. Returns null once the
   * prepared contexts are exhausted. The caller owns dates and scheduling.
   */
  function nextDelayed(exercise, usedContexts = []) {
    const used = contextSet(usedContexts);
    const scene = array(exercise?.delayed).find(item => item?.id && item.domain && typeof item.prompt === 'string' &&
      !used.has(item.id) && !used.has(item.domain));
    return scene ? {...scene} : null;
  }

  function clonePath(path) {
    return {
      ...path,
      stages: path.stages.map(stage => ({
        ...stage, followUps: [...stage.followUps], criteria: [...stage.criteria]
      }))
    };
  }

  /** Original paths, each with three progressive speaking stages. */
  function listAdvancedPaths() {
    return advancedPaths.map(clonePath);
  }

  /** A single independent copy of an advanced path, or null for an unknown ID. */
  function getAdvancedPath(id) {
    const path = advancedPaths.find(item => item.id === id);
    return path ? clonePath(path) : null;
  }

  const api = Object.freeze({selectExercise, nextDelayed, listAdvancedPaths, getAdvancedPath, spontaneousPrompt14});
  if (typeof module === 'object' && module.exports) module.exports = api;
  else globalThis.SpeakingTransfer = api;
})();
