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

// Reference hints only. Keep guessed syllable boundaries out of ZIPA alignment and scoring.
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
function syllableGuide21(word) {
  const entry=zipaPronunciations(word.toLowerCase().replace(/’/g,"'"));
  const phones=entry?.variants[0];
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
    const part=phones.slice(starts[i],starts[i+1]);
    const strong=nuclei.length>1&&entry.stress===i+1;
    let hint=part.map(p=>syllableSounds21[p]||p).join('');
    if(phones[v]==='ɪ'&&v<starts[i]+part.length-1)hint=hint.replace('ih','i');
    if(phones[v]==='ɔ'&&phones[v+1]==='ɹ'&&part.includes('ɹ'))hint=hint.replace('awr','or');
    if(phones[v]==='aɪ'&&v>starts[i])hint=hint.replace('eye','y');
    return {hint:strong?hint.toUpperCase():hint,strong,ipa:part.join(''),tip:zipaTips[phones[v]]||''};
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

function alignZipa(text, ipa) {
  const labels = String(text || "").replace(/’/g,"'").match(/[\p{L}\p{N}]+(?:'[\p{L}\p{N}]+)*/gu) || [];
  const words = labels.map(word => ({word, status:"uncertain", stress:null, phones:[]}));
  const uncertain = reason => {
    words.forEach(word => {word.reason = reason;});
    return {words, status:"uncertain"};
  };
  if (words.length > 100) return uncertain("Reference exceeds alignment window");
  const dictionary = labels.map(word => zipaPronunciations(word.toLowerCase()));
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


