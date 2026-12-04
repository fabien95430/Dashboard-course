// Photos de plats remplacées sur main : copies WebP, empreintes et version refaites automatiquement
// (.github/workflows/dish-photos.yml, scripts/make_dish_cards.py).
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import test from 'node:test';

const read=path=>readFileSync(new URL('../'+path,import.meta.url),'utf8');

test('une photo de plat ajoutée ou remplacée sur main relance ses copies, ses empreintes et la version',()=>{
  const workflow=read('.github/workflows/dish-photos.yml');
  assert.match(workflow,/push:\s*\n\s*branches:\s*\[main\]\s*\n\s*paths:\s*\n\s*- 'www\/Plats\/\*\.png'/);
  assert.match(workflow,/python3 scripts\/make_dish_cards\.py \$\{\{ steps\.photos\.outputs\.list \}\}/);
  assert.match(workflow,/bureau_agent\.bump_versions\(\[\]\)/);
  const pushIndex=workflow.indexOf('git push origin HEAD:main');
  const rebaseIndex=workflow.lastIndexOf('git rebase origin/main',pushIndex);
  const validationIndex=workflow.lastIndexOf('bash scripts/validate_repo.sh',pushIndex);
  assert.ok(pushIndex>0&&rebaseIndex>0&&validationIndex>rebaseIndex);
  assert.equal(workflow.slice(validationIndex,pushIndex).includes('|| true'),false);
});

test('make_dish_cards refait les copies des photos nommées et garde la fiche sous la limite de poids',()=>{
  const script=read('scripts/make_dish_cards.py');
  assert.match(script,/FICHE_MAX_BYTES = 400 \* 1024/);
  assert.match(script,/force = force or bool\(named\)/);
  assert.match(script,/update_visual_hashes\.refresh\(\)/);
});

test('la photo de plat est générée directement en 4:3 et mise au format 1448x1086 (recadrage centré en garde-fou)',async()=>{
  const {execFileSync,spawnSync}=await import('node:child_process');
  const validator=read('scripts/validate_generated_asset.py');
  assert.match(validator,/expected=\(1448,1086\)/);
  assert.match(read('scripts/integrate_dish.py'),/DISH_GENERATION_SIZE = "1472x1104"/);
  assert.match(read('scripts/integrate_dish.py'),/"size": DISH_GENERATION_SIZE,/);
  assert.match(read('scripts/integrate_dish.py'),/image_path\.write_bytes\(fit_dish_photo\(image\)\)/);
  // Le recadrage réel demande Pillow (installé par les automatisations, pas forcément par la CI).
  if(spawnSync('python3',['-c','import PIL']).status!==0)return;
  const out=execFileSync('python3',['-c',String.raw`
import io,sys
from pathlib import Path
sys.path.insert(0, str(Path.cwd() / 'scripts'))
from PIL import Image
import integrate_dish as dish
source=Image.new('RGB',(1536,1024),(255,0,0))
source.paste((0,255,0),(85,0,1451,1024))
buf=io.BytesIO(); source.save(buf,'PNG')
photo=Image.open(io.BytesIO(dish.fit_dish_photo(buf.getvalue())))
print(photo.size, photo.format, photo.getpixel((3,543)), photo.getpixel((1444,543)))
`],{cwd:new URL('..',import.meta.url),encoding:'utf8'});
  assert.match(out,/\(1448, 1086\) PNG/);
  assert.doesNotMatch(out,/\(255, 0, 0\)/,'les bandes latérales doivent être retirées');
});
