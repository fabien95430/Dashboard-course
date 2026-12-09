#!/usr/bin/env python3
"""Vérifie qu'une intégration automatique (version N+1) passerait la validation.

Les workflows d'intégration (produit, plat, suppression, photos) incrémentent la
version globale puis lancent scripts/validate_repo.sh avant de publier sur main.
Un test qui fige le numéro de version courant (ex. « exactement v980 ») passe sur
main mais bloque alors toutes les intégrations suivantes.

Ce script copie le dépôt suivi par Git dans un dossier temporaire, y applique
l'incrément de version avec la même fonction que les scripts d'intégration
(manage_product_catalog.bump_common_versions), puis relance la validation.
"""
from __future__ import annotations

import os
import re
import shutil
import subprocess
import sys
import tempfile
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]


def main() -> int:
    files = subprocess.run(
        ['git', 'ls-files', '-z'], cwd=ROOT, check=True, capture_output=True
    ).stdout.decode('utf-8').split('\0')
    with tempfile.TemporaryDirectory(prefix='courses-bump-') as tmp:
        copy = Path(tmp)
        for name in filter(None, files):
            source = ROOT / name
            if not source.is_file():
                continue
            target = copy / name
            target.parent.mkdir(parents=True, exist_ok=True)
            shutil.copy2(source, target)

        sys.path.insert(0, str(copy / 'scripts'))
        import manage_product_catalog as catalog  # noqa: E402 (chemin du dossier copié)

        paths = {
            'catalog': copy / 'js/catalog/catalog.js',
            'local': copy / 'js/catalog/dish-local-images.js',
            'sw': copy / 'sw.js',
            'index': copy / 'index.html',
        }
        texts = {key: path.read_text(encoding='utf-8') for key, path in paths.items()}
        current = int(re.search(r"const APP_VERSION='v(\d+)'", texts['local']).group(1))
        new_version = current + 1
        quantities = re.search(
            r"['\"](\./js/catalog/catalog-quantities\.js\?v=\d+)['\"]", texts['catalog']
        )
        if not quantities:
            print('Révision de catalog-quantities.js introuvable dans catalog.js', file=sys.stderr)
            return 1
        texts['catalog'], texts['local'], texts['sw'], texts['index'] = catalog.bump_common_versions(
            texts['catalog'], texts['local'], texts['sw'], texts['index'], new_version,
            [
                f'./js/catalog/catalog.js?v={new_version}',
                quantities.group(1),
                f'./js/catalog/dish-local-images.js?v={new_version}',
            ],
            catalog_quantities_asset=quantities.group(1),
        )
        for key, path in paths.items():
            path.write_text(texts[key], encoding='utf-8')

        print(f'Simulation d’une intégration : v{current} → v{new_version}')
        env = {**os.environ, 'COURSES_SKIP_BUMP_CHECK': '1'}
        result = subprocess.run(['bash', 'scripts/validate_repo.sh'], cwd=copy, env=env)
        if result.returncode != 0:
            print(
                '\nÉchec après simulation d’une intégration automatique.\n'
                'Un test fige probablement le numéro de version courant : lire la version '
                'dans le dépôt (sw.js / APP_VERSION) et vérifier la cohérence, ou utiliser '
                'une borne minimale (≥), au lieu d’une valeur exacte.',
                file=sys.stderr,
            )
        return result.returncode


if __name__ == '__main__':
    sys.exit(main())
