

import {loadCapsule, saveProgress, loadProgress} from './storage.js';
import { $ } from './ui.js';

let current = null;
let flashIndex = 0;
let flipped = false;
let knownSet = new Set();

export function openLearn(id)
{
  if(!id) return;
  current = loadCapsule(id);
  if(!current) return;
  $('#learnTitle').textContent = current.meta.title;
  $('#learnMeta').textContent = `${current.meta.subject || ''} · ${current.meta.level}`;
  
  const sel = $('#capsuleSelect');
  sel.innerHTML = `<option value="${current.id}" selected>${current.meta.title}</option>`;
  renderNotes();
  initFlashcards();
  renderQuiz();
}

function renderNotes()
{
  const ol = $('#notesRender'); ol.innerHTML='';
  const notes = current.notes || [];
  notes.forEach(n=>{
    const li = document.createElement('li'); li.innerHTML = n;
    ol.appendChild(li);
  });
}

function initFlashcards()
{
  const container = $('#flashCardContainer');
  flashIndex = 0; flipped=false; knownSet = new Set(loadProgress(current.id).knownFlashcards || []);
  renderFlash();
}

function renderFlash()
{
  const container = $('#flashCardContainer'); container.innerHTML='';
  const fc = (current.flashcards||[]);
  if(!fc.length){ container.innerHTML = '<p class="small-muted">No flashcards</p>'; return; }
  const card = document.createElement('div'); card.className='flashcard';
  card.innerHTML = `<div class="flashcard-inner">
    <div class="flash-face flash-front"><div><h5>${fc[flashIndex].front || ''}</h5></div></div>
    <div class="flash-face flash-back"><div>${fc[flashIndex].back || ''}</div></div>
  </div>`;
  card.onclick = ()=> { card.classList.toggle('flipped'); };
  container.appendChild(card);
}

export function nextFlash(n=1)
{
  const total = (current.flashcards||[]).length;
  flashIndex = (flashIndex + n + total) % total;
  renderFlash();
}

export function prevFlash(){ nextFlash(-1); }

export function markKnown()
{
  knownSet.add(flashIndex);
  saveProgress(current.id, { bestScore: loadProgress(current.id).bestScore || 0, knownFlashcards: Array.from(knownSet) });
  alert('Marked known');
}
export function markUnknown()
{
  knownSet.delete(flashIndex);
  saveProgress(current.id, { bestScore: loadProgress(current.id).bestScore || 0, knownFlashcards: Array.from(knownSet) });
  alert('Marked unknown');
}


function renderQuiz()
{
  const ctn = $('#quizContainer'); ctn.innerHTML='';
  const questions = current.quiz || [];
  if(!questions.length){ ctn.innerHTML = '<p class="small-muted">No quiz questions</p>'; return; }
  let idx=0, score=0;
  function showQuestion(){
    ctn.innerHTML = '';
    const q = questions[idx];
    const card = document.createElement('div'); card.className='card card-body';
    card.innerHTML = `<h5>Q ${idx+1}: ${q.q}</h5>
      <div class="list-group my-2">${q.choices.map((ch,i)=>`<button class="list-group-item list-group-item-action" data-i="${i}">${ch || '(empty)'}</button>`).join('')}</div>
      <div id="qFeedback" class="mt-2 small-muted"></div>`;
    ctn.appendChild(card);
    card.querySelectorAll('button[data-i]').forEach(b=>{
      b.onclick = ()=>{
        const chosen = Number(b.dataset.i);
        if(chosen === q.correct){ score++; b.classList.add('list-group-item-success'); }
        else { b.classList.add('list-group-item-danger'); card.querySelectorAll('button[data-i]')[q.correct].classList.add('list-group-item-success'); }
        setTimeout(()=>{
          idx++;
          if(idx<questions.length) showQuestion();
          else finish();
        }, 700);
      };
    });
  }
  function finish(){
    const pct = Math.round((score/questions.length)*100);
    ctn.innerHTML = `<div class="p-3"><h4>Score: ${pct}%</h4><p class="small-muted">Questions answered: ${questions.length}</p></div>`;
    const prev = loadProgress(current.id).bestScore || 0;
    if(pct>prev){ saveProgress(current.id, { bestScore: pct, knownFlashcards: loadProgress(current.id).knownFlashcards || [] }); }
  }
  showQuestion();
}
