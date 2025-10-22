
import * as Library from './library.js';
import * as Author from './author.js';
import * as Learn from './learn.js';
import * as Exporter from './exportImport.js';
import {loadIndex, saveIndex} from './storage.js';
import { $ } from './ui.js';


window.app = {
  showLibrary(){ showView('libraryView'); Library.renderLibrary(); },
  refreshLibrary(){ Library.renderLibrary(); },
  goToAuthor(id){ showView('authorView'); Author.openAuthor(id); },
  goToLearn(id){ showView('learnView'); Learn.openLearn(id); },
  triggerExport(capsule){ Exporter.exportCapsuleJSON(capsule); }
};

function showView(id){
  document.querySelectorAll('.view').forEach(v=> v.classList.add('d-none'));
  document.getElementById(id).classList.remove('d-none');
}

document.addEventListener('DOMContentLoaded', ()=>{
  
  $('#newCapsuleBtn').onclick = ()=> window.app.goToAuthor(null);
  document.getElementById('importBtn').onclick = ()=> $('#importFile').click();
  $('#importFile').onchange = async (ev)=>{
    const f = ev.target.files[0];
    if(!f) return;
    try{
      const obj = await import('./exportImport.js').then(m=> m.importCapsuleFile(f));
      
      const id = obj.id || (obj.meta && obj.meta.title ? obj.meta.title.toLowerCase().replace(/[^a-z0-9]+/g,'-') + '-' + Math.random().toString(36).slice(2,6) : 'imp-'+Date.now());
      obj.id = id; obj.updatedAt = new Date().toISOString();
      
      const {saveCapsule} = await import('./storage.js');
      saveCapsule(id, obj);
      const idx = loadIndex();
      idx.unshift({ id, title: obj.meta.title, subject: obj.meta.subject, level: obj.meta.level, updatedAt: obj.updatedAt });
      saveIndex(idx);
      alert('Imported');
      window.app.showLibrary();
      window.app.refreshLibrary();
    }catch(err){ alert('Import error: '+err.message); }
  };

  
  const themeBtn = $('#themeToggle');
  themeBtn.onclick = ()=>{
    document.body.classList.toggle('light');
    themeBtn.textContent = document.body.classList.contains('light')? 'Dark':'Light';
  };

  
  document.getElementById('capsuleGrid').onclick = Library.handleLibraryClick;

  
  document.getElementById('prevFlash').onclick = ()=> Learn.prevFlash();
  document.getElementById('nextFlash').onclick = ()=> Learn.nextFlash();
  document.getElementById('markKnown').onclick = ()=> Learn.markKnown();
  document.getElementById('markUnknown').onclick = ()=> Learn.markUnknown();

  
  document.getElementById('clearAllBtn').onclick = ()=>{
    if(confirm('Remove all saved capsules?')){ localStorage.clear(); window.app.showLibrary(); window.app.refreshLibrary(); }
  };

  
  window.app.showLibrary();
});
