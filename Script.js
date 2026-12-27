let currentMode = 'EXPLAIN';
const claudeStarSvg = '<svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#D97757" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 3v18"/><path d="M3 12h18"/><path d="m5.6 5.6 12.8 12.8"/><path d="m18.4 5.6-12.8 12.8"/></svg>';
const fedCheckSvg = '<svg xmlns="http://www.w3.org/2000/svg" width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="#4A8B5C" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="10"/><path d="m9 12 2 2 4-4"/></svg>';
let timerDefaultSeconds = 25 * 60, timerRemaining = timerDefaultSeconds, timerInterval = null, activeResFilter = 'ALL';
let generatedItems = [
  { id: 1, title: 'Calculus Derivatives Practice Quiz', type: 'QUIZ', meta: '10 QUESTIONS · GENERATED' },
  { id: 2, title: 'Cellular Respiration Lecture Breakdown', type: 'LECTURE', meta: 'LECTURE NOTES · 18 MIN' }
];
let txtFiles = [
  { id: 101, name: 'calculus_formulas', content: 'DERIVATIVE RULES:\n- Power Rule: d/dx [x^n] = n * x^(n-1)\n- Product Rule: (fg)\' = f\'g + fg\'\n- Chain Rule: d/dx [f(g(x))] = f\'(g(x)) * g\'(x)', fed: false },
  { id: 102, name: 'biology_chapter_3', content: 'CELLULAR RESPIRATION:\n1. Glycolysis (Cytoplasm) -> 2 ATP, 2 Pyruvate\n2. Krebs Cycle (Mitochondrial Matrix) -> 2 ATP, NADH, FADH2\n3. Electron Transport Chain -> ~32-34 ATP', fed: true }
];
let activeTxtId = 101, selectedQuizChapterId = 101, selectedQuizVariant = 'MCQ', quizDurationMins = 5, quizClockInterval = null;
let quizSlides = [], quizSlideIdx = 0;
let studyTasks = [
  { id: 1, title: 'Review calculus_formulas.txt derivative rules', tag: 'NOTES', done: true },
  { id: 2, title: 'Complete 5-min MCQ quiz on Biology Chapter 3', tag: 'QUIZ', done: false },
  { id: 3, title: '25-min Deep Study Flip Timer session', tag: 'STUDY', done: false }
];
let activeTaskFilter = 'ALL', selectedCalDay = 26;
let calEvents = { 26: ['Calculus Quiz · 05:00 PM', 'Biology .txt Review · 07:30 PM'], 28: ['Thermodynamics Focus Block'] };

function toggle_sidebar(c){
  document.querySelectorAll('.Left_bar').forEach(t => t.classList.toggle("Colapsed", c));
  document.getElementById('SidebarBg').classList.toggle("ColapsedBg", c);
  document.getElementById('BrandHeader').classList.toggle("ColapsedHeader", c);
  document.getElementById('MainWorkspace').classList.toggle("ExpandedWorkspace", c);
  document.getElementById('Colapse').classList.toggle("HiddenCollapse", c);
  document.getElementById('UncolapseClaude').classList.toggle("ShowUncolapse", c);
}
function colapse_left(){ toggle_sidebar(true); }
function uncolapse_left(){ toggle_sidebar(false); }

function open_tab(id){
  document.querySelectorAll('.Left_bar').forEach(t => t.classList.remove("ActiveTab"));
  const btn = document.getElementById(id); if (btn) btn.classList.add("ActiveTab");
  ['AskitView','ResourcesView','NotesView','QuizView','CalenderView','TaskView','ReportView'].forEach(v => document.getElementById(v).style.display = 'none');
  const view = document.getElementById(id + 'View'); if (view) view.style.display = 'flex';
  if (id === 'Askit') document.getElementById('AskitPrompt').focus();
  if (id === 'Resources') render_resources();
  if (id === 'Notes') render_txt_vault();
  if (id === 'Quiz') render_quiz_chapters();
  if (id === 'Calender') render_calender();
  if (id === 'Task') render_tasks();
  if (id === 'Report') render_reporter();
}

