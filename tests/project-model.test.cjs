const vm=require('node:vm'),assert=require('node:assert/strict'),fs=require('node:fs');
const html=fs.readFileSync('index.html','utf8'),js=html.match(/<script>\s*("use strict";\s*const PATTERN[\s\S]*?)<\/script>/)[1];
class El{
 constructor(id=''){this.id=id;this.children=[];this.style={};this.dataset={};this._text='';this.value='';this.hidden=false;this.disabled=false;this.attrs={};this.events={};this.classList={add(){},toggle(){}}}
 set textContent(v){this._text=String(v);this.children=[]}get textContent(){return this._text+this.children.map(x=>x.textContent??'').join('')}
 append(...els){this.children.push(...els)}
 replaceChildren(...els){this.children=els;this._text=''}
 setAttribute(k,v){this.attrs[k]=v}
 addEventListener(k,cb){this.events[k]=cb}
 querySelectorAll(){return []}
 showModal(){this.open=true}close(){this.open=false}
 fire(k){this.events[k]?.({preventDefault(){},target:this})}
}
const legacy={count:37,color:'Honey',history:[{row:5,repeat:5,color:'Honey',time:'2026-12-27T15:30:00Z'}],undo:[{count:36,color:'Honey',history:[]}]},oldBackup={schema:'blanket-row-tracker-backup-v1',state:legacy,length:19.25};
const mainKey='blanket-row-tracker-projects-v2';
const storage=new Map([['blanket-row-tracker-v1',JSON.stringify(legacy)],['blanket-length-v1','19.25']]);
function makeContext(){
 const els=new Map([...html.matchAll(/\bid="([^"]+)"/g)].map(m=>[m[1],new El(m[1])]));
 const $=id=>{assert(els.has(id),'Missing DOM id '+id);return els.get(id)};
 const doc={getElementById:$,querySelectorAll:sel=>sel==='.blanket-fill'?Array.from({length:5},()=>new El()):[],createElement:tag=>new El(tag),createTextNode:s=>({textContent:s})};
 const ctxt=vm.createContext({document:doc,localStorage:{getItem:k=>storage.get(k)??null,setItem:(k,v)=>storage.set(k,v)},crypto:require('node:crypto').webcrypto,console});
 vm.runInContext(js,ctxt);
 return {ctxt,$,run:code=>vm.runInContext(code,ctxt)};
}
let {ctxt,$,run}=makeContext();
const data=()=>JSON.parse(storage.get(mainKey)),p=()=>data().projects.find(p=>p.id===data().activeId);
assert.deepEqual(p().state,legacy);assert.equal(p().length,19.25);assert.equal($('row').textContent,'6');assert.equal($('lengthValue').textContent,'19.25');assert.equal(storage.get('blanket-row-tracker-v1'),JSON.stringify(legacy));
console.log('PASS legacy state migration, all values and undo retained');
$('newProject').fire('click');$('nameInput').value='Lavender scarf';$('repeatLengthInput').value='4';$('instructionsInput').value='Knit all\nPurl all\nK2 P2\nPurl all';$('goalTypeInput').value='rows';$('goalAmountInput').value='120';$('colorsInput').value='Lavender, Cream';$('projectForm').fire('submit');
assert.equal(data().projects.length,2);assert.equal(p().state.count,0);assert.equal($('sequence').textContent,'Knit all');const scarf=p().id;
run('finish();finish();setColor("Lavender");finish()');assert.equal(p().state.count,3);assert.equal(p().state.color,'Lavender');assert.equal($('row').textContent,'4');assert.equal($('genericPercent').textContent,'3%');
run('selectProject("original-blanket")');assert.deepEqual(p().state,legacy);assert.equal(p().length,19.25);
run('undo();finish()');assert.equal(p().state.count,37);
run('selectProject('+JSON.stringify(scarf)+')');assert.equal(p().state.count,3);assert.equal(p().state.color,'Lavender');
({ctxt,$,run}=makeContext());assert.equal(p().id,scarf);assert.equal($('row').textContent,'4');run('undo();finish()');assert.equal(p().state.count,3);console.log('PASS independent repeat, instructions, progress, color, history, undo, persistence');
$('newProject').fire('click');$('nameInput').value='Plain blanket';$('goalTypeInput').value='length';$('goalAmountInput').value='48';$('projectForm').fire('submit');assert.equal(p().name,'Plain blanket');const plain=p().id;run('finish();setLength(12.25);setPosition(9)');assert.equal($('row').textContent,'10');assert.equal($('genericValue').textContent,'12.25');assert.equal($('genericPercent').textContent,'26%');$('editProject').fire('click');$('archiveProject').fire('click');assert.ok(p().archived);assert.ok($('finish').disabled);run('finish()');assert.equal(p().state.count,9);$('editProject').fire('click');$('archiveProject').fire('click');assert.equal(p().archived,false);console.log('PASS continuous row counting, length, set position, archive and reopen');
$('exportProgress').fire('click');const backup=$('backupOutput').value;assert.equal(JSON.parse(backup).projects.length,3);
$('backupInput').value='invalid';$('backupForm').fire('submit');assert.equal(data().projects.length,3);assert.ok($('backupError').textContent);
$('backupInput').value=JSON.stringify(oldBackup);$('backupForm').fire('submit');assert.equal(data().projects.length,4);assert.equal(p().length,19.25);assert.deepEqual(p().state,legacy);
$('backupInput').value=backup;$('backupForm').fire('submit');assert.equal(data().projects.length,7);assert.equal(data().projects.find(p=>p.id===plain).state.count,9);
console.log('PASS multi-project and legacy backup import without overwrites, invalid backup rejection');
run('selectProject('+JSON.stringify(scarf)+')');$('editProject').fire('click');$('nameInput').value='Renamed scarf';$('projectForm').fire('submit');assert.equal(p().name,'Renamed scarf');assert.equal(p().state.count,3);
({ctxt,$,run}=makeContext());assert.equal(p().name,'Renamed scarf');assert.equal(p().state.count,3);console.log('PASS rename and reload');
// Corrupt database is never automatically overwritten. A valid backup creates a recoverable copy first.
storage.set(mainKey,'{broken json');
({ctxt,$,run}=makeContext());assert.equal(storage.get(mainKey),'{broken json');assert.match($('saveStatus').textContent,/original storage is untouched/);
$('backupInput').value=JSON.stringify(oldBackup);$('backupForm').fire('submit');assert.equal(data().projects.length,2);
assert.ok([...storage.keys()].some(k=>k.startsWith(mainKey+'-recovery-')&&storage.get(k)==='{broken json'));
console.log('PASS corrupt storage recovery preserves original data');
