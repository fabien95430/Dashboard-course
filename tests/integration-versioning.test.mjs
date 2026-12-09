import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import test from 'node:test';

const root=new URL('../',import.meta.url);
const read=file=>readFileSync(new URL(file,root),'utf8');

test('les intégrateurs ne forcent plus app-ui vers la version globale quand il n est pas modifié',()=>{
  for(const file of ['scripts/integrate_dish.py','scripts/integrate_product_openai.py','scripts/manage_product_catalog.py']){
    const source=read(file);
    assert.equal(source.includes('app-ui'),false,file+' ne doit pas révisionner app-ui');
  }
});

test('l intégrateur produit révisionne catalog-quantities seulement quand il le modifie et précache son URL active',()=>{
  const source=read('scripts/integrate_product_openai.py');
  assert.ok(source.includes('quantities_changed=update_display_mode(name,display_mode)'));
  assert.ok(source.includes('if quantities_changed:'));
  assert.ok(source.includes('catalog_quantities_asset=catalog_quantities_match.group(1)'));
  assert.ok(source.includes('catalog_quantities_asset,'));
  assert.ok(source.includes('data-catalog-quantities="script"'));
  assert.ok(source.includes('lambda match: match.group(1)+catalog_quantities_asset+match.group(2)'),
    'le script initial dans index.html doit réutiliser la même URL que le catalogue et le précache');
});

test('la suppression applique la même règle aux quantités sans forcer les autres modules indépendants',()=>{
  const admin=read('scripts/manage_product_catalog.py');
  assert.ok(admin.includes('quantities_changed = quantities_text != original_quantities_text'));
  assert.ok(admin.includes('if quantities_changed:'));
  assert.ok(admin.includes('catalog_quantities_asset = catalog_quantities_match.group(1)'));
  assert.equal(admin.match(/catalog_quantities_asset=catalog_quantities_asset/g)?.length,2);
  assert.ok(admin.includes('lambda match: match.group(1) + catalog_quantities_asset + match.group(2)'));
  assert.equal(admin.includes('./js/core/app.js?v={new_version}'),false);
  assert.equal(admin.includes('./js/catalog/purchase-intelligence.js?v={new_version}'),false);
  assert.equal(admin.includes(String.raw`(js\/core\/app\.js\?v=)\d+`),false);
  assert.equal(admin.includes(String.raw`(js\/catalog\/purchase-intelligence\.js\?v=)\d+`),false);
});

test('l intégrateur de plats aligne aussi le script initial des quantités dans index.html',()=>{
  const source=read('scripts/integrate_dish.py');
  assert.ok(source.includes('catalog_quantities_asset = f"./js/catalog/catalog-quantities.js?v={new_version}"'));
  assert.ok(source.includes('data-catalog-quantities="script"'));
  assert.ok(source.includes('lambda match: match.group(1) + catalog_quantities_asset + match.group(2)'),
    'le script initial dans index.html doit réutiliser la même URL que le catalogue et le précache');
});