/* ASKIT */
function toggle_voice_mode(){ document.getElementById('VoiceModeBtn').classList.toggle('VoiceExpanded'); }
function set_mode(btn, mode, prefix){
  currentMode = mode;
  document.querySelectorAll('.AskitModeBtn').forEach(b => b.classList.remove('ActivePill'));
  btn.classList.add('ActivePill');
  if (prefix) { const p = document.getElementById('AskitPrompt'); p.value = prefix; p.focus(); }
}
function fill_quiz_prompt(){ const p = document.getElementById('AskitPrompt'); p.value = 'Quiz me '; p.focus(); }
function handle_askit_key(e){ if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); send_askit_message(); } }
function send_askit_message(){
  const p = document.getElementById('AskitPrompt'), text = p.value.trim(); if (!text) return;
  const msgs = document.getElementById('AskitMessages');
  document.getElementById('AskitWelcome').style.display = 'none';
  document.getElementById('AskitSuggestions').style.display = 'none';
  msgs.style.display = 'flex';
  document.getElementById('AskitCenter').style.justifyContent = 'space-between';

  const uRow = document.createElement('div');
  uRow.style.cssText = 'align-self:flex-end;background-color:#EDEAE3;color:#2E2C29;padding:12px 16px;border-radius:18px;max-width:78%;font-family:Georgia, serif;font-size:15px;';
  uRow.textContent = text; msgs.appendChild(uRow);
  if (text.toLowerCase().startsWith('quiz me')) generatedItems.unshift({ id: Date.now(), title: text, type: 'QUIZ', meta: 'GENERATED FROM ASKIT' });
  else if (/^(explain|summarize)/i.test(text)) generatedItems.unshift({ id: Date.now(), title: text, type: 'LECTURE', meta: 'GENERATED FROM ASKIT' });

  p.value = '';
  const tRow = document.createElement('div');
  tRow.style.cssText = 'align-self:flex-start;display:flex;align-items:center;gap:10px;';
  tRow.innerHTML = `<div class="claude-spin" style="width:28px;height:28px;border-radius:8px;background-color:#EDEAE3;display:flex;align-items:center;justify-content:center;">${claudeStarSvg}</div><span style="font-family:Bahnschrift SemiBold SemiConden;font-size:13px;color:#8C877E;">Thinking...</span>`;
  msgs.appendChild(tRow); msgs.scrollTop = msgs.scrollHeight;

  setTimeout(() => {
    tRow.remove();
    const bRow = document.createElement('div');
    bRow.style.cssText = 'align-self:flex-start;display:flex;gap:12px;max-width:88%;';
    bRow.innerHTML = `<div style="width:28px;height:28px;min-width:28px;border-radius:8px;background-color:#EDEAE3;display:flex;align-items:center;justify-content:center;">${claudeStarSvg}</div><div style="font-family:Georgia, serif;font-size:15.5px;color:#2E2C29;line-height:1.65;"><div style="font-family:Bahnschrift SemiBold SemiConden;font-size:11px;color:#D97757;margin-bottom:4px;">MODE · ${currentMode}</div><div>Structured <b>${currentMode.toLowerCase()}</b> summary for <i>"${text.replace(/</g,'&lt;')}"</i> saved to <b>Resources</b>.</div></div>`;
    msgs.appendChild(bRow); msgs.scrollTop = msgs.scrollHeight;
  }, 900);
}

