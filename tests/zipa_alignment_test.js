const fs = require("node:fs");
const path = require("node:path");
const vm = require("node:vm");
const assert = require("node:assert/strict");
const scope = vm.createContext({});
for (const script of ["zipadictionary.js", "alignzipa.js"]) {
  vm.runInContext(fs.readFileSync(path.join(__dirname,"../app/src/main/assets",script),"utf8"),scope);
}
const align = scope.alignZipa;
assert.equal(align("read","ɹɛd").status,"match");
assert.equal(align("read","ɹid").status,"match");
assert.equal(align("thin cat","θɪn kʰæt").status,"match");
assert.equal(align("thin","tɪn").words[0].phones[0].kind,"substitution");
assert.equal(align("thin","θɪ").words[0].phones[2].kind,"omission");
assert.ok(align("thin","θɪnz").words[0].phones.some(p => p.kind === "insertion"));
assert.equal(align("banana","bənænə").words[0].stress,2);
assert.equal(align("thin","").status,"uncertain");
assert.equal(align("thin","ppp").status,"uncertain");
assert.equal(align("qzzq","ppp").status,"uncertain");
console.log("ZIPA alignment checks passed");
