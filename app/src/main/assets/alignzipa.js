// Snapshot of CMUdict loaded by zipadictionary.js. Binary search keeps lookup local.
function zipaPronunciations(word) {
  if (typeof zipaDictionaryRows === "undefined") return null;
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

function zipaPhones(ipa) {
  const cleaned = ipa.normalize("NFD").replace(/[\s▁ˈˌːˑʰ̴̪̥̺̃̚͜͡]/gu,"")
    .replace(/g/g,"ɡ").replace(/ɫ/g,"l").replace(/[ɻr]/g,"ɹ")
    .replace(/ə˞/g,"ɚ").replace(/ɜ˞/g,"ɝ").replace(/əʊ/g,"oʊ");
  return cleaned.match(/tʃ|dʒ|aɪ|aʊ|eɪ|oʊ|ɔɪ|./gu) || [];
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
  if (!heard.length || dictionary.some(entry => !entry)) return uncertain("Reference pronunciation unavailable");
  // Every variant branches from the same preceding word boundary. Retain the
  // lowest-cost path for each observed prefix before starting the next word.
  const step = (prev, word, expected, actual) => ({
    cost:prev.cost + Number(expected !== actual), prev, word, expected, actual
  });
  let boundary = [{cost:0}];
  for (const phone of heard) boundary.push(step(boundary[boundary.length-1],0,"",phone));
  dictionary.forEach(({variants}, word) => {
    const merged = [];
    for (const variant of variants) {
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
  let count = 0;
  for (let node=end; node.prev; node=node.prev) {
    const {expected, actual} = node;
    const kind = expected === actual ? "match" : !actual ? "omission" : !expected ? "insertion" : "substitution";
    words[node.word].phones.unshift({expected, heard:actual, kind, status:kind === "match" ? "match":"practice", tip:""});
    count++;
  }
  const reliable = end.cost / count <= 0.45;
  for (const word of words) {
    const matched = word.phones.filter(p => p.kind === "match").length;
    if (!reliable || matched < word.phones.length / 2) {
      word.status = "uncertain";
      word.reason = "Too little agreement to locate a sound reliably";
      word.phones.forEach(p => {p.status = "uncertain";});
    } else {
      word.status = matched === word.phones.length ? "match":"practice";
      word.phones.forEach(p => {
        if (p.status === "practice") p.tip = p.expected ? zipaTips[p.expected] : "Try joining the surrounding sounds in one smooth movement.";
      });
    }
  }
  return {words, status:words.some(w => w.status === "uncertain") ? "uncertain" : words.some(w => w.status === "practice") ? "practice":"match"};
}


