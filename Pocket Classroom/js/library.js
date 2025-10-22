

import {loadIndex, loadCapsule, deleteCapsule, saveIndex} from './storage.js';
import {timeAgo, slugify} from './utils.js';
import { $ } from './ui.js';

const grid = $('#capsuleGrid');
const emptyState = $('#emptyState');

export function renderLibrary()
{
  const idx = loadIndex();
  grid.innerHTML = '';
  if(!idx.length){ emptyState.classList.remove('d-none'); return; } 
  emptyState.classList.add('d-none');
  idx.forEach(item=>{
    const col = document.createElement('div'); col.className='col-12 col-md-6 col-lg-4';
    const card = document.createElement('div'); card.className='card p-3 h-100 card-pulse bg-body-secondary text-body';
    const body = document.createElement('div'); body.className='card-body';
    body.innerHTML = `<h5 class="card-title">${item.title}</h5>
      <p class="small-muted mb-1">${item.subject || ''} · <span class="badge bg-info text-dark">${item.level}</span></p>
      <p class="small-muted">Updated ${timeAgo(item.updatedAt)}</p>`;
    const foot = document.createElement('div'); foot.className='mt-2 d-flex justify-content-between';
    const left = document.createElement('div');
    left.innerHTML = `<button class="btn btn-sm btn-primary me-1" data-action="learn" data-id="${item.id}">Learn</button>
                      <button class="btn btn-sm btn-outline-dark me-1" data-action="edit" data-id="${item.id}">Edit</button>`;
    const right = document.createElement('div');
    right.innerHTML = `<button class="btn btn-sm btn-outline-secondary me-1" data-action="export" data-id="${item.id}">Export</button>
                       <button class="btn btn-sm btn-danger" data-action="delete" data-id="${item.id}">Delete</button>`;
    foot.appendChild(left); foot.appendChild(right);
    card.appendChild(body); card.appendChild(foot); col.appendChild(card); grid.appendChild(col);
  });
}

export function handleLibraryClick(e)
{
  const btn = e.target.closest('button');
  if(!btn) return;
  const id = btn.dataset.id;
  const action = btn.dataset.action;
  if(action==='delete'){ if(confirm('Delete capsule?')){ deleteCapsule(id); renderLibrary(); } }
  else if(action==='learn'){ window.app.goToLearn(id); }
  else if(action==='edit'){ window.app.goToAuthor(id); }
  else if(action==='export'){ const caps = loadCapsule(id); window.app.triggerExport(caps); }
}