/* RESOURCES & FLIP TIMER */
function zoom_flip_timer(){ document.getElementById('FlipTimerBox').classList.add('TimerZoomed'); }
function unzoom_flip_timer(e){ e.stopPropagation(); document.getElementById('FlipTimerBox').classList.remove('TimerZoomed'); }
function update_flip_display(aM, aS){
  const m = String(Math.floor(timerRemaining / 60)).padStart(2,'0'), s = String(timerRemaining % 60).padStart(2,'0');
  const mEl = document.getElementById('FlipMinutes'), sEl = document.getElementById('FlipSeconds');
  if (aM && mEl.textContent !== m) { mEl.classList.remove('FlipTick'); void mEl.offsetWidth; mEl.classList.add('FlipTick'); }
  if (aS && sEl.textContent !== s) { sEl.classList.remove('FlipTick'); void sEl.offsetWidth; sEl.classList.add('FlipTick'); }
  mEl.textContent = m; sEl.textContent = s;
}
function set_flip_timer(mins, btn){
  clearInterval(timerInterval); timerInterval = null; document.getElementById('TimerStartBtn').textContent = 'START';
  document.getElementById('CustomTimerRow').style.display = 'none';
  document.querySelectorAll('.TimerPresetBtn').forEach(b => b.classList.remove('ActivePreset')); btn.classList.add('ActivePreset');
  timerDefaultSeconds = mins * 60; timerRemaining = timerDefaultSeconds; update_flip_display(true, true);
}
function toggle_custom_timer_input(btn){
  document.querySelectorAll('.TimerPresetBtn').forEach(b => b.classList.remove('ActivePreset')); btn.classList.add('ActivePreset');
  const r = document.getElementById('CustomTimerRow'); r.style.display = r.style.display === 'flex' ? 'none' : 'flex';
}
function apply_custom_timer(){
  const mins = parseInt(document.getElementById('CustomMinutesInput').value, 10); if (!mins || mins < 1) return;
  clearInterval(timerInterval); timerInterval = null; document.getElementById('TimerStartBtn').textContent = 'START';
  timerDefaultSeconds = mins * 60; timerRemaining = timerDefaultSeconds; document.getElementById('CustomTimerRow').style.display = 'none'; update_flip_display(true, true);
}
function toggle_flip_timer(){
  const btn = document.getElementById('TimerStartBtn');
  if (timerInterval) { clearInterval(timerInterval); timerInterval = null; btn.textContent = 'RESUME'; }
  else { btn.textContent = 'PAUSE'; timerInterval = setInterval(() => { if (timerRemaining > 0) { timerRemaining--; update_flip_display(true, true); } else { clearInterval(timerInterval); timerInterval = null; btn.textContent = 'DONE'; } }, 1000); }
}
function reset_flip_timer(){ clearInterval(timerInterval); timerInterval = null; timerRemaining = timerDefaultSeconds; document.getElementById('TimerStartBtn').textContent = 'START'; update_flip_display(true, true); }
function filter_resources(t, btn){ activeResFilter = t; document.querySelectorAll('.ResFilterBtn').forEach(b => b.classList.remove('ActivePill')); btn.classList.add('ActivePill'); render_resources(); }
function render_resources(){
  document.getElementById('ResourcesGrid').innerHTML = generatedItems.filter(i => activeResFilter === 'ALL' || i.type === activeResFilter).map(item => `
    <div class="ResCard">
      <div><span style="font-family:Bahnschrift SemiBold SemiConden;font-size:11px;color:#D97757;background-color:#F3F0EA;padding:3px 8px;border-radius:8px;">${item.type}</span>
      <div style="font-family:Georgia, serif;font-size:16px;color:#2E2C29;margin-top:8px;">${item.title.replace(/</g,'&lt;')}</div></div>
      <div style="display:flex;justify-content:space-between;padding-top:10px;border-top:1px solid #F3F0EA;font-family:Bahnschrift SemiBold SemiConden;font-size:11.5px;color:#8C877E;"><span>${item.meta}</span></div>
    </div>`).join('');
}

