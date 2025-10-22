


import {slugify} from './utils.js';
const prefix = 'pc_';
export const listKey = prefix + 'capsules_index';
export const progressKey = (id)=> prefix + 'progress_' + id;
export const capsuleKey = (id)=> prefix + 'capsule_' + id;

export const loadIndex = ()=> {
  try{ return JSON.parse(localStorage.getItem(listKey) || '[]'); }catch(e){ return []; }
};
export const saveIndex = (arr)=> localStorage.setItem(listKey, JSON.stringify(arr));

export const saveCapsule = (id, obj)=>{
  localStorage.setItem(capsuleKey(id), JSON.stringify(obj));
};

export const loadCapsule = (id)=>{
  try{ return JSON.parse(localStorage.getItem(capsuleKey(id))); }catch(e){ return null; }
};

export const deleteCapsule = (id)=>{
  localStorage.removeItem(capsuleKey(id));
  const idx = loadIndex().filter(i=>i.id!==id);
  saveIndex(idx);
  localStorage.removeItem(progressKey(id));
};

export const saveProgress = (id, progressObj)=>{
  localStorage.setItem(progressKey(id), JSON.stringify(progressObj));
};
export const loadProgress = (id)=>{
  try{ return JSON.parse(localStorage.getItem(progressKey(id)) || '{}'); }catch(e){return {};}
};
