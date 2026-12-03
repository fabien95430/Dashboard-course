#!/usr/bin/env python3
"""Crée les copies WebP des plats manquantes : vignettes de cartes et photos de fiche.

Chaque photo www/Plats/<nom>.png reste la source :
- www/Plats/cartes/<nom>.webp (720 px) pour les cartes du Catalogue ;
- www/Plats/fiches/<nom>.webp (1200 px, qualité 92) pour la photo de la fiche plat (~290 Ko au lieu de ~2,4 Mo).
Sans copie WebP, l'application reprend automatiquement la photo PNG d'origine (plus lente).
Nécessite Pillow.
Usage :
  python3 scripts/make_dish_cards.py [--force]          copies manquantes (ou toutes avec --force)
  python3 scripts/make_dish_cards.py www/Plats/x.png …  refait les copies de ces photos (photo remplacée)
La photo de fiche reste sous FICHE_MAX_BYTES (tests/dish-image-loading.test.mjs) : la qualité baisse
par paliers si besoin.
"""
from __future__ import annotations

import sys
from pathlib import Path

from PIL import Image

sys.path.insert(0, str(Path(__file__).resolve().parent))
import update_visual_hashes  # noqa: E402

ROOT = Path(__file__).resolve().parents[1]
SOURCE = ROOT / "www" / "Plats"
TARGETS = (
    (SOURCE / "cartes", 720, 92),
    (SOURCE / "fiches", 1200, 92),
)
FICHE_MAX_BYTES = 400 * 1024


def make_copies(photo: Path, force: bool = False) -> list[Path]:
    """Crée la vignette de carte et la photo de fiche d'une photo de plat. Renvoie les copies créées.
    Utilisée aussi par scripts/integrate_dish.py à l'ajout automatique d'un plat."""
    created: list[Path] = []
    for target, width, quality in TARGETS:
        target.mkdir(exist_ok=True)
        copy = target / (photo.stem + ".webp")
        if copy.exists() and not force:
            continue
        with Image.open(photo) as image:
            image = image.convert("RGB")
            height = round(image.height * width / image.width)
            resized = image.resize((width, height), Image.LANCZOS)
            for step in (quality, 90, 88, 86, 84, 82, 80):
                if step > quality:
                    continue
                resized.save(copy, "WEBP", quality=step, method=6)
                if target.name != "fiches" or copy.stat().st_size < FICHE_MAX_BYTES:
                    break
        created.append(copy)
    return created


def main() -> int:
    args = sys.argv[1:]
    force = "--force" in args
    named = [ROOT / arg for arg in args if arg.endswith(".png")]
    # Photos nommées (remplacées) : copies toujours refaites ; sinon, toutes les photos du dossier.
    photos = [photo for photo in named if photo.is_file()] if named else sorted(SOURCE.glob("*.png"))
    force = force or bool(named)
    created = 0
    for photo in photos:
        for copy in make_copies(photo, force):
            created += 1
            print(f"copie créée : {copy.relative_to(ROOT)}")
    print(f"{created} copie(s) WebP créée(s)")
    # Empreintes des visuels du service worker : sans elles, les nouvelles copies arriveraient en retard.
    update_visual_hashes.refresh()
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
