// Snapshot of CMUdict loaded on demand by zipadictionary.js. Binary search keeps lookup local.
let zipaDictPromise=null;
function loadZipaDictionary(onReady){
  if(typeof zipaDictionaryRows!=="undefined"){
    if(typeof onReady==="function")onReady(true);
    return Promise.resolve(true);
  }
  if(typeof document==="undefined"||typeof document.createElement!=="function"){
    if(typeof onReady==="function")onReady(false);
    return Promise.resolve(false);
  }
  if(!zipaDictPromise){
    zipaDictPromise=new Promise(resolve=>{
      const existing=document.querySelector?.('script[src="zipadictionary.js"]');
      if(existing&&existing.dataset?.failed!=="true"){
        existing.addEventListener("load",()=>resolve(typeof zipaDictionaryRows!=="undefined"),{once:true});
        existing.addEventListener("error",()=>{existing.dataset.failed="true";zipaDictPromise=null;resolve(false);},{once:true});
        return;
      }
      const el=document.createElement("script");
      el.src="zipadictionary.js";
      el.async=true;
      el.onload=()=>resolve(typeof zipaDictionaryRows!=="undefined");
      el.onerror=()=>{el.remove?.();zipaDictPromise=null;resolve(false);};
      (document.head||document.documentElement||document.body).appendChild(el);
    });
  }
  if(typeof onReady==="function")zipaDictPromise.then(onReady);
  return zipaDictPromise;
}
function zipaPronunciations(word) {
  if (typeof zipaDictionaryRows === "undefined") { loadZipaDictionary(); return null; }
  let lo = 0, hi = zipaDictionaryRows.length - 1;
  while (lo <= hi) {
    const mid = (lo + hi) >>> 1;
    const row = zipaDictionaryRows[mid], split = row.indexOf(" ");
    const entry = row.slice(0, split);
    if (entry === word) {
      const [stress, pronunciations] = row.slice(split + 1).split(":");
      return {stress:Number(stress) || null, variants:pronunciations.split(",").map(p => p.split("."))};
    }
    if (entry < word) lo = mid + 1;
    else hi = mid - 1;
  }
  return null;
}

const zipaTips = {
  θ:"Let air flow over the tongue tip between your teeth.", ð:"Rest the tongue tip between your teeth and add voice.",
  ɹ:"Draw the tongue slightly back and leave space above its tip.", l:"Touch the ridge behind the upper teeth and let air pass at the sides.",
  s:"Guide a narrow stream of air toward your front teeth.", z:"Guide air toward the front teeth while voicing.",
  ʃ:"Round the lips slightly and let air brush past the raised tongue.", ʒ:"Round the lips slightly and add voice as the air flows.",
  tʃ:"Start with the air stopped, then release into a sh sound.", dʒ:"Start with the air stopped, then release into a voiced buzz.",
  f:"Touch the upper teeth lightly to the lower lip and blow.", v:"Brush the upper teeth against the lower lip while voicing.",
  w:"Round the lips, then open them into the next sound.", j:"Raise the middle of your tongue and glide into the vowel.",
  m:"Close the lips gently and hum.", n:"Touch the ridge behind the upper teeth and hum.", ŋ:"Lift the back of your tongue and hum.",
  p:"Close your lips and release them together.", b:"Close the lips gently and voice the release.",
  t:"Tap the ridge behind your upper teeth to stop the airflow.", d:"Place the tongue tip on the ridge behind the teeth and release.",
  k:"Lift the back of the tongue to stop the air, then release.", ɡ:"Close the airflow with the back of your tongue, then release into voice.",
  h:"Breathe out gently with your mouth shaped for the next vowel.",
  i:"Raise the front of the tongue close to the roof of your mouth.", ɪ:"Relax the tongue slightly below the high front position.",
  æ:"Open your jaw and keep the tongue forward.", ɛ:"Keep the tongue forward and your jaw partly open.",
  ɔ:"Round the lips slightly with your tongue toward the back.", ɑ:"Open your jaw and relax the tongue low in the mouth.",
  ə:"Relax your jaw and tongue for a light central vowel.", ʌ:"Let your tongue rest near the middle and open your jaw slightly.",
  ɝ:"Hold the tongue slightly back with space beneath its tip.", ɚ:"Relax into a short vowel with the tongue slightly drawn back.",
  ʊ:"Round the lips loosely and relax the back of your tongue.", u:"Bring the lips forward into a small rounded opening.",
  aɪ:"Start with an open jaw and glide toward a high front vowel.", aʊ:"Start open, then draw the lips together into a rounded shape.",
  eɪ:"Start with the jaw partly open and raise the front of your tongue.", oʊ:"Start rounded and narrow your lip opening as you glide.",
  ɔɪ:"Start with rounded lips, then move the tongue up and forward."
};