/* CALCULATOR */
function handle_calc_key(e){ if (e.key === 'Enter') { e.preventDefault(); calc_eval(); } else if (e.key === 'Escape') { e.preventDefault(); calc_clear(); } }
function handle_calc_input(){ const d = document.getElementById('CalcDisplay'); if (d.value.length > 1 && d.value.startsWith('0') && d.value[1] !== '.') d.value = d.value.replace(/^0+/, '') || '0'; }
function calc_append(v){ const d = document.getElementById('CalcDisplay'); d.value = (d.value === '0' && v !== '.') || d.value === 'Error' ? v : d.value + v; d.focus(); }
function calc_clear(){ document.getElementById('CalcDisplay').value = '0'; document.getElementById('CalcHistory').textContent = ''; document.getElementById('CalcStepsContent').innerHTML = 'Let me help you step wise'; }
function calc_back(){ const d = document.getElementById('CalcDisplay'); d.value = (d.value.length <= 1 || d.value === 'Error') ? '0' : d.value.slice(0,-1); }
function show_calc_thinking(cb){
  document.getElementById('CalcStepsContent').innerHTML = `<div style="display:flex;align-items:center;gap:10px;"><div class="claude-spin" style="width:26px;height:26px;border-radius:8px;background-color:#EDEAE3;display:flex;align-items:center;justify-content:center;">${claudeStarSvg}</div><span style="font-family:Bahnschrift SemiBold SemiConden;font-size:13px;color:#8C877E;">Solving step-by-step...</span></div>`;
  setTimeout(cb, 550);
}
function calc_fn(fn){
  const disp = document.getElementById('CalcDisplay'), num = parseFloat(disp.value.trim()); if (isNaN(num)) { disp.value = 'Error'; return; }
  show_calc_thinking(() => {
    let res = fn === 'sin' ? Math.sin(num * Math.PI / 180) : fn === 'cos' ? Math.cos(num * Math.PI / 180) : num < 0 ? NaN : Math.sqrt(num);
    const fmt = isNaN(res) || !isFinite(res) ? 'Error' : String(Number(res.toFixed(8)));
    document.getElementById('CalcHistory').textContent = `${fn}(${num}) =`; disp.value = fmt;
    document.getElementById('CalcStepsContent').innerHTML = fmt === 'Error' ? '<span style="color:#D97757;">Invalid input.</span>' : `• <code>${fn}(${num})</code><br>• <b style="color:#D97757;">${fmt}</b>`;
  });
}
function calc_eval(){
  const disp = document.getElementById('CalcDisplay'), expr = disp.value.trim(); if (!expr) return;
  show_calc_thinking(() => {
    try {
      let clean = expr.replace(/[\[\{]/g,'(').replace(/[\]\}]/g,')').replace(/\^/g,'**').replace(/sin\(([^()]+)\)/gi,(_,a)=>Math.sin(parseFloat(a)*Math.PI/180)).replace(/cos\(([^()]+)\)/gi,(_,a)=>Math.cos(parseFloat(a)*Math.PI/180)).replace(/sqrt\(([^()]+)\)/gi,(_,a)=>Math.sqrt(parseFloat(a)));
      if (!/^[0-9+\-*/().eE ]+$/.test(clean)) throw new Error();
      const res = Function('"use strict";return(' + clean + ')')(); if (isNaN(res) || !isFinite(res)) throw new Error();
      const fmt = String(Number(res.toFixed(8)));
      document.getElementById('CalcHistory').textContent = expr + ' ='; disp.value = fmt;
      document.getElementById('CalcStepsContent').innerHTML = `• <code>${expr.replace(/</g,'&lt;')}</code><br>• <code>${clean}</code><br>• <b style="color:#D97757;">${fmt}</b>`;
    } catch(e) { disp.value = 'Error'; document.getElementById('CalcStepsContent').innerHTML = '<span style="color:#D97757;">Check brackets and operators.</span>'; }
  });
}

