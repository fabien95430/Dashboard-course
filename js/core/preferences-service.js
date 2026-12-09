(()=>{
'use strict';
/* Préférences d'affichage (Réglages › Préférences) : tri de Ma liste, ouverture, catalogue, favoris.
   Le compte les partage entre ses appareils : Supabase pour les familles (js/family/family-service.js),
   Home Assistant pour l'administrateur (js/core/app.js). Une valeur reçue d'un autre appareil passe
   par adopt(), qui prévient l'application par l'événement courses:preferences-changed. */

const STORAGE_KEY='courses-preferences-v1';
// Date du dernier enregistrement sur cet appareil (ou de la version adoptée) : la plus récente l'emporte.
const UPDATED_AT_KEY='courses-preferences-updated-at-v1';
const CHANGED_EVENT='courses:preferences-changed';
const DEFAULTS=Object.freeze({
  listSort:'added',
  startView:'list',
  hideAdded:false,
  smartFavorites:true
});
const LIST_SORTS=Object.freeze(['added','category','alpha']);
const START_VIEWS=Object.freeze(['list','catalog']);

function normalize(value={}){
  const saved=value&&typeof value==='object'&&!Array.isArray(value)?value:{};
  return {
    listSort:LIST_SORTS.includes(saved.listSort)?saved.listSort:DEFAULTS.listSort,
    startView:START_VIEWS.includes(saved.startView)?saved.startView:DEFAULTS.startView,
    hideAdded:saved.hideAdded===true,
    smartFavorites:saved.smartFavorites!==false
  };
}
function read(){
  let saved={};
  try{saved=JSON.parse(localStorage.getItem(STORAGE_KEY)||'{}')||{}}catch(_){saved={}}
  return normalize(saved);
}
function updatedAt(){
  let at=0;
  try{at=Math.floor(Number(localStorage.getItem(UPDATED_AT_KEY)))}catch(_){at=0}
  return Number.isFinite(at)&&at>0?at:0;
}
function store(normalized,at){
  localStorage.setItem(STORAGE_KEY,JSON.stringify(normalized));
  if(at>0)localStorage.setItem(UPDATED_AT_KEY,String(at));
}
/* Enregistrement depuis cet appareil : horodaté pour le partage avec les autres appareils du compte. */
function writePreferences(value){
  const normalized=normalize(value);
  store(normalized,Date.now());
  return normalized;
}
/* Version venue d'un autre appareil du compte : enregistrée sans nouvel horodatage (elle garde le sien),
   puis signalée à l'application si l'affichage change. */
function adopt(value,at=0){
  const before=JSON.stringify(read());
  const normalized=normalize(value);
  const stamp=Math.floor(Number(at));
  store(normalized,Number.isFinite(stamp)?stamp:0);
  if(JSON.stringify(normalized)!==before&&typeof window.dispatchEvent==='function'&&typeof CustomEvent==='function'){
    window.dispatchEvent(new CustomEvent(CHANGED_EVENT,{detail:{preferences:normalized}}));
  }
  return normalized;
}

const api=Object.freeze({
  defaults:DEFAULTS,
  storageKey:STORAGE_KEY,
  changedEvent:CHANGED_EVENT,
  normalize,
  read,
  write:writePreferences,
  updatedAt,
  adopt
});
Object.defineProperty(window,'COURSES_PREFERENCES',{
  value:api,
  configurable:false,
  enumerable:false,
  writable:false
});
})();