// Approximate dictionary boundaries. Use phones for alignment and hints only for display.
const syllableVowels21 = {
  'ə':'uh','ʌ':'uh','ɑ':'ah','ɔ':'aw','æ':'a','ɛ':'eh','ɪ':'ih','i':'ee',
  'ʊ':'u','u':'oo','ɚ':'er','ɝ':'ur','aɪ':'eye','aʊ':'ow','eɪ':'ay','oʊ':'oh','ɔɪ':'oy'
};
const syllableSounds21 = {
  ...syllableVowels21,'ɹ':'r','ɡ':'g','j':'y','ʃ':'sh','ʒ':'zh','tʃ':'ch','dʒ':'j',
  'ŋ':'ng','θ':'th','ð':'dh'
};
// Longest plausible English onset between vowel nuclei. Keep /ŋ/ in the coda.
const syllableOnsets21 = new Set((
  'pl pr bl br tr dr kl kr gl gr fl fr thr shr sk sl sm sn sp st sw tw dw kw gw '+
  'py by ty dy ky gy fy vy hy my ny ly sy zy sky spy sty skw skr skl spl spr str shw'
).split(' '));
function syllableGuide21(word, variant=0) {
  const entry=zipaPronunciations(word.toLowerCase().replace(/’/g,"'"));
  const phones=entry?.variants[variant];
  if(!phones)return null;
  const nuclei=[];
  phones.forEach((p,i)=>{if(syllableVowels21[p])nuclei.push(i)});
  if(!nuclei.length)return null;
  const starts=[0];
  for(let i=1;i<nuclei.length;i++){
    const prev=nuclei[i-1],next=nuclei[i];
    let cut=next;
    if(next>prev+1&&phones[next-1]!=='ŋ')cut--;
    for(let n=2;n<=3&&next-n>prev;n++){
      const cluster=phones.slice(next-n,next).map(p=>syllableSounds21[p]||p).join('');
      if(syllableOnsets21.has(cluster))cut=next-n;
    }
    // In American English, a postvocalic r stays with the preceding vowel before a consonant.
    if(cut<next-1&&phones[cut]==='ɹ')cut++;
    starts.push(cut);
  }
  return nuclei.map((v,i)=>{
    const s0=starts[i],s1=i+1<starts.length?starts[i+1]:phones.length;
    const part=phones.slice(s0,s1);
    const strong=nuclei.length>1&&entry.stress===i+1;
    let hint=part.map(p=>syllableSounds21[p]||p).join('');
    if(phones[v]==='ɪ'&&v<s0+part.length-1)hint=hint.replace('ih','i');
    if(phones[v]==='ɔ'&&phones[v+1]==='ɹ'&&part.includes('ɹ'))hint=hint.replace('awr','or');
    if(phones[v]==='aɪ'&&v>s0)hint=hint.replace('eye','y');
    return {index:i,hint:strong?hint.toUpperCase():hint,strong,ipa:part.join(''),phones:part,startPhone:s0,endPhone:s1,tip:zipaTips[phones[v]]||''};
  });
}

function zipaPhones(ipa) {
  const cleaned = ipa.normalize("NFD").replace(/[\s▁ˈˌːˑʰ̴̪̥̺̃̚͜͡]/gu,"")
    .replace(/g/g,"ɡ").replace(/ɫ/g,"l").replace(/[ɻr]/g,"ɹ")
    .replace(/ə˞/g,"ɚ").replace(/ɜ˞/g,"ɝ").replace(/([ɑæʌɔaɛeɪioʊu])˞/gu,"$1ɹ").replace(/˞/gu,"").replace(/əʊ/g,"oʊ")
    .replace(/([ptk])h(?=[ɑæʌɔaɛɝeɪioʊuəɚɹlwj])/gu,"$1")
    .replace(/(ɔɪ|aɪ|eɪ)j/gu,"$1").replace(/(oʊ|aʊ)w/gu,"$1");
  return cleaned.match(/tʃ|dʒ|aɪ|aʊ|eɪ|oʊ|ɔɪ|./gu) || [];
}