/* NOTES */
function render_txt_vault(){
  document.getElementById('TxtCountBadge').textContent = `${txtFiles.length} FILE${txtFiles.length === 1 ? '' : 'S'}`;
  document.getElementById('TxtFilesList').innerHTML = txtFiles.map(f => `
    <div onclick="select_txt_file(${f.id})" class="TxtFileRow ${f.id === activeTxtId ? 'ActiveTxtFile' : ''}">
      <div style="display:flex;align-items:center;justify-content:space-between;gap:6px;">
        <div style="display:flex;align-items:center;gap:6px;overflow:hidden;font-family:Bahnschrift SemiBold SemiConden;font-size:13.5px;color:#2E2C29;">
          <svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" style="min-width:14px;flex-shrink:0;" viewBox="0 0 24 24" fill="none" stroke="#D97757" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M15 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V7Z"/><path d="M14 2v4a2 2 0 0 0 2 2h4"/></svg>
          <span style="white-space:nowrap;overflow:hidden;text-overflow:ellipsis;">${f.name.replace(/</g,'&lt;')}.txt</span>
        </div>
        ${f.fed ? `<span style="display:inline-flex;align-items:center;gap:4px;background-color:#E7F3EA;color:#4A8B5C;padding:2px 7px;border-radius:7px;font-family:Bahnschrift SemiBold SemiConden;font-size:10px;white-space:nowrap;">${fedCheckSvg}ALREADY FED</span>` : `<span style="color:#8C877E;font-family:Bahnschrift SemiBold SemiConden;font-size:10.5px;">${f.content.length}B</span>`}
      </div>
      <div style="font-family:Georgia, serif;font-size:12px;color:#8C877E;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;">${f.content.replace(/</g,'&lt;') || 'Empty .txt file'}</div>
    </div>`).join('');

  const a = txtFiles.find(f => f.id === activeTxtId);
  document.getElementById('TxtFileNameInput').value = a ? a.name : '';
  document.getElementById('TxtEditorContent').value = a ? a.content : '';
  document.getElementById('TxtStatsLabel').textContent = `${a ? a.content.length : 0} CHARS · PLAIN TEXT (.TXT)`;

  const feedBtn = document.getElementById('FeedAiBtn');
  const statusEl = document.getElementById('TxtFeedStatusLabel');
  if (a && a.fed) {
    feedBtn.innerHTML = `${fedCheckSvg}<span style="color:#4A8B5C;">ALREADY FED</span>`;
    statusEl.style.color = '#4A8B5C';
    statusEl.innerHTML = `${fedCheckSvg}<span>SAVED & ALREADY FED TO AI</span>`;
  } else {
    feedBtn.innerHTML = `${claudeStarSvg}<span>FEED AI</span>`;
    statusEl.style.color = '#D97757';
    statusEl.innerHTML = `<svg xmlns="http://www.w3.org/2000/svg" width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="10"/><path d="M12 16v-4"/><path d="M12 8h.01"/></svg><span>READY TO FEED</span>`;
  }
}
function select_txt_file(id){ activeTxtId = id; render_txt_vault(); }
function create_new_txt(){ const id = Date.now(); txtFiles.unshift({ id, name: 'study_data_' + (txtFiles.length + 1), content: '', fed: false }); activeTxtId = id; render_txt_vault(); }
function update_active_txt(){ const a = txtFiles.find(f => f.id === activeTxtId); if (!a) return; a.name = document.getElementById('TxtFileNameInput').value.replace(/\.txt$/i,'').trim() || 'untitled'; a.content = document.getElementById('TxtEditorContent').value; render_txt_vault(); }
function upload_txt_files(e){
  Array.from(e.target.files || []).forEach(file => {
    if (!file.name.toLowerCase().endsWith('.txt')) return;
    const r = new FileReader(); r.onload = ev => { const id = Date.now() + Math.random(); txtFiles.unshift({ id, name: file.name.replace(/\.txt$/i,''), content: String(ev.target.result || ''), fed: false }); activeTxtId = id; render_txt_vault(); }; r.readAsText(file);
  }); e.target.value = '';
}
function delete_active_txt(){ txtFiles = txtFiles.filter(f => f.id !== activeTxtId); activeTxtId = txtFiles[0]?.id || null; render_txt_vault(); }
function feed_notes_to_ai(){
  const a = txtFiles.find(f => f.id === activeTxtId); if (!a || !a.content.trim()) return;
  a.fed = true;
  const fedName = a.name.endsWith('_ai_fed') ? a.name : `${a.name}_ai_fed`;
  const existing = txtFiles.find(f => f.name === fedName);
  if (existing) { existing.content = a.content; existing.fed = true; }
  else { txtFiles.unshift({ id: Date.now(), name: fedName, content: a.content, fed: true }); }
  render_txt_vault();
}

