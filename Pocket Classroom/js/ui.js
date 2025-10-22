

export const $ = (s)=> document.querySelector(s);
export const $all = (s)=> Array.from(document.querySelectorAll(s));
export const create = (tag, attrs={}, text='')=>{
  const el = document.createElement(tag);
  for(const k in attrs) el.setAttribute(k, attrs[k]);
  if(text) el.textContent = text;
  return el;
};
