(() => {
'use strict';
/* Affichage de Ma liste (propriétaire) : lignes, progression, corbeille et gestes (glisser, déplacer).
   js/core/app.js garde les données, l'achat, la suppression et l'ordre enregistré, et les fournit à create(). */
const esc=window.COURSES_TEXT.escape;
const {sprite,bindFallbacks:bindProductImageFallbacks}=window.COURSES_PRODUCT_IMAGES;
// Glisser pour supprimer : js/ui/app-ui.js, partagé avec le Planning.
const beginSwipeDelete=window.COURSES_SWIPE_DELETE.begin;
function create({view,isBusy,norm,groups:listGroups,visibleGroups,productFor,emitListChanged,syncProductSelection,toast,
  removeGroup,undoPurchase,changeQuantity,persistReorder}){
function notifyListRendered(){
  document.dispatchEvent(new CustomEvent('courses:list-rendered'));
}
let listRenderStructureSignature='';
function listStructureSignature(rows,showCategorySections){
  return (showCategorySections?'category':'flat')+'\u0002'+rows.map(group=>{
    const product=productFor(group.summary);
    return [
      norm(group.summary),
      group.summary,
      product?.category||'Autres',
      product?.sub||product?.category||'Article',
      product?sprite(product,true):'<span class="unknown">•</span>',
      group.count>1?'quantite':''
    ].join('\u0000');
  }).join('\u0001');
}
function patchListRowState(row,group){
  const key=norm(group.summary),busy=isBusy(key);
  let changed=false;
  if(row.classList.contains('is-busy')!==busy){row.classList.toggle('is-busy',busy);changed=true}
  const check=row.querySelector('.purchase-check');
  if(check&&check.disabled!==busy){check.disabled=busy;changed=true}
  // Le sélecteur n'existe que pour une quantité > 1 ; son apparition change la structure (rendu complet).
  const quantity=row.querySelector('.list-qty'),desiredQuantity=String(group.count);
  if(quantity&&quantity.textContent!==desiredQuantity){quantity.textContent=desiredQuantity;changed=true}
  return changed;
}
function patchRenderedListRows(root,rows,structureSignature){
  if(!root||!rows.length||structureSignature!==listRenderStructureSignature)return false;
  const rendered=[...root.querySelectorAll('.list-row')];
  if(rendered.length!==rows.length)return false;
  const compatible=rows.every((group,index)=>{
    const row=rendered[index],key=norm(group.summary);
    return row?.dataset?.key===key&&row.dataset.name===group.summary;
  });
  if(!compatible)return false;
  let changed=false;
  rows.forEach((group,index)=>{if(patchListRowState(rendered[index],group))changed=true});
  updateListReorderAvailability(root);
  if(changed)notifyListRendered();
  return true;
}
/* Les articles achetés disparaissent de la liste HA. On conserve uniquement
   le nombre coché pendant cette session, sans mémoriser les noms des produits. */
let listProgressSession=null;
function updateListProgress(groups=listGroups()){
  const el=document.getElementById('listProgress');
  if(!el)return;
  const scope=view.scope;
  if(!scope||view.loading||view.failed){el.hidden=true;return}
  const storageKey='courses-list-progress-v1:'+scope;
  if(!listProgressSession||listProgressSession.scope!==scope){
    let saved=null;
    try{saved=JSON.parse(sessionStorage.getItem(storageKey)||'null')}catch(_){}
    listProgressSession={scope,done:Math.max(0,Math.min(9999,Math.trunc(Number(saved?.done)||0))),remaining:Number.isInteger(saved?.remaining)?saved.remaining:null};
  }
  const remaining=groups.length;
  // Une nouvelle liste après la fin des courses démarre à zéro.
  if(listProgressSession.remaining===0&&remaining>0&&listProgressSession.done>0)listProgressSession.done=0;
  listProgressSession.remaining=remaining;
  const done=listProgressSession.done,total=done+remaining;
  el.hidden=total===0;
  if(!total)return;
  const fill=document.getElementById('listProgressFill'),label=document.getElementById('listProgressCount');
  if(fill)fill.style.width=(100*done/total)+'%';
  if(label)label.textContent=done+' / '+total;
  el.setAttribute('aria-valuemax',String(total));
  el.setAttribute('aria-valuenow',String(done));
  el.setAttribute('aria-valuetext',done+' article'+(done>1?'s':'')+' coché'+(done>1?'s':'')+' sur '+total);
  try{sessionStorage.setItem(storageKey,JSON.stringify({done,remaining}))}catch(_){}
}
document.addEventListener('courses:purchase-settled',()=>{
  const groups=listGroups();
  updateListProgress(groups);
  if(!listProgressSession)return;
  listProgressSession.done+=1;
  updateListProgress(groups);
});
function renderList(){
  const groups=listGroups(),needle=norm(view.query);
  emitListChanged(groups);
  updateListProgress(groups);
  const rows=visibleGroups(groups);
  const canReorder=rows.length>1;
  const el=document.getElementById('listItems');
  if(!el)return;
  const count=document.getElementById('listCount');if(count)count.textContent=rows.length+' article'+(rows.length>1?'s':'');
  if(view.loading&&!groups.length){
    closeListRowMenu();
    listRenderStructureSignature='';
    el.innerHTML='<div class="empty"><span class="spinner"></span>Synchronisation…</div>';
    notifyListRendered();
    return;
  }
  if(!rows.length){
    closeListRowMenu();
    listRenderStructureSignature='';
    const message=needle?'Aucun article trouvé.':(view.categoryFilter!=='Toutes'?'Aucun article dans cette catégorie.':(view.failed?'Liste indisponible.':'La liste est vide.'));
    el.innerHTML='<div class="empty">'+message+'</div>';
    notifyListRendered();
    return;
  }
  const showCategorySections=view.sort==='category';
  const structureSignature=listStructureSignature(rows,showCategorySections);
  if(patchRenderedListRows(el,rows,structureSignature))return;
  closeListRowMenu();
  let previousCategory='';
  el.innerHTML=rows.map(group=>{
    const key=norm(group.summary),product=productFor(group.summary),busy=isBusy(key);
    const category=product?.category||'Autres';
    const categoryLabel=product?.sub||product?.category||'Article';
    const itemDetail=showCategorySections?'':'<small>'+esc(categoryLabel)+'</small>';
    const label=esc(group.summary);
    const quantity=group.count>1
      ?'<span class="list-qty-stepper"><button class="list-qty-step" type="button" data-name="'+label+'" data-step="-1" aria-label="Retirer un '+label+'">−</button><span class="list-qty" aria-live="polite">'+group.count+'</span><button class="list-qty-step" type="button" data-name="'+label+'" data-step="1" aria-label="Ajouter un '+label+'">+</button></span>'
      :'';
    const categoryHeading=showCategorySections&&category!==previousCategory
      ?'<div class="list-category-heading" role="heading" aria-level="2">'+esc(category)+'</div>'
      :'';
    previousCategory=category;
    return categoryHeading+'<div class="list-row'+(busy?' is-busy':'')+(group.count>1?' has-qty':'')+'" data-key="'+esc(key)+'" data-name="'+esc(group.summary)+'">'+
      '<button class="purchase-check" type="button" data-name="'+esc(group.summary)+'" aria-label="Marquer '+esc(group.summary)+' comme acheté" '+(busy?'disabled':'')+'><svg><use href="#i-check"></use></svg></button>'+
      '<span class="list-icon">'+(product?sprite(product,true):'<span class="unknown">•</span>')+'</span>'+
      '<span class="list-copy"><strong class="list-name">'+esc(productFor(group.summary)?.name||group.summary)+'</strong>'+itemDetail+'</span>'+
      quantity+
      '<button class="undo-purchase" type="button" data-name="'+esc(group.summary)+'" hidden>Annuler</button>'+
      '<button class="row-grip list-row-more" type="button" data-name="'+esc(group.summary)+'" aria-label="Afficher la suppression de '+esc(group.summary)+'" aria-expanded="false">•••</button>'+
       '<button class="list-row-delete" type="button" aria-label="Supprimer '+esc(group.summary)+' de Ma liste" aria-hidden="true" tabindex="-1" disabled><svg aria-hidden="true"><use href="#i-trash"></use></svg></button>'+
    '</div>';
  }).join('');
  listRenderStructureSignature=structureSignature;
  bindProductImageFallbacks(el);
  el.querySelectorAll('.purchase-check').forEach(button=>button.onclick=event=>{
    event.stopPropagation();
    const row=button.closest('.list-row');
    closeListRowMenu();
    removeGroup(button.dataset.name||'',row,'purchase');
  });
  el.querySelectorAll('.list-qty-step').forEach(button=>button.onclick=event=>{
    event.stopPropagation();
    const row=button.closest('.list-row'),name=button.dataset.name||'',step=Number(button.dataset.step)||0;
    if(!row||isBusy(norm(name)))return;
    closeListRowMenu();
    // Retour immédiat du chiffre ; la liste se recale au rafraîchissement Home Assistant.
    const value=row.querySelector('.list-qty'),target=Math.max(1,(Number(value?.textContent)||1)+step);
    if(value)value.textContent=String(target);
    changeQuantity(name,step);
  });
  el.querySelectorAll('.undo-purchase').forEach(button=>button.onclick=event=>{
    event.stopPropagation();
    undoPurchase(button.dataset.name||'',button.closest('.list-row'));
  });
  bindListReorder(el);
  notifyListRendered();
}
function updateListReorderAvailability(root){
  if(!root)return false;
  const rows=[...root.querySelectorAll('.list-row')];
  const canReorder=rows.length>1;
  rows.forEach(entry=>entry.classList.toggle('is-reorder-disabled',!canReorder));
  return canReorder;
}
function removeRenderedListRow(row){
  syncProductSelection();
  const root=document.getElementById('listItems');
  if(!row||!root||!root.contains(row)){renderList();return}
  listRenderStructureSignature='';
  row.remove();
  root.querySelectorAll('.list-category-heading').forEach(heading=>{
    if(!heading.nextElementSibling?.classList.contains('list-row'))heading.remove();
  });
  const rows=[...root.querySelectorAll('.list-row')];
  const count=document.getElementById('listCount');
  if(count)count.textContent=rows.length+' article'+(rows.length>1?'s':'');
  if(!rows.length){renderList();return}
  updateListReorderAvailability(root);
}
function listRowCategory(row){
  return productFor(row?.dataset?.name||'')?.category||'Autres';
}
function reorderableListRows(root,row=null){
  const rows=[...root.querySelectorAll('.list-row')];
  if(view.sort!=='category'||!row)return rows;
  const category=listRowCategory(row);
  return rows.filter(entry=>listRowCategory(entry)===category);
}
function listReorderUnavailableMessage(root=null,row=null){
  if(root&&!updateListReorderAvailability(root))return 'La réorganisation nécessite au moins 2 articles';
  if(view.reorderBusy)return 'Réorganisation en cours';
  if(norm(view.query))return 'Efface la recherche pour réorganiser la liste';
  if(view.categoryFilter!=='Toutes')return 'Affiche toutes les catégories pour réorganiser la liste';
  if(view.sort==='alpha')return 'Le tri A à Z ne permet pas la réorganisation';
  if(view.sort==='category'&&root&&row&&reorderableListRows(root,row).length<2)return 'La réorganisation nécessite au moins 2 articles dans cette catégorie';
  if(view.sort!=='added'&&view.sort!=='category')return 'Réorganisation indisponible';
  return '';
}
function visibleListOrder(root){
  return [...root.querySelectorAll('.list-row')].map(row=>row.dataset.key||'').filter(Boolean);
}
let listRowMenu=null;
function closeListRowMenu(){
  if(!listRowMenu)return;
  const {row,anchor}=listRowMenu;
  row.classList.remove('is-actions-open');
  anchor?.setAttribute('aria-expanded','false');
  const remove=row.querySelector('.list-row-delete');
  if(remove){
    remove.disabled=true;
    remove.tabIndex=-1;
    remove.setAttribute('aria-hidden','true');
  }
  listRowMenu=null;
}
function openListRowMenu(row,anchor){
  if(!row||isBusy(norm(row.dataset.name||'')))return;
  if(listRowMenu?.row===row){closeListRowMenu();return}
  closeListRowMenu();
  const remove=row.querySelector('.list-row-delete');
  if(!remove)return;
  row.classList.add('is-actions-open');
  anchor?.setAttribute('aria-expanded','true');
  remove.disabled=false;
  remove.tabIndex=0;
  remove.removeAttribute('aria-hidden');
  listRowMenu={row,anchor};
}
const SWIPE_START=12,SWIPE_REVEAL=18;
function bindListReorder(root){
  root.querySelectorAll('.list-row').forEach(row=>{
    const action=row.querySelector('.row-grip');
    if(action){
      action.onclick=event=>{event.stopPropagation();openListRowMenu(row,action)};
      action.addEventListener('keydown',event=>{
        if(event.key!=='ArrowUp'&&event.key!=='ArrowDown')return;
        event.preventDefault();
        const unavailable=listReorderUnavailableMessage(root,row);
        if(unavailable){toast(unavailable);return}
        const rows=reorderableListRows(root,row),index=rows.indexOf(row),nextIndex=event.key==='ArrowUp'?index-1:index+1;
        if(index<0||nextIndex<0||nextIndex>=rows.length)return;
        if(event.key==='ArrowUp')root.insertBefore(row,rows[nextIndex]);else rows[nextIndex].after(row);
        window.CoursesHaptics?.play('tick');persistReorder(root,row.dataset.key||'');
      });
    }
    const remove=row.querySelector('.list-row-delete');
    if(remove)remove.onclick=event=>{
      event.stopPropagation();
      closeListRowMenu();
      // Les 3 points ne reviennent pas pendant la sortie.
      row.classList.add('is-actions-open');
      void removeGroup(row.dataset.name||'',row,'delete');
    };
    let swipe=null,swipeEndedAt=0;
    // Pendant le glissement, la page ne défile pas (iOS annulerait le geste) et le bouton de départ ne s'active pas.
    row.addEventListener('touchmove',event=>{if(swipe&&event.cancelable)event.preventDefault()},{passive:false});
    row.addEventListener('click',event=>{if(swipe||Date.now()-swipeEndedAt<300){event.preventDefault();event.stopPropagation()}},true);
    row.addEventListener('pointerdown',event=>{
      if(event.button!==undefined&&event.button!==0)return;
      if(event.isPrimary===false||swipe||event.target.closest('.list-row-delete'))return;
      if(isBusy(row.dataset.key||''))return;
      // Sur un bouton (rond, •••, − 2 +) : on peut glisser, mais pas déplacer la ligne.
      const unavailable=event.target.closest('button')||listReorderUnavailableMessage(root,row);
      const pointerId=event.pointerId,startX=event.clientX,startY=event.clientY;
      let timer=unavailable?null:setTimeout(()=>beginDrag(event),150);
      const preMove=moveEvent=>{
        if(moveEvent.pointerId!==pointerId)return;
        const dx=moveEvent.clientX-startX,dy=moveEvent.clientY-startY;
        if(Math.abs(dx)>SWIPE_START&&Math.abs(dx)>Math.abs(dy)*1.4){
          clearTimeout(timer);cleanupPre();
          const wasOpen=listRowMenu?.row===row;
          closeListRowMenu();
          if(dx<0)beginSwipe(wasOpen);
          return;
        }
        // Départ lent vers le côté : la ligne glisse, elle ne se soulève pas.
        if(Math.abs(dx)>5&&Math.abs(dx)>Math.abs(dy))clearTimeout(timer);
        if(Math.abs(dy)>12&&Math.abs(dy)>=Math.abs(dx)){clearTimeout(timer);cleanupPre()}
      };
      const preEnd=endEvent=>{if(endEvent.pointerId!==pointerId)return;clearTimeout(timer);cleanupPre()};
      const cleanupPre=()=>{document.removeEventListener('pointermove',preMove,true);document.removeEventListener('pointerup',preEnd,true);document.removeEventListener('pointercancel',preEnd,true)};
      document.addEventListener('pointermove',preMove,{passive:true,capture:true});
      document.addEventListener('pointerup',preEnd,{capture:true});
      document.addEventListener('pointercancel',preEnd,{capture:true});
      // Le doigt emmène la ligne : petit geste lent, la corbeille reste ; au tiers ou d'un geste vif, lâcher supprime.
      function beginSwipe(wasOpen){
        const current=beginSwipeDelete(row);swipe=current;
        const move=moveEvent=>{if(moveEvent.pointerId===pointerId)current.move(moveEvent.clientX-startX+SWIPE_START)};
        const end=endEvent=>{
          if(endEvent.pointerId!==pointerId)return;
          document.removeEventListener('pointermove',move,true);document.removeEventListener('pointerup',end,true);document.removeEventListener('pointercancel',end,true);
          swipe=null;swipeEndedAt=Date.now();
          const released=endEvent.type==='pointerup'&&row.isConnected;
          if(released&&current.armed()){
            void removeGroup(row.dataset.name||'',row,'delete',current);
            return;
          }
          const reveal=released&&!wasOpen&&current.shift()<-SWIPE_REVEAL;
          current.cancel();
          if(reveal)openListRowMenu(row,row.querySelector('.list-row-more'));
        };
        document.addEventListener('pointermove',move,{passive:true,capture:true});document.addEventListener('pointerup',end,{capture:true});document.addEventListener('pointercancel',end,{capture:true});
      }
      function beginDrag(startEvent){
        cleanupPre();closeListRowMenu();
        const originalOrder=visibleListOrder(root).join('\u0000'),startRect=row.getBoundingClientRect(),startClientY=startY;
        const preview=row.cloneNode(true);preview.classList.add('is-drag-preview');preview.setAttribute('aria-hidden','true');preview.querySelectorAll('button').forEach(button=>button.tabIndex=-1);
        const sourceIcon=row.querySelector('.list-icon'),previewIcon=preview.querySelector('.list-icon');let iconPlaceholder=null;
        if(sourceIcon&&previewIcon){iconPlaceholder=sourceIcon.cloneNode(false);sourceIcon.replaceWith(iconPlaceholder);previewIcon.replaceWith(sourceIcon)}
        preview.style.left=startRect.left+'px';preview.style.top=startRect.top+'px';preview.style.width=startRect.width+'px';preview.style.height=startRect.height+'px';
        // Aperçu placé dans Ma liste (position fixe) : il garde les styles de ligne de .list-view.
        (root.closest('.list-view')||document.body).appendChild(preview);row.classList.add('is-drag-origin','is-reorder-dragging');root.classList.add('is-reordering');window.CoursesHaptics?.play('tick');
        try{row.setPointerCapture(pointerId)}catch(_){}
        const grabOffsetY=startClientY-startRect.top;let lastClientY=startClientY;
        const movePreview=top=>{preview.style.transform='translate3d(0,'+(top-startRect.top)+'px,0) scale(1.015)'};
        const move=moveEvent=>{
          if(moveEvent.pointerId!==pointerId)return;moveEvent.preventDefault();
          const rows=reorderableListRows(root,row);if(rows.length<2)return;
          const rootRect=root.getBoundingClientRect();if(moveEvent.clientX<rootRect.left||moveEvent.clientX>rootRect.right)return;
          const movingUp=moveEvent.clientY<lastClientY;lastClientY=moveEvent.clientY;
          if(moveEvent.clientY<rootRect.top+48)root.scrollTop=Math.max(0,root.scrollTop-12);else if(moveEvent.clientY>rootRect.bottom-48)root.scrollTop+=12;
          const rowRects=rows.map(entry=>({entry,rect:entry.getBoundingClientRect()})),listTop=Math.min(...rowRects.map(item=>item.rect.top)),listBottom=Math.max(...rowRects.map(item=>item.rect.bottom)),maxTop=Math.max(listTop,listBottom-startRect.height),previewTop=Math.min(maxTop,Math.max(listTop,moveEvent.clientY-grabOffsetY));
          movePreview(previewTop);const previewCenter=previewTop+startRect.height/2,siblings=rowRects.filter(item=>item.entry!==row),before=siblings.find(item=>{const middle=item.rect.top+item.rect.height/2;return movingUp?previewCenter<=middle:previewCenter<middle}),previousNext=row.nextElementSibling;
          if(before)root.insertBefore(row,before.entry);else siblings.at(-1)?.entry.after(row);if(row.nextElementSibling!==previousNext)window.CoursesHaptics?.play('tick');
        };
        const stopTracking=()=>{row.classList.remove('is-reorder-dragging');root.classList.remove('is-reordering');document.removeEventListener('pointermove',move,true);document.removeEventListener('pointerup',finish,true);document.removeEventListener('pointercancel',cancel,true);try{row.releasePointerCapture(pointerId)}catch(_){}};
        const revealRow=()=>{if(iconPlaceholder?.isConnected&&sourceIcon)iconPlaceholder.replaceWith(sourceIcon);preview.remove();row.classList.remove('is-drag-origin')};
        const finish=upEvent=>{if(upEvent.pointerId!==pointerId)return;upEvent.preventDefault();stopTracking();const changed=visibleListOrder(root).join('\u0000')!==originalOrder,targetRect=row.getBoundingClientRect();preview.classList.add('is-settling');requestAnimationFrame(()=>{preview.style.left=targetRect.left+'px';preview.style.top=targetRect.top+'px';preview.style.transform='translate3d(0,0,0) scale(1)';preview.style.opacity='1'});setTimeout(()=>{revealRow();if(changed)persistReorder(root,row.dataset.key||'')},190)};
        const cancel=cancelEvent=>{if(cancelEvent.pointerId!==pointerId)return;stopTracking();revealRow();if(visibleListOrder(root).join('\u0000')!==originalOrder)renderList()};
        document.addEventListener('pointermove',move,{passive:false,capture:true});document.addEventListener('pointerup',finish,{capture:true});document.addEventListener('pointercancel',cancel,{capture:true});
      }
    });
  });
}
document.addEventListener('pointerdown',event=>{if(listRowMenu&&!listRowMenu.row.contains(event.target))closeListRowMenu()});
return Object.freeze({renderList,removeRenderedListRow,updateListReorderAvailability,visibleListOrder,closeListRowMenu});
}
window.COURSES_LIST_VIEW=Object.freeze({create});
})();