/* QUIZ */
function render_quiz_chapters(){
  const list = document.getElementById('QuizChaptersList');
  if (!txtFiles.length) { list.innerHTML = '<span style="font-family:Georgia, serif;font-size:14px;color:#8C877E;">No .txt files in Notes.</span>'; return; }
  if (!txtFiles.some(f => f.id === selectedQuizChapterId)) selectedQuizChapterId = txtFiles[0].id;
  const docSvg = '<svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M15 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V7Z"/><path d="M14 2v4a2 2 0 0 0 2 2h4"/></svg>';
  list.innerHTML = txtFiles.map(f => `<button onclick="selectedQuizChapterId=${f.id};render_quiz_chapters();" class="PillBtn ${f.id === selectedQuizChapterId ? 'ActivePill' : ''}">${docSvg}<span>${f.name.replace(/</g,'&lt;')}.txt</span></button>`).join('');
}
function set_quiz_variant(v, btn){ selectedQuizVariant = v; document.querySelectorAll('.QuizVariantPill').forEach(b => b.classList.remove('ActivePill')); btn.classList.add('ActivePill'); }
function set_quiz_time(m, btn){ quizDurationMins = m; document.getElementById('CustomQuizHrs').value = ''; document.getElementById('CustomQuizMins').value = ''; document.querySelectorAll('.QuizTimePill').forEach(b => b.classList.remove('ActivePill')); btn.classList.add('ActivePill'); }
function set_custom_quiz_time(){ const h = parseInt(document.getElementById('CustomQuizHrs').value,10)||0, m = parseInt(document.getElementById('CustomQuizMins').value,10)||0; if (h*60+m > 0) { quizDurationMins = h*60+m; document.querySelectorAll('.QuizTimePill').forEach(b => b.classList.remove('ActivePill')); } }

function generate_quiz_structure(){
  const file = txtFiles.find(f => f.id === selectedQuizChapterId); if (!file) return;
  document.getElementById('QuizSetupBox').style.display = 'none';
  document.getElementById('QuizStructureBox').style.display = 'none';
  document.getElementById('QuizThinkingBox').style.display = 'flex';

  setTimeout(() => {
    document.getElementById('QuizThinkingBox').style.display = 'none';
    const timeLabel = quizDurationMins === -1 ? 'INFINITE TIME' : `${quizDurationMins} MIN`;
    generatedItems.unshift({ id: Date.now(), title: `${file.name}.txt (${selectedQuizVariant})`, type: 'QUIZ', meta: `${selectedQuizVariant.toUpperCase()} · ${timeLabel}` });

    clearInterval(quizClockInterval);
    const badge = document.getElementById('QuizTimerBadge');
    badge.style.display = 'flex';
    if (quizDurationMins === -1) {
      document.getElementById('QuizClockText').textContent = '∞ INFINITE';
    } else {
      let secs = quizDurationMins * 60;
      const tick = () => { document.getElementById('QuizClockText').textContent = `${String(Math.floor(secs/60)).padStart(2,'0')}:${String(secs%60).padStart(2,'0')}`; };
      tick();
      quizClockInterval = setInterval(() => { if (secs > 0) { secs--; tick(); } else clearInterval(quizClockInterval); }, 1000);
    }

    const lines = file.content.split('\n').map(l => l.trim()).filter(l => l && !l.endsWith(':'));
    quizSlides = lines.length ? lines : [`Core concept from ${file.name}.txt`];
    quizSlideIdx = 0;

    document.getElementById('QuizStructureMeta').textContent = `${file.name.toUpperCase()}.TXT · ${selectedQuizVariant.toUpperCase()} · ${timeLabel}`;
    render_single_quiz_slide();
    document.getElementById('QuizStructureBox').style.display = 'flex';
  }, 700);
}

