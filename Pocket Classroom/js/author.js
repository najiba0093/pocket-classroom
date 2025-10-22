

import {loadIndex, saveIndex, saveCapsule, loadCapsule} from './storage.js';
import {slugify} from './utils.js';
import { $ } from './ui.js';

const form = $('#authorForm');
const titleIn = $('#capsuleTitle'); const subj = $('#capsuleSubject'); const level = $('#capsuleLevel');
const desc = $('#capsuleDesc'); const notesArea = $('#notesArea');
const flashList = $('#flashcardsList'); const addFlash = $('#addFlashBtn');
const quizList = $('#quizList'); const addQuiz = $('#addQuizBtn');
let editingId = null;

function makeFlashRow(f= {front:'', back:''})
{
  const id = Math.random().toString(36).slice(2,9);
  const el = document.createElement('div'); el.className='list-group-item';
  el.innerHTML = `<div class="d-flex gap-2">
    <input class="form-control form-control-sm flash-front" placeholder="Front" value="${f.front}">
    <input class="form-control form-control-sm flash-back" placeholder="Back" value="${f.back}">
    <button class="btn btn-sm btn-outline-danger remove">X</button>
  </div>`;
  el.querySelector('.remove').onclick = ()=> el.remove();
  return el;
}

function makeQuizRow(q={q:'', choices:['','','',''], correct:0})
{
  const id = Math.random().toString(36).slice(2,9);
  const el = document.createElement('div'); el.className='card card-body mb-2';
  el.innerHTML = `<div class="mb-2"><input class="form-control form-control-sm q-text" placeholder="Question" value="${q.q}"></div>
    <div class="d-flex gap-1 mb-2">
      ${['A','B','C','D'].map((l,i)=>`<input class="form-control form-control-sm choice" placeholder="${l}" value="${q.choices[i]||''}">`).join('')}
    </div>
    <div class="mb-2"><select class="form-select form-select-sm correct">
      <option value="0">A</option><option value="1">B</option><option value="2">C</option><option value="3">D</option>
    </select></div>
    <button class="btn btn-sm btn-outline-danger remove">Remove</button>`;
  el.querySelector('.correct').value = q.correct||0;
  el.querySelector('.remove').onclick = ()=> el.remove();
  return el;
}

export function openAuthor(id=null)
{
  editingId = id;

  flashList.innerHTML=''; quizList.innerHTML='';
  if(id){
    const caps = loadCapsule(id);
    titleIn.value = caps.meta.title || '';
    subj.value = caps.meta.subject || '';
    level.value = caps.meta.level || 'Beginner';
    desc.value = caps.meta.description || '';
    notesArea.value = (caps.notes||[]).join('\n');
    (caps.flashcards||[]).forEach(f=> flashList.appendChild(makeFlashRow(f)));
    (caps.quiz||[]).forEach(q=> quizList.appendChild(makeQuizRow(q)));
  } else {
    titleIn.value=''; subj.value=''; level.value='Beginner'; desc.value=''; notesArea.value='';
  }
}

addFlash.onclick = ()=> flashList.appendChild(makeFlashRow());
addQuiz.onclick = ()=> quizList.appendChild(makeQuizRow());

document.getElementById('cancelAuthorBtn').onclick = ()=>{
  window.app.showLibrary();
};

document.getElementById('saveCapsuleBtn').onclick = (ev)=>{
  ev.preventDefault();
  const title = titleIn.value.trim();
  if(!title){ alert('Title required'); return; }
  const meta = { title, subject: subj.value.trim(), level: level.value, description: desc.value.trim() };
  const notes = notesArea.value.split('\n').map(s=>s.trim()).filter(Boolean);
  const flashcards = Array.from(flashList.querySelectorAll('.list-group-item')).map(li=>{
    return { front: li.querySelector('.flash-front').value.trim(), back: li.querySelector('.flash-back').value.trim() };
  }).filter(f=> f.front || f.back);
  const quiz = Array.from(quizList.querySelectorAll('.card')).map(card=>{
    return {
      q: card.querySelector('.q-text').value.trim(),
      choices: Array.from(card.querySelectorAll('.choice')).map(c=>c.value.trim()),
      correct: Number(card.querySelector('.correct').value)
    };
  }).filter(q=> q.q && q.choices.some(Boolean));
  if(!notes.length && !flashcards.length && !quiz.length){ alert('At least notes, flashcards, or quiz required'); return; }
  const id = editingId || slugify(title) + '-' + Math.random().toString(36).slice(2,6);
  const capsule = { schema:'pocket-classroom/v1', id, meta, notes, flashcards, quiz, updatedAt: new Date().toISOString() };
  saveCapsule(id, capsule);
  const idx = loadIndex();
  const existing = idx.find(i=>i.id===id);
  const entry = { id, title: meta.title, subject: meta.subject, level: meta.level, updatedAt: capsule.updatedAt };
  if(existing){
    Object.assign(existing, entry);
  } else idx.unshift(entry);
  saveIndex(idx);
  window.app.showLibrary();
  window.app.refreshLibrary();
};