// Offline practice estimates (0-100) built from ZIPA confidence and how closely
// a heard sound resembles the expected sound. Never official CEFR/exam scores.
const zipaConfusionPairs = [
  ["θ","ð",0.72],["θ","t",0.48],["θ","s",0.4],["θ","f",0.35],["ð","d",0.48],["ð","z",0.4],["ð","v",0.35],
  ["t","d",0.6],["t","ʈ",0.8],["d","ɖ",0.8],["p","b",0.6],["k","ɡ",0.6],["f","v",0.6],["s","z",0.6],["ʃ","ʒ",0.6],["tʃ","dʒ",0.6],
  ["s","ʃ",0.45],["z","ʒ",0.45],["tʃ","ʃ",0.4],["dʒ","ʒ",0.4],["t","tʃ",0.35],["d","dʒ",0.35],
  ["l","ɹ",0.5],["ɹ","ɾ",0.75],["w","v",0.62],["w","u",0.3],["j","i",0.32],["m","n",0.35],["n","ŋ",0.42],["m","ŋ",0.25],
  ["n","l",0.28],["ɹ","ɚ",0.38],["ɹ","ɝ",0.38],
  ["i","ɪ",0.68],["u","ʊ",0.68],["ɛ","æ",0.62],["ɛ","e",0.58],["ɛ","ɪ",0.45],["æ","ɑ",0.58],["ɑ","ɔ",0.55],["ɔ","ɒ",0.85],["ɑ","ʌ",0.5],
  ["ɔ","oʊ",0.5],["oʊ","o",0.72],["oʊ","u",0.42],["ʌ","ə",0.55],["ə","ɪ",0.75],["ə","ɚ",0.4],["ɚ","ɝ",0.55],
  ["eɪ","e",0.7],["eɪ","ɛ",0.48],["eɪ","æ",0.38],["aɪ","æ",0.35],["aɪ","ɑ",0.32],["aʊ","ɑ",0.38],["ɔɪ","ɔ",0.42],
  ["aɪ","eɪ",0.3],["i","eɪ",0.3],["i","j",0.3]
];
const zipaConfusionMap = new Map();
for (const [a, b, value] of zipaConfusionPairs) {
  zipaConfusionMap.set(a + "\u0000" + b, value);
  zipaConfusionMap.set(b + "\u0000" + a, value);
}
function zipaEquivPhone(phone) {
  return phone === "ɝ" ? "ɚ" : phone === "ʌ" ? "ə" : phone;
}
function zipaSamePhone(expected, heard) {
  return !!expected && !!heard && (expected === heard || zipaEquivPhone(expected) === zipaEquivPhone(heard));
}
function zipaSimilarity(expected, heard) {
  if (!expected || !heard) return 0;
  if (zipaSamePhone(expected, heard)) return 1;
  return zipaConfusionMap.get(expected + "\u0000" + heard) ?? 0.05;
}