function render_single_quiz_slide(){
  const line = quizSlides[quizSlideIdx];
  const topic = line.replace(/^[-*0-9.)\s]+/, '').split(/[:=]|->/)[0].trim();
  document.getElementById('QuizSingleStepBadge').textContent = `QUESTION ${quizSlideIdx + 1} OF ${quizSlides.length}`;

  let fieldHtml = '';
  if (selectedQuizVariant === 'MCQ') {
    fieldHtml = `<div style="display:grid;grid-template-columns:1fr 1fr;gap:10px;margin-top:10px;">
      ${['Option A','Option B','Option C','Option D'].map(o => `<button onclick="this.parentElement.querySelectorAll('button').forEach(b=>b.classList.remove('ActivePill'));this.classList.add('ActivePill');" class="PillBtn" style="justify-content:flex-start;padding:11px 14px;font-family:Georgia, serif;font-size:14px;">○ ${o}</button>`).join('')}
    </div>`;
  } else if (selectedQuizVariant === 'Word') {
    fieldHtml = `<input type="text" placeholder="Type one-word / short answer..." style="width:100%;margin-top:10px;padding:12px 14px;border:1px solid #E2DDD4;border-radius:12px;background-color:#F4F3EE;font-family:Georgia, serif;font-size:15px;color:#2E2C29;box-sizing:border-box;outline:none;">`;
  } else {
    fieldHtml = `<textarea rows="4" placeholder="Write lined response..." style="width:100%;margin-top:10px;padding:10px 14px;border:1px solid #E2DDD4;border-radius:12px;background-color:#F4F3EE;background-image:repeating-linear-gradient(transparent, transparent 27px, #E2DDD4 28px);line-height:28px;font-family:Georgia, serif;font-size:15px;color:#2E2C29;box-sizing:border-box;outline:none;resize:none;"></textarea>`;
  }

  document.getElementById('QuizStructureBody').innerHTML = `
    <div style="padding:4px 0;">
      <div style="font-family:Bahnschrift SemiBold SemiConden;font-size:12px;color:#D97757;">Q${quizSlideIdx + 1} · ${selectedQuizVariant.toUpperCase()}</div>
      <div style="font-family:Georgia, serif;font-size:18px;color:#2E2C29;margin-top:6px;line-height:1.5;">Explain or identify: <b>${topic.replace(/</g,'&lt;')}</b></div>
      ${fieldHtml}
    </div>`;

  document.getElementById('QuizPrevQBtn').style.visibility = quizSlideIdx > 0 ? 'visible' : 'hidden';
  document.getElementById('QuizNextQBtn').querySelector('span').textContent = quizSlideIdx + 1 < quizSlides.length ? 'NEXT' : 'FINISH';
}

function step_quiz_slide(dir){
  if (dir === 1 && quizSlideIdx + 1 >= quizSlides.length) { reset_quiz_view(); return; }
  quizSlideIdx = Math.max(0, Math.min(quizSlides.length - 1, quizSlideIdx + dir));
  render_single_quiz_slide();
}

function reset_quiz_view(){
  clearInterval(quizClockInterval);
  document.getElementById('QuizTimerBadge').style.display = 'none';
  document.getElementById('QuizStructureBox').style.display = 'none';
  document.getElementById('QuizSetupBox').style.display = 'flex';
  render_quiz_chapters();
}

/* CALENDER */
function render_calender(){
  const grid = document.getElementById('CalDaysGrid');
  let html = '<div></div><div></div>';
  for (let d = 1; d <= 31; d++) {
    const cls = d === selectedCalDay ? 'CalActive' : (calEvents[d]?.length ? 'CalEvent' : '');
    html += `<div onclick="selectedCalDay=${d};render_calender();" class="CalCell ${cls}">${d}</div>`;
  }
  grid.innerHTML = html;
  document.getElementById('CalSelectedBadge').textContent = `DEC ${selectedCalDay}, 2026`;
  const list = calEvents[selectedCalDay] || [];
  document.getElementById('CalEventsList').innerHTML = list.length
    ? list.map(ev => `<div style="background-color:#FFFFFF;border:1px solid #E2DDD4;border-radius:12px;padding:10px 13px;font-family:Georgia, serif;font-size:14px;color:#2E2C29;">• ${ev.replace(/</g,'&lt;')}</div>`).join('')
    : '<div style="font-family:Georgia, serif;font-size:14px;color:#8C877E;">No study sessions scheduled.</div>';
}
function add_cal_event(){
  const inp = document.getElementById('CalNewEventInput'), v = inp.value.trim(); if (!v) return;
  calEvents[selectedCalDay] = [...(calEvents[selectedCalDay] || []), v];
  inp.value = ''; render_calender();
}

