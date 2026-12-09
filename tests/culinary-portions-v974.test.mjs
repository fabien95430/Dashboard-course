import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {spawnSync} from 'node:child_process';
import test from 'node:test';
import vm from 'node:vm';
const root=new URL('../',import.meta.url),read=p=>readFileSync(new URL(p,root),'utf8');
const source=read('js/catalog/catalog-quantities.js'),dishes=read('js/catalog/dishes-ui.js'),catalog=read('js/catalog/catalog.js');
function load(storage=new Map(),service){const c={window:{COURSES_LIST:service},document:{readyState:'loading',addEventListener(){}},localStorage:{getItem:k=>storage.get(k)??null,setItem:(k,v)=>storage.set(k,String(v))}};vm.runInNewContext(catalog.slice(0,catalog.indexOf('})();')+5),c);vm.runInNewContext(source,c);return c.window;}
const Q='Quiche lorraine',historicalKey='courses-dish-need-overrides-v2',contribKey='courses-dish-contributions-v1';
test('préparations entières : capacité réelle et garniture cohérente',()=>{const a=load().COURSES_QUANTITIES;
 for(const [dish,capacity,product,amount] of [[Q,6,'Lardons',200],['Quiche poireaux chèvre',6,'Poireaux',450],['Tarte tomate mozzarella',4,'Tomates',600],['Terrine de saumon',6,'Saumon',500]])for(let n=1;n<=12;n++){const batches=Math.ceil(n/capacity);assert.equal(a.getNeed(dish,product,n),amount*batches);if(dish!=='Terrine de saumon')assert.equal(a.getNeed(dish,'Pâte brisée',n),batches);}
 assert.equal(a.getNeed(Q,'Œufs',6),3);assert.equal(a.getNeed(Q,'Œufs',7),6);assert.equal(a.getNeed(Q,'Pâte brisée',8),2);assert.equal(a.getNeed('Crème brûlée','Œufs',1),2);
});
test('référentiel complet et besoins positifs et monotones, y compris les futurs plats',()=>{const w=load(),a=w.COURSES_QUANTITIES,names=new Set(Object.values(w.COURSES_CATALOG.groups).flatMap(x=>Object.values(x).flat()));const data=[...dishes.matchAll(/name:'([^']+)'.*?ingredients:\[([^\]]*)\]/g)].map(m=>[m[1],m[2].match(/'[^']+'/g).map(x=>x.slice(1,-1))]);assert.ok(data.length>=88);
 for(const [dish,ingredients] of data){for(const p of ingredients){assert.ok(names.has(p),dish+' '+p);let prev=0;for(let n=1;n<=12;n++){const amount=a.getNeed(dish,p,n);assert.ok(Number.isFinite(amount)&&amount>0&&amount>=prev,`${dish}/${p}/${n}`);assert.ok(a.getQuantity(dish,p,n)>=1);prev=amount;if(p==='Pâte brisée')assert.ok(amount>=Math.ceil(n/6));}}if(ingredients.includes('Pâte brisée'))assert.match(source.slice(source.indexOf('const COLLECTIVE_RECIPES='),source.indexOf('const DRAINED_REFERENCES=')),new RegExp("'"+dish.replace(/[.*+?^${}()|[\]\\]/g,'\\$&')+"':Object.freeze"));}
});
test('corrections de recette et conversions commerciales',()=>{const a=load().COURSES_QUANTITIES;for(const [d,p,x] of [['Tagliatelles au saumon','Crème fraîche',150],['Poulet curry','Lait de coco',150],['Fajitas poulet','Galettes de blé',4],['Fajitas poulet','Poulet',250],['Riz poulet curry coco','Lait de coco',150],['Crevettes curry coco','Lait de coco',150],['Curry pois chiches','Lait de coco',150],['Couscous merguez','Couscous',100],['Hachis parmentier','Pommes de terre',500],['Rougail saucisse','Tomates pelées',400],['Risotto poulet','Riz arborio',140],['Risotto poulet','Bouillon cubes',10],['Risotto poulet','Oignons jaunes',50],['Sushis','Riz à sushi',160]])assert.equal(a.getNeed(d,p,2),x,d+' '+p);
 assert.equal(a.getRecipeUnit('Ail'),'piece');assert.equal(a.getNeed('Spaghetti bolognaise','Ail',2),0.2);assert.equal(a.formatDishNeed('Spaghetti bolognaise','Ail',0.2),'env. 2 gousses');assert.equal(a.getPurchaseQuantity('Ail',0.1+0.2+0.7),1);assert.equal(a.getPurchaseQuantity('Ail',1.01),2);assert.equal(a.getPurchaseQuantity('Pois chiches',a.getNeed('Curry pois chiches','Pois chiches',2)+a.getNeed('Couscous merguez','Pois chiches',2)),2);assert.equal(a.getPurchaseQuantity('Bouillon cubes',120),1);assert.equal(a.getPurchaseQuantity('Bouillon cubes',130),2);assert.equal(a.formatDishNeed('Crème brûlée','Œufs',3),'3 jaunes');assert.equal(a.formatDishNeed('Risotto poulet','Riz arborio',140),'140 g (sec)');
});
test('personnalisations anciennes préservées, nouveaux profils persistants, reset explicite',()=>{const history=JSON.stringify({[Q]:{'Pâte brisée':4}}),s=new Map([[historicalKey,JSON.stringify({[Q]:{'Lardons':150}})],[contribKey,history]]);let a=load(s).COURSES_QUANTITIES;assert.equal(a.getRecipeEditServings(Q),2);assert.equal(a.getRecipeEditBaseNeed(Q,'Lardons'),100);assert.equal(a.getNeed(Q,'Lardons',8),600);a.setRecipeNeeds(Q,{'Lardons':100,'Pâte brisée':1});a=load(s).COURSES_QUANTITIES;assert.equal(a.getNeed(Q,'Lardons',8),400);a.resetRecipeNeeds(Q);assert.equal(a.getRecipeEditServings(Q),6);assert.equal(s.get(contribKey),history);a.setRecipeNeeds(Q,{'Lardons':300,'Pâte brisée':0.2});a=load(s).COURSES_QUANTITIES;assert.equal(a.getNeed(Q,'Lardons',7),600);assert.equal(a.getNeed(Q,'Pâte brisée',7),2);a.resetRecipeNeeds(Q);assert.equal(a.getNeed(Q,'Lardons',6),200);
});
test('ancien riz et nouvelle substitution exclusifs dans une liste active',()=>{const state={recipeState:n=>({links:n==='Riz long'?['Risotto poulet']:[],pendingOwners:{}})},a=load(new Map(),state).COURSES_QUANTITIES;assert.equal(a.usesLegacyRice('Risotto poulet'),true);assert.equal(a.canAddRecipeIngredients('Risotto poulet',['Riz arborio']),false);assert.equal(a.canAddRecipeIngredients('Risotto poulet',['Riz long']),true);state.recipeState=n=>({links:n==='Riz arborio'?['Risotto poulet']:[],pendingOwners:{}});assert.equal(a.canAddRecipeIngredients('Risotto poulet',['Riz long']),false);assert.equal(a.canAddRecipeIngredients('Risotto poulet',['Riz arborio']),true);assert.equal(a.canAddRecipeIngredients('Risotto poulet',['Riz arborio','Riz long']),false);state.recipeState=()=>null;assert.equal(a.canAddRecipeIngredients('Risotto poulet',['Riz arborio']),false);
});
test('cumul ail en têtes à acheter et annulation simulée via les notes',()=>{let links=['A','B'];const service={recipeState:()=>({count:2,manual:1,unknown:0,owned:1,measured:0,measuredItems:0,links,needs:{A:[0.2,'piece'],B:[0.9,'piece']},pendingOwners:{}})},a=load(new Map(),service).COURSES_QUANTITIES;assert.equal(a.getShoppingAmount('Ail'),'3 têtes');links=['A'];assert.equal(a.getShoppingAmount('Ail'),'2 têtes');links=[];assert.equal(a.getShoppingAmount('Ail'),'');});
test('génération future : une pâte pour six au maximum et aucun appel réel',()=>{const python=String.raw`
import json,sys
from pathlib import Path
sys.path.insert(0,str(Path.cwd()/'scripts'))
import integrate_dish as mod
sample={'tags':['Viandes'],'ingredients':['Pâte brisée','Œufs'],'description':'Quiche','needs':{'Pâte brisée':1,'Œufs':3},'servings':6}
mod.api_json=lambda *a,**k:{'output_text':json.dumps(sample)}
mod.response_text=lambda p:p['output_text']
mod.parse_json_object=json.loads
mod.fail=lambda msg: (_ for _ in ()).throw(RuntimeError(msg))
meta=mod.infer_metadata('Quiche test','Viandes',['Pâte brisée','Œufs'],'mock')
assert meta['collective']['servings']==6 and meta['collective']['needs']['Œufs']==3
assert meta['needs']['Œufs']==1
text=Path('js/catalog/catalog-quantities.js').read_text(encoding='utf-8')
updated=mod.insert_collective_recipe(text,'Quiche test',meta['collective'])
assert "'Quiche test':Object.freeze({servings:6" in updated and updated.endswith(text[-100:])
for case in [{'servings':7},{'servings':6,'needs':{'Pâte brisée':2,'Œufs':3}},{'servings':True}]:
    original=sample.copy();sample.update(case)
    try: mod.infer_metadata('Quiche test','Viandes',['Pâte brisée','Œufs'],'mock')
    except RuntimeError: pass
    else: raise AssertionError('Métadonnées invalides acceptées')
    sample.clear();sample.update(original)
sample.pop('servings')
try: mod.infer_metadata('Quiche test','Viandes',['Pâte brisée','Œufs'],'mock')
except RuntimeError: pass
else: raise AssertionError('Rendement manquant accepté')
`;const result=spawnSync('python3',['-c',python],{cwd:root,encoding:'utf8'});assert.equal(result.status,0,result.stderr||result.stdout);});