// Persist dictionary coordinates only. Never send a spelling hint through the word dictionary.
function zipaSyllableTarget(word, key) {
  if (typeof key !== "string" || !/^\d{1,3}:\d{1,3}$/.test(key)) return null;
  const [variant, index] = key.split(":").map(Number);
  return syllableGuide21(word, variant)?.[index] || null;
}
function alignZipa(text, ipa, syllableKey) {
  const labels = String(text || "").replace(/’/g,"'").match(/[\p{L}\p{N}]+(?:'[\p{L}\p{N}]+)*/gu) || [];
  const words = labels.map(word => ({word, status:"uncertain", stress:null, phones:[]}));
  const uncertain = reason => {
    words.forEach(word => {word.reason = reason;});
    return {words, status:"uncertain"};
  };
  if (words.length > 100) return uncertain("Reference exceeds alignment window");
  const dictionary = labels.map(word => zipaPronunciations(word.toLowerCase()));
  if (syllableKey != null) {
    const part = labels.length === 1 && zipaSyllableTarget(labels[0], syllableKey);
    if (!part) return uncertain("Syllable reference unavailable");
    dictionary[0] = {stress:null, variants:[part.phones]};
    words[0].isolatedPart = part;
  }
  words.forEach((word,i) => { word.stress = dictionary[i]?.stress || null; });
  if (!words.length || typeof ipa !== "string" || !ipa.trim()) return uncertain("No aligned speech");
  if (ipa.length > 1200) return uncertain("Recording exceeds alignment window");
  const heard = zipaPhones(ipa);
  if (!heard.length || dictionary.every(entry => !entry)) return uncertain("Reference pronunciation unavailable");
  // Every variant branches from the same preceding word boundary. Use phonetic
  // substitution cost so accented sounds stay aligned to their target phone.
  const subCost = (expected, actual) => zipaSamePhone(expected, actual) ? 0
    : !expected || !actual ? 1
    : Math.round((1 - 0.65 * zipaSimilarity(expected, actual)) * 1000) / 1000;
  const step = (prev, word, expected, actual, extraCost) => ({
    cost:prev.cost + (extraCost !== undefined ? extraCost : subCost(expected, actual)), prev, word, expected, actual
  });
  let boundary = [{cost:0}];
  for (const phone of heard) boundary.push(step(boundary[boundary.length-1],0,"",phone));
  dictionary.forEach((entry, word) => {
    if (!entry) {
      // Allow out-of-dictionary words to absorb heard phones without aborting known words.
      const merged = [boundary[0]];
      for (let i=1; i<=heard.length; i++) {
        const skip = step(merged[i-1], word, "", heard[i-1], 0.45);
        merged.push(boundary[i].cost <= skip.cost ? boundary[i] : skip);
      }
      boundary = merged;
      return;
    }
    const merged = [];
    for (const variant of entry.variants) {
      let row = boundary;
      for (const phone of variant) {
        const next = [step(row[0], word, phone, "")];
        for (let i=1; i<=heard.length; i++) {
          const actual = heard[i-1];
          let best = step(row[i-1], word, phone, actual);
          if (row[i].cost + 1 < best.cost) best = step(row[i],word,phone,"");
          if (next[i-1].cost + 1 < best.cost) best = step(next[i-1],word,"",actual);
          next.push(best);
        }
        row = next;
      }
      row.forEach((path,i) => { if (!merged[i] || path.cost < merged[i].cost) merged[i] = path; });
    }
    boundary = merged;
  });
  const end = boundary[heard.length];
  let count = 0, totalCredit = 0;
  for (let node=end; node.prev; node=node.prev) {
    if (!dictionary[node.word]) continue;
    const {expected, actual} = node;
    const kind = zipaSamePhone(expected, actual) ? "match" : !actual ? "omission" : !expected ? "insertion" : "substitution";
    const credit = kind === "match" ? 1 : kind === "substitution" ? zipaSimilarity(expected, actual) : 0;
    totalCredit += credit;
    words[node.word].phones.unshift({expected, heard:actual, kind, status:kind === "match" ? "match":"practice", tip:""});
    count++;
  }
  // Model-aware cleanup 1: drop CTC frame-split duplicate insertions (e.g. slɛdzz, θɹuu).
  for (const w of words) {
    if (!w.phones.length) continue;
    w.phones = w.phones.filter((p, idx, arr) => {
      if (p.kind !== "insertion" || !p.heard) return true;
      const prev = idx > 0 ? arr[idx - 1] : null;
      const next = idx + 1 < arr.length ? arr[idx + 1] : null;
      const dupPrev = prev && prev.kind === "match" && zipaSamePhone(prev.expected, p.heard);
      const dupNext = next && next.kind === "match" && zipaSamePhone(next.expected, p.heard);
      return !(dupPrev || dupNext);
    });
  }
  // Model-aware cleanup 2: merge cross-word geminates (e.g. "wind down" d+d, "across slippery" s+s).
  for (let i = 0; i + 1 < words.length; i++) {
    const a = words[i].phones, b = words[i + 1].phones;
    if (!a.length || !b.length) continue;
    const last = a[a.length - 1], first = b[0];
    if (last.kind === "omission" && first.kind === "match" && zipaSamePhone(last.expected, first.expected)) {
      last.heard = last.expected; last.kind = "match"; last.status = "match"; last.geminate = true;
      totalCredit += 1;
    } else if (first.kind === "omission" && last.kind === "match" && zipaSamePhone(first.expected, last.expected)) {
      first.heard = first.expected; first.kind = "match"; first.status = "match"; first.geminate = true;
      totalCredit += 1;
    }
  }
  const reliable = count > 0 && totalCredit / count >= 0.42;
  words.forEach((word, i) => {
    if (!dictionary[i]) {
      word.status = "uncertain";
      word.reason = "Not in offline dictionary";
      word.phones = [];
      return;
    }
    const matched = word.phones.filter(p => p.kind === "match").length;
    const wordCredit = word.phones.reduce((s, p) => s + (p.kind === "match" ? 1 : p.kind === "substitution" ? zipaSimilarity(p.expected, p.heard) : 0), 0);
    if (!reliable || (matched < word.phones.length / 2 && wordCredit / Math.max(1, word.phones.length) < 0.42)) {
      word.status = "uncertain";
      word.reason = "Too little agreement to locate a sound reliably";
      word.phones.forEach(p => {p.status = "uncertain";});
    } else {
      word.status = matched === word.phones.length ? "match":"practice";
      word.phones.forEach(p => {
        if (p.status === "practice") p.tip = p.expected ? zipaTips[p.expected] : "Try joining the surrounding sounds in one smooth movement.";
      });
    }
  });
  const knownWords = words.filter((_, i) => !!dictionary[i]);
  return {words, status:knownWords.some(w => w.status === "uncertain") ? "uncertain" : knownWords.some(w => w.status === "practice") ? "practice":"match"};
}
const zipaBandRows = [
  { id: "excellent", min: 90, label: "Excellent" },
  { id: "good", min: 80, label: "Good" },
  { id: "fair", min: 60, label: "Fair" },
  { id: "weak", min: 0, label: "Weak" }
];
function zipaBand(score) {
  if (!Number.isFinite(score)) return null;
  return zipaBandRows.find(row => score >= row.min) || zipaBandRows[zipaBandRows.length - 1];
}
function zipaVowelPhone(phone) {
  return !!phone && /^[ɑæʌɔaɛɝeɪioʊuəɚaɪaʊeɪoʊɔɪ]/u.test(phone);
}

function zipaScoreWords(words) {
  const rows = Array.isArray(words) ? words : [];
  let total = 0, weight = 0, flaggedWords = 0, heardWords = 0;
  const allScores = [];
  for (const word of rows) {
    if (!word || !Array.isArray(word.phones) || !word.phones.length) {
      if (word) word.score = null;
      continue;
    }
    let wordTotal = 0, wordWeight = 0, complete = true;
    let hasError = false, hasVowelError = false, hasOmission = false;
    let wordMinPhone = 100, wordHeardCount = 0;
    for (const phone of word.phones) {
      const expected = phone.expected || "";
      const heard = phone.heard || "";
      if (heard) wordHeardCount++;
      let confidence = Number.isFinite(phone.confidence)
        ? Math.max(0, Math.min(1, phone.confidence)) : null;
      if (phone.geminate && confidence === null) confidence = 0.9;
      // Legacy IPA has no acoustic probabilities. Keep the comparison without inventing precision.
      if (heard && confidence === null) {
        complete = false;
        phone.score = null;
        continue;
      }
      let similarity = 1;
      let w = 1;
      if (!expected) {
        // Insertions lower the word estimate without pretending they are targets.
        similarity = 0; w = 0.6;
      } else if (phone.kind === "match") {
        similarity = 1;
      } else if (phone.kind === "substitution") {
        similarity = zipaSimilarity(expected, heard);
        hasError = true;
        if (zipaVowelPhone(expected)) hasVowelError = true;
      } else {
        similarity = 0;
        hasError = true;
        hasOmission = true;
        if (zipaVowelPhone(expected)) hasVowelError = true;
      }
      if (expected) w = zipaVowelPhone(expected) ? 1.25 : 1;
      const effConf = (phone.kind === "match" && confidence >= 0.45) ? Math.pow(confidence, 0.55) : confidence;
      const score = Math.max(0, Math.min(100, Math.round(100 * effConf * similarity)));
      phone.score = score;
      phone.similarity = Math.round(similarity * 100) / 100;
      if (confidence !== null) phone.confidence = Math.round(confidence * 1000) / 1000;
      if (expected && score < wordMinPhone) wordMinPhone = score;
      allScores.push(score);
      wordTotal += score * w;
      wordWeight += w;
      total += score * w;
      weight += w;
    }
    if (wordHeardCount > 0) heardWords++;
    if (complete && wordWeight) {
      let wScore = Math.round(wordTotal / wordWeight);
      // Prevent clean consonants from diluting a wrong/missing vowel without crashing multi-phone words.
      if ((hasVowelError && wordMinPhone < 70) || hasOmission || (hasError && wordMinPhone < 50)) {
        wScore = Math.min(wScore, 74);
      }
      word.score = Math.max(0, Math.min(100, wScore));
    } else {
      word.score = null;
    }
    word.minPhone = wordMinPhone === 100 && !word.phones.some(p => p.expected) ? null : wordMinPhone;
    word.hasError = hasError;
    if (hasError) flaggedWords++;
  }
  if (!weight) return { score: null, band: null, flaggedCount: flaggedWords, completeness: 0, minPhone: null, p10: null };
  let score = Math.round(total / weight);
  if (rows.length > 1 && flaggedWords > 0) {
    // Keep sentence-level scores reflective of clearly wrong words instead of diluting them to ~95%.
    score -= Math.min(30, flaggedWords * 5);
  }
  score = Math.max(0, Math.min(100, score));
  allScores.sort((a, b) => a - b);
  const p10 = allScores.length ? allScores[Math.floor((allScores.length - 1) * 0.1)] : null;
  const minPhone = allScores.length ? allScores[0] : null;
  const completeness = rows.length ? Math.round((heardWords / rows.length) * 100) / 100 : 0;
  return { score, band: zipaBand(score), flaggedCount: flaggedWords, completeness, minPhone, p10 };
}

function zipaPairContrastCheck(words, targetIpa, contrastIpa, otherWord, baseScore) {
  const word = Array.isArray(words) ? words[0] : null;
  if (!word || !Array.isArray(word.phones) || !word.phones.length) return { failed: false, score: baseScore };
  const target = zipaPhones(String(targetIpa || ""))[0] || "";
  const contrast = zipaPhones(String(contrastIpa || ""))[0] || "";
  if (!target) return { failed: false, score: baseScore };
  const phone = word.phones.find(p => p.expected && zipaSamePhone(p.expected, target));
  if (!phone || phone.kind === "match") return { failed: false, score: baseScore };
  const heardOther = !!contrast && !!phone.heard && zipaSamePhone(phone.heard, contrast);
  const cap = heardOther ? Math.min(58, Number.isFinite(phone.score) ? Math.max(40, phone.score) : 55) : 68;
  const cappedScore = Number.isFinite(baseScore) ? Math.min(baseScore, cap) : cap;
  return {
    failed: true,
    soundedLikeOther: heardOther,
    expected: phone.expected,
    heard: phone.heard || "",
    cappedScore,
    message: heardOther && otherWord
      ? "Sounded closer to “" + otherWord + "” — focus on /" + target + "/."
      : "Target sound /" + target + "/ was unclear — try slowing down."
  };
}

// P0-1: Independent syllable scoring using aligned audio phones & clips.
function zipaScoreSyllables(words) {
  const rows = Array.isArray(words) ? words : [];
  for (const w of rows) {
    if (!w || w.status === "uncertain" || !Array.isArray(w.phones) || !w.phones.length) {
      if (w) w.syllables = [];
      continue;
    }
    const expected = w.phones.filter(p => p.expected).map(p => p.expected);
    const variant = zipaPronunciations(w.word.toLowerCase())?.variants.findIndex(
      v => v.length === expected.length && v.every((p,i) => p === expected[i]));
    const guide = w.isolatedPart
      ? [{...w.isolatedPart, startPhone:0, endPhone:expected.length}]
      : variant >= 0 ? syllableGuide21(w.word, variant) : null;
    if (!guide?.length) { w.syllables = []; continue; }
    const buckets = guide.map(g => ({
      index: g.index,
      hint: g.hint,
      strong: g.strong,
      ipa: g.ipa,
      tip: g.tip,
      phones: []
    }));
    let expIdx = 0;
    let lastBucket = 0;
    for (const p of w.phones) {
      if (p.expected) {
        const mappedPos = expIdx;
        let bIdx = guide.findIndex(g => mappedPos >= g.startPhone && mappedPos < g.endPhone);
        if (bIdx < 0) bIdx = guide.length - 1;
        buckets[bIdx].phones.push(p);
        lastBucket = bIdx;
        expIdx++;
      } else {
        buckets[lastBucket].phones.push(p);
      }
    }
    // Split adjacent playback windows halfway between their nearest detected phones.
    const spans = buckets.map(b => b.phones.filter(p => p.heard && Number.isFinite(p.peak) && Number.isFinite(p.endPeak)));
    w.syllables = buckets.map((b,i) => {
      let sTotal = 0, sWeight = 0, complete = true, hasErr = false, minPh = 100;
      for (const p of b.phones) {
        if (!Number.isFinite(p.score) || (p.heard && (!Number.isFinite(p.confidence) || p.confidence < 0.45))) { complete = false; continue; }
        const weight = !p.expected ? 0.6 : zipaVowelPhone(p.expected) ? 1.25 : 1;
        sTotal += p.score * weight;
        sWeight += weight;
        if (p.expected && p.score < minPh) minPh = p.score;
        if (p.status === "practice") hasErr = true;
      }
      let score = null;
      if (complete && sWeight > 0 && b.phones.some(p => p.expected && p.heard && Number.isFinite(p.confidence))) {
        score = Math.round(sTotal / sWeight);
        if (hasErr && minPh < 55) score = Math.min(score, 74);
        score = Math.max(0, Math.min(100, score));
      }
      const timed = spans[i];
      const before = spans[i-1], after = spans[i+1];
      let clip = null;
      if (timed.length) {
        const first = timed[0].peak, last = timed[timed.length-1].endPeak;
        const left = before?.length ? Math.round((before[before.length-1].endPeak + first)/2) : 0;
        const right = after?.length ? Math.round((last + after[0].peak)/2) : 60000;
        const start = Math.max(0, first-80, left), end = Math.min(60000, last+120, right);
        if (end > start) clip = [start,end];
      }
      const vowel = timed.find(p => zipaVowelPhone(p.expected)) || timed[0] || null;
      return {
        index: b.index,
        key: w.isolatedPart ? null : variant + ":" + b.index,
        hint: b.hint,
        strong: b.strong,
        ipa: b.ipa,
        tip: b.tip,
        score,
        band: score != null ? zipaBand(score) : null,
        clip,
        energy: vowel && Number.isFinite(vowel.energy) ? vowel.energy : null,
        duration: vowel && Number.isFinite(vowel.duration) ? vowel.duration : null,
        pitchHz: vowel && Number.isFinite(vowel.pitchHz) && vowel.pitchHz > 0 ? vowel.pitchHz : null,
        phones: b.phones
      };
    });
  }
  return rows;
}

// P0-3: Articulatory & phonetic-feature error diagnostics.
const zipaFeatures = {
  p:{type:"c",place:"bilabial",manner:"stop",voiced:false,pair:"b"},
  b:{type:"c",place:"bilabial",manner:"stop",voiced:true,pair:"p"},
  t:{type:"c",place:"alveolar",manner:"stop",voiced:false,pair:"d"},
  d:{type:"c",place:"alveolar",manner:"stop",voiced:true,pair:"t"},
  k:{type:"c",place:"velar",manner:"stop",voiced:false,pair:"ɡ"},
  "ɡ":{type:"c",place:"velar",manner:"stop",voiced:true,pair:"k"},
  f:{type:"c",place:"labiodental",manner:"fricative",voiced:false,pair:"v"},
  v:{type:"c",place:"labiodental",manner:"fricative",voiced:true,pair:"f"},
  "θ":{type:"c",place:"dental",manner:"fricative",voiced:false,pair:"ð"},
  "ð":{type:"c",place:"dental",manner:"fricative",voiced:true,pair:"θ"},
  s:{type:"c",place:"alveolar",manner:"fricative",voiced:false,pair:"z"},
  z:{type:"c",place:"alveolar",manner:"fricative",voiced:true,pair:"s"},
  "ʃ":{type:"c",place:"postalveolar",manner:"fricative",voiced:false,pair:"ʒ"},
  "ʒ":{type:"c",place:"postalveolar",manner:"fricative",voiced:true,pair:"ʃ"},
  "tʃ":{type:"c",place:"postalveolar",manner:"affricate",voiced:false,pair:"dʒ"},
  "dʒ":{type:"c",place:"postalveolar",manner:"affricate",voiced:true,pair:"tʃ"},
  h:{type:"c",place:"glottal",manner:"fricative",voiced:false},
  m:{type:"c",place:"bilabial",manner:"nasal",voiced:true},
  n:{type:"c",place:"alveolar",manner:"nasal",voiced:true},
  "ŋ":{type:"c",place:"velar",manner:"nasal",voiced:true},
  l:{type:"c",place:"alveolar",manner:"liquid",voiced:true},
  "ɹ":{type:"c",place:"postalveolar",manner:"liquid",voiced:true},
  w:{type:"c",place:"bilabial",manner:"glide",voiced:true},
  j:{type:"c",place:"palatal",manner:"glide",voiced:true},
  i:{type:"v",height:"high",back:"front",tense:true,round:false},
  "ɪ":{type:"v",height:"high",back:"front",tense:false,round:false},
  "eɪ":{type:"v",height:"mid",back:"front",tense:true,round:false},
  "ɛ":{type:"v",height:"mid",back:"front",tense:false,round:false},
  "æ":{type:"v",height:"low",back:"front",tense:false,round:false},
  "ɑ":{type:"v",height:"low",back:"back",tense:true,round:false},
  "ɔ":{type:"v",height:"mid",back:"back",tense:true,round:true},
  "oʊ":{type:"v",height:"mid",back:"back",tense:true,round:true},
  "ʊ":{type:"v",height:"high",back:"back",tense:false,round:true},
  u:{type:"v",height:"high",back:"back",tense:true,round:true},
  "ʌ":{type:"v",height:"mid",back:"central",tense:false,round:false},
  "ə":{type:"v",height:"mid",back:"central",tense:false,round:false},
  "ɝ":{type:"v",height:"mid",back:"central",tense:true,round:true},
  "ɚ":{type:"v",height:"mid",back:"central",tense:false,round:true},
  "aɪ":{type:"v",height:"low",back:"front",tense:true,round:false},
  "aʊ":{type:"v",height:"low",back:"back",tense:true,round:true},
  "ɔɪ":{type:"v",height:"mid",back:"back",tense:true,round:true}
};
function zipaPhonemeDiagnostic(expected, heard, kind, word, prevPhone, nextPhone) {
  const ef = zipaFeatures[expected] || null;
  const hf = zipaFeatures[heard] || null;
  const baseTip = zipaTips[expected] || "Listen to the coach and match the mouth shape.";
  if (kind === "match") {
    return { category: "Clear", title: "Target matched", detail: "This sound matched the target cleanly.", cue: baseTip };
  }
  if (kind === "omission") {
    const isFinal = !nextPhone;
    const isCluster = (prevPhone && zipaFeatures[prevPhone]?.type === "c") || (nextPhone && zipaFeatures[nextPhone]?.type === "c");
    if (isFinal && ef?.type === "c") {
      return {
        category: "Final drop",
        title: "Final consonant dropped",
        detail: "The ending /" + expected + "/ in “" + word + "” was cut off before release.",
        cue: "Hold the final consonant slightly longer so air or voicing finishes cleanly. " + baseTip
      };
    }
    if (isCluster && ef?.type === "c") {
      return {
        category: "Cluster drop",
        title: "Consonant cluster simplified",
        detail: "/" + expected + "/ was skipped inside a consonant cluster in “" + word + "”.",
        cue: "Slow the cluster down and articulate each consonant before speeding up. " + baseTip
      };
    }
    return {
      category: "Missed",
      title: "Sound not detected",
      detail: "/" + expected + "/ was not clearly heard in “" + word + "”.",
      cue: baseTip
    };
  }
  if (kind === "insertion") {
    const isVowel = hf?.type === "v";
    return {
      category: isVowel ? "Extra vowel" : "Extra sound",
      title: isVowel ? "Extra vowel inserted" : "Extra consonant heard",
      detail: "An extra /" + heard + "/ appeared in “" + word + "”.",
      cue: isVowel ? "Join adjacent consonants directly without adding a short ‘uh’ between them." : "Release the surrounding sounds cleanly without adding an extra /" + heard + "/."
    };
  }
  // Substitution diagnostics
  if (ef && hf && ef.type === "c" && hf.type === "c") {
    if (ef.pair === heard) {
      const isFinal = !nextPhone;
      return {
        category: "Voicing",
        title: ef.voiced ? (isFinal ? "Final consonant devoiced" : "Missing throat vibration") : "Too much voicing",
        detail: ef.voiced
          ? "You produced unvoiced /" + heard + "/ instead of voiced /" + expected + "/."
          : "Your vocal cords vibrated (/" + heard + "/) instead of keeping /" + expected + "/ airy and unvoiced.",
        cue: ef.voiced
          ? "Touch your throat: feel a buzz as you say /" + expected + "/."
          : "Whisper /" + expected + "/ first with zero throat buzz, then say the full word."
      };
    }
    if (ef.place === "dental" && hf.place !== "dental") {
      return {
        category: "Tongue place",
        title: "Tongue tip too far back",
        detail: "/" + heard + "/ uses the teeth ridge or lips instead of placing the tongue tip gently between the teeth for /" + expected + "/.",
        cue: baseTip
      };
    }
    if (ef.place === "labiodental" && hf.place === "bilabial") {
      return {
        category: "Lip contact",
        title: "Both lips rounded instead of teeth-on-lip",
        detail: "/" + heard + "/ rounds both lips, whereas /" + expected + "/ needs your top teeth lightly brushing your bottom lip.",
        cue: baseTip
      };
    }
    if ((expected === "ɹ" && heard === "l") || (expected === "l" && heard === "ɹ")) {
      return {
        category: "Tongue tip",
        title: expected === "ɹ" ? "Tongue tip touched the ridge" : "Tongue tip stayed back",
        detail: expected === "ɹ" ? "/l/ touches the roof behind your teeth; /ɹ/ curls back without touching." : "/ɹ/ floats back; /l/ needs a crisp touch on the ridge behind your upper teeth.",
        cue: baseTip
      };
    }
    if (ef.manner !== hf.manner) {
      return {
        category: "Airflow",
        title: ef.manner === "fricative" ? "Air stopped instead of flowing" : "Air leaked instead of stopping",
        detail: "/" + expected + "/ is a " + ef.manner + ", while /" + heard + "/ is a " + hf.manner + ".",
        cue: baseTip
      };
    }
    return {
      category: "Tongue place",
      title: "Shifted from " + ef.place + " to " + hf.place,
      detail: "Heard /" + heard + "/ (" + hf.place + ") instead of /" + expected + "/ (" + ef.place + ").",
      cue: baseTip
    };
  }
  if (ef && hf && ef.type === "v" && hf.type === "v") {
    if (ef.height === hf.height && ef.back === hf.back && ef.tense !== hf.tense) {
      return {
        category: "Vowel length",
        title: ef.tense ? "Vowel too short / relaxed" : "Vowel too long / tense",
        detail: ef.tense
          ? "/" + expected + "/ needs a longer, tenser shape than /" + heard + "/."
          : "/" + expected + "/ is shorter and more relaxed than /" + heard + "/.",
        cue: baseTip
      };
    }
    if (ef.height !== hf.height) {
      return {
        category: "Jaw height",
        title: ef.height === "low" ? "Open your jaw wider" : ef.height === "high" ? "Raise your tongue higher" : "Adjust jaw opening",
        detail: "/" + expected + "/ is a " + ef.height + " " + ef.back + " vowel, while /" + heard + "/ is " + hf.height + " " + hf.back + ".",
        cue: baseTip
      };
    }
    if (ef.round !== hf.round) {
      return {
        category: "Lip shape",
        title: ef.round ? "Round your lips more" : "Unround your lips",
        detail: "/" + expected + "/ requires " + (ef.round ? "rounded" : "spread/neutral") + " lips, unlike /" + heard + "/.",
        cue: baseTip
      };
    }
    return {
      category: "Vowel quality",
      title: "Vowel shifted (" + ef.back + " vs " + hf.back + ")",
      detail: "Heard /" + heard + "/ instead of /" + expected + "/ in “" + word + "”.",
      cue: baseTip
    };
  }
  return {
    category: "Sound contrast",
    title: "Heard /" + heard + "/ instead of /" + expected + "/",
    detail: "ZIPA detected /" + heard + "/ where “" + word + "” targets /" + expected + "/.",
    cue: baseTip
  };
}