/* TASKS */
function render_tasks(){
  const doneCount = studyTasks.filter(t => t.done).length;
  document.getElementById('TaskProgressBadge').textContent = `${doneCount} / ${studyTasks.length} COMPLETED`;
  const list = studyTasks.filter(t => activeTaskFilter === 'ALL' || (activeTaskFilter === 'DONE' ? t.done : !t.done));
  document.getElementById('TasksListContainer').innerHTML = list.map(t => `
    <div class="TaskRow ${t.done ? 'TaskDone' : ''}">
      <div onclick="toggle_task(${t.id})" style="display:flex;align-items:center;gap:12px;cursor:pointer;flex:1;">
        ${t.done
          ? '<svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#D97757" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="10"/><path d="m9 12 2 2 4-4"/></svg>'
          : '<svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#8C877E" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="10"/></svg>'}
        <span class="TaskTitle" style="font-family:Georgia, serif;font-size:15.5px;color:#2E2C29;">${t.title.replace(/</g,'&lt;')}</span>
      </div>
      <div style="display:flex;align-items:center;gap:8px;">
        <span style="font-family:Bahnschrift SemiBold SemiConden;font-size:11px;color:#D97757;background-color:#F3F0EA;padding:3px 9px;border-radius:8px;">${t.tag}</span>
        <button onclick="delete_task(${t.id})" style="background:transparent;border:none;color:#8C877E;cursor:pointer;display:flex;align-items:center;" title="Remove">
          <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M3 6h18"/><path d="M19 6v14c0 1-1 2-2 2H7c-1 0-2-1-2-2V6"/></svg>
        </button>
      </div>
    </div>`).join('');
}
function add_study_task(){
  const inp = document.getElementById('NewTaskInput'), title = inp.value.trim(); if (!title) return;
  studyTasks.unshift({ id: Date.now(), title, tag: document.getElementById('NewTaskTag').value, done: false });
  inp.value = ''; render_tasks();
}
function toggle_task(id){ const t = studyTasks.find(x => x.id === id); if (t) { t.done = !t.done; render_tasks(); } }
function delete_task(id){ studyTasks = studyTasks.filter(x => x.id !== id); render_tasks(); }
function filter_tasks(f, btn){ activeTaskFilter = f; document.querySelectorAll('.TaskFilterPill').forEach(b => b.classList.remove('ActivePill')); btn.classList.add('ActivePill'); render_tasks(); }

/* REPORTER */
function render_reporter(){
  document.getElementById('RepQuizCount').innerHTML = `${generatedItems.filter(i => i.type === 'QUIZ').length} <span style="font-size:14px;color:#D97757;">SETS</span>`;
  document.getElementById('RepFedCount').innerHTML = `${txtFiles.filter(f => f.fed).length} <span style="font-size:14px;color:#4A8B5C;">FED</span>`;
  const days = [['MON',65],['TUE',85],['WED',45],['THU',95],['FRI',70],['SAT',90],['SUN',40]];
  document.getElementById('ReporterBars').innerHTML = days.map(([d, pct]) => `
    <div style="flex:1;display:flex;flex-direction:column;align-items:center;gap:6px;height:100%;justify-content:flex-end;">
      <div style="width:100%;max-width:44px;height:${pct}%;background-color:${d === 'SAT' ? '#D97757' : '#EDEAE3'};border:1px solid #E2DDD4;border-radius:10px;"></div>
      <span style="font-family:Bahnschrift SemiBold SemiConden;font-size:11px;color:${d === 'SAT' ? '#D97757' : '#8C877E'};">${d}</span>
    </div>`).join('');
}
