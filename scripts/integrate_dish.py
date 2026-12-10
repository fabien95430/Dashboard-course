#!/usr/bin/env python3
"""Generate and integrate one dish without touching the product catalog or atlases."""

from __future__ import annotations

import math
import base64
import json
import os
import re
import sys
import unicodedata
import urllib.error
import urllib.request
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
RESULT_PATH = ROOT / ".courses-dish-result.json"
SPECIAL_SLUGS = {
    "Tagliatelles au saumon": "tagliatelles-saumon",
    "Gratin de courgettes": "gratin-courgettes",
    "Poulet pommes de terre au four": "poulet-pommes-de-terre-four",
}


def load_allowed_tags() -> list[str]:
    text = (ROOT / "js/catalog/dishes-ui.js").read_text(encoding="utf-8")
    match = re.search(r"const FILTERS=\[(.*?)\];", text, flags=re.S)
    if not match:
        raise RuntimeError("Filtres de plats introuvables dans js/catalog/dishes-ui.js")
    values = re.findall(r"'((?:\\.|[^'])*)'", match.group(1))
    tags: list[str] = []
    for value in values:
        value = value.replace("\\'", "'").replace("\\\\", "\\")
        if value in {"Tous", "Favoris"}:
            continue
        if value and value not in tags:
            tags.append(value)
    if not tags:
        raise RuntimeError("Aucune catégorie de plat trouvée dans js/catalog/dishes-ui.js")
    return tags


ALLOWED_TAGS = load_allowed_tags()


def fail(message: str) -> "NoReturn":
    RESULT_PATH.write_text(json.dumps({"ok": False, "error": message}, ensure_ascii=False, indent=2), encoding="utf-8")
    raise RuntimeError(message)


def normalize(value: str) -> str:
    value = str(value or "").lower().replace("œ", "oe")
    value = "".join(char for char in unicodedata.normalize("NFD", value) if unicodedata.category(char) != "Mn")
    return re.sub(r"[^a-z0-9]+", " ", value).strip()


def slugify(value: str) -> str:
    return normalize(value).replace(" ", "-")


def js_quote(value: str) -> str:
    return "'" + value.replace("\\", "\\\\").replace("'", "\\'") + "'"


def ensure_shell_assets(text: str, assets: list[str]) -> str:
    match = re.search(r"(const SHELL=\[)(.*?)(\];)", text, flags=re.S)
    if not match:
        fail("Précache SHELL introuvable dans sw.js")
    entries = re.findall(r"[\"'](\./[^\"']+)[\"']", match.group(2))
    replacements = {asset.split('?', 1)[0]: asset for asset in assets}
    result: list[str] = []
    seen_paths: set[str] = set()
    for entry in entries:
        path = entry.split('?', 1)[0]
        if path in seen_paths:
            continue
        result.append(replacements.get(path, entry))
        seen_paths.add(path)
    for path, asset in replacements.items():
        if path in seen_paths:
            continue
        result.append(asset)
        seen_paths.add(path)
    body = ','.join(json.dumps(asset, ensure_ascii=False) for asset in result)
    return text[:match.start()] + match.group(1) + body + match.group(3) + text[match.end():]


def api_json(url: str, payload: dict, api_key: str, timeout: int = 180) -> dict:
    request = urllib.request.Request(
        url,
        data=json.dumps(payload, ensure_ascii=False).encode("utf-8"),
        headers={
            "Authorization": f"Bearer {api_key}",
            "Content-Type": "application/json",
        },
        method="POST",
    )
    try:
        with urllib.request.urlopen(request, timeout=timeout) as response:
            return json.load(response)
    except urllib.error.HTTPError as error:
        detail = error.read().decode("utf-8", "replace")[:1200]
        raise RuntimeError(f"OpenAI HTTP {error.code}: {detail}") from error
    except urllib.error.URLError as error:
        raise RuntimeError(f"OpenAI inaccessible: {error.reason}") from error


def response_text(payload: dict) -> str:
    if isinstance(payload.get("output_text"), str):
        return payload["output_text"]
    parts: list[str] = []
    for item in payload.get("output") or []:
        for content in item.get("content") or []:
            text = content.get("text")
            if isinstance(text, str):
                parts.append(text)
    return "\n".join(parts).strip()


def parse_json_object(text: str) -> dict:
    text = text.strip()
    if text.startswith("```"):
        text = re.sub(r"^```(?:json)?\s*", "", text, flags=re.I)
        text = re.sub(r"\s*```$", "", text)
    start = text.find("{")
    end = text.rfind("}")
    if start < 0 or end <= start:
        raise ValueError("réponse JSON introuvable")
    return json.loads(text[start : end + 1])


def load_catalog_names() -> list[str]:
    text = (ROOT / "js/catalog/catalog.js").read_text(encoding="utf-8")
    match = re.search(r"groups:\s*(\{.*?\}),\s*\n\s*favorites:", text, flags=re.S)
    if not match:
        fail("Structure groups de js/catalog/catalog.js introuvable")
    try:
        groups = json.loads(match.group(1))
    except json.JSONDecodeError as error:
        fail(f"js/catalog/catalog.js illisible: {error}")
    names: list[str] = []
    for subs in groups.values():
        for products in subs.values():
            names.extend(str(name) for name in products)
    return list(dict.fromkeys(names))


def existing_dish_names(text: str) -> list[str]:
    raw = re.findall(r"\{name:'((?:\\.|[^'])*)',photoId:", text)
    names = []
    for value in raw:
        value = value.replace("\\'", "'").replace("\\\\", "\\")
        names.append(value)
    return names


def infer_metadata(name: str, selected_category: str, catalog_names: list[str], api_key: str) -> dict:
    model = os.getenv("COURSES_TEXT_MODEL", "gpt-6-luna")
    category_rule = (
        f"La catégorie choisie par l'utilisateur est {selected_category!r}; elle doit obligatoirement apparaître dans tags."
        if selected_category
        else "Choisis les tags les plus pertinents."
    )
    # Assaisonnements de base (huiles, vinaigres, sel, poivre) : jamais ajoutés par un plat
    # (tests/dish-ingredients-sans-huile.test.mjs), donc ni proposés ni conservés.
    catalog_names = [item for item in catalog_names if not is_basic_seasoning(item)]
    prompt = f"""
Tu complètes le catalogue de plats d'une application de courses française.
Plat demandé: {name}
{category_rule}

Réponds UNIQUEMENT par un objet JSON avec exactement ces clés:
- "tags": tableau de 1 à 3 valeurs parmi {json.dumps(ALLOWED_TAGS, ensure_ascii=False)}
- "ingredients": tableau de 2 à 8 noms EXACTEMENT copiés depuis la liste de produits autorisés ci-dessous
- "description": une phrase courte décrivant visuellement le plat et ses ingrédients pour guider une photo culinaire réaliste
- "servings": entier, 2 pour une recette proportionnelle ; pour une préparation entière (quiche, tarte, terrine), nombre réaliste de parts du moule.
- "needs": objet JSON associant CHAQUE ingrédient à sa quantité numérique pour servings personnes (g pour les produits au poids, ml pour les liquides, nombre pour les pièces ; exemples "Bœuf": 300 et "Œufs": 2).
- "need_units": objet d’unités explicites pour les quantités sensibles : "Ail": "tête" ; "Pois chiches", "Haricots rouges", "Maïs en boîte": "g égoutté". Vide sans ces ingrédients. Ne pas deviner une unité manquante.
Pour une pâte brisée : une seule pâte par préparation, maximum 6 personnes. Ajuster toute la garniture en conséquence. Une grande préparation de 6 parts n'est pas une recette pour 2 à multiplier.
Pour le riz, les pâtes et la semoule : poids sec. Pour pois chiches, haricots rouges et maïs en boîte : poids égoutté. Pour l'ail, compter en fraction de tête (0,1 tête ≈ 1 gousse, 0,2 ≈ 2 gousses). Pour le bouillon cubes, compter en grammes de cube (10 g ≈ 1 cube, environ 500 ml préparés). Les œufs natifs sont comptés en entiers. Ne pas confondre poulet entier, filet et blanc en tranches. Ne pas substituer automatiquement le type de riz des recettes existantes. Ne pas déduire une portion enfant du seul tag Enfants.
Ne pas prétendre avoir consulté des références externes si elles ne sont pas fournies. Les proportions générées restent des propositions à contrôler selon les règles AGENTS.md.

N'ajoute jamais d'huile, de vinaigre, de sel ni de poivre. N'invente jamais un ingrédient absent de la liste. Choisis une recette simple et cohérente avec le nom du plat.
Produits autorisés:
{json.dumps(catalog_names, ensure_ascii=False)}
""".strip()
    payload = api_json(
        "https://api.openai.com/v1/responses",
        {"model": model, "input": prompt, "store": False},
        api_key,
    )
    try:
        metadata = parse_json_object(response_text(payload))
    except Exception as error:
        raise RuntimeError(f"Métadonnées de plat invalides: {error}") from error

    tags = metadata.get("tags")
    ingredients = metadata.get("ingredients")
    description = str(metadata.get("description") or "").strip()
    if not isinstance(tags, list) or not tags or any(tag not in ALLOWED_TAGS for tag in tags):
        raise RuntimeError("Tags générés invalides")
    tags = list(dict.fromkeys(str(tag) for tag in tags))[:3]
    if selected_category and selected_category not in tags:
        tags.insert(0, selected_category)
        tags = list(dict.fromkeys(tags))[:3]
    catalog_set = set(catalog_names)
    if not isinstance(ingredients, list) or not (2 <= len(ingredients) <= 8):
        raise RuntimeError("Liste d'ingrédients générée invalide")
    ingredients = [item for item in dict.fromkeys(str(item) for item in ingredients) if not is_basic_seasoning(item)]
    if len(ingredients) < 2:
        raise RuntimeError("Liste d'ingrédients générée invalide")
    invalid = [item for item in ingredients if item not in catalog_set]
    if invalid:
        raise RuntimeError("Ingrédients hors js/catalog/catalog.js: " + ", ".join(invalid))
    if not description:
        description = f"{name} préparé avec " + ", ".join(ingredients)
    raw_needs = metadata.get("needs")
    if isinstance(raw_needs, dict):
        raw_needs = {item: value for item, value in raw_needs.items() if not is_basic_seasoning(str(item))}
    if not isinstance(raw_needs, dict) or set(raw_needs) != set(ingredients):
        raise RuntimeError("Quantités de recette générées invalides ou incomplètes")
    servings = metadata.get("servings", 2)
    if isinstance(servings, bool) or not isinstance(servings, int) or not (1 <= servings <= 12):
        raise RuntimeError("Rendement de recette généré invalide")
    # Seule la pâte brisée a actuellement une unité de recette par rouleau vérifiée.
    # Ne pas réinterpréter silencieusement les anciennes unités des autres pâtes.
    if any(item in ingredients for item in ("Pâte sablée", "Pâte feuilletée", "Pâte à pizza")):
        raise RuntimeError("Unité de pâte à vérifier avant intégration automatique")
    if "Pâte brisée" in ingredients and ("servings" not in metadata or servings > 6 or raw_needs["Pâte brisée"] != 1):
        raise RuntimeError("Une pâte brisée par préparation, au maximum six personnes")
    sensitive_units = {"Ail": "tête", "Pois chiches": "g égoutté", "Haricots rouges": "g égoutté", "Maïs en boîte": "g égoutté"}
    need_units = metadata.get("need_units", {})
    needs = {}
    for item in ingredients:
        value = raw_needs[item]
        if isinstance(value, bool) or not isinstance(value, (int, float)) or not math.isfinite(value) or value <= 0 or (item not in sensitive_units and value > 5000):
            raise RuntimeError("Quantité de recette invalide pour " + item)
        if item in sensitive_units:
            if not isinstance(need_units, dict) or need_units.get(item) != sensitive_units[item]:
                raise RuntimeError("Unité ambiguë à vérifier pour " + item)
            if round(value, 2) <= 0 or not math.isclose(value, round(value, 2), rel_tol=0, abs_tol=1e-9):
                raise RuntimeError("Précision de quantité à vérifier pour " + item)
        needs[item] = round(float(value), 2)
    result = {"tags": tags, "ingredients": ingredients, "description": description[:500], "needs": needs}
    if servings != 2 or "Pâte brisée" in ingredients:
        result["collective"] = {"servings": servings, "needs": needs}
        # La base historique reste complète pour les anciens lecteurs et validateurs.
        result["needs"] = {item: max(0.01, round(value * 2 / servings, 2)) for item, value in needs.items()}
    return result


BASIC_SEASONING = re.compile(r"^(?:Huile.*|Vinaigre.*|Sel|Poivre)$")


def is_basic_seasoning(name: str) -> bool:
    """Huiles, vinaigres, sel et poivre : jamais dans les ingrédients d'un plat."""
    return bool(BASIC_SEASONING.match(name.strip()))


def image_prompt(name: str, metadata: dict, child: bool) -> str:
    ingredients = ", ".join(metadata["ingredients"])
    description = metadata["description"]
    if child:
        return (
            f"Photo culinaire réaliste et appétissante pour enfant de {name}, un seul plat servi dans une assiette blanche "
            "pour enfant avec bord bleu et petits motifs colorés discrets d'animaux et d'étoiles, sur une table en bois chaleureuse. "
            "Vue légèrement plongeante en trois-quarts haut, assiette entière ou quasi entière avec une marge naturelle de table autour. "
            f"Recette et présentation: {description}. Ingrédients visibles et cohérents: {ingredients}. "
            "Portion simple et rassurante, quelques accessoires enfant discrets seulement. Nourriture totalement réaliste, sans visage ni dessin animé. "
            "Lumière naturelle chaude et douce, textures réalistes, profondeur de champ légère. Aucun collage, aucune grille, aucun deuxième plat, "
            "aucun texte, logo, watermark, main ou personne, aucun gros flou artificiel, aucune bordure étirée."
        )
    return (
        f"Photo culinaire réaliste et appétissante de {name}, un seul plat dans une grande assiette ronde en céramique beige mouchetée "
        "à bord brun discret, posée sur une table en bois chaleureuse. Vue légèrement plongeante en trois-quarts haut, cadrage cohérent avec "
        "une série éditoriale de recettes: assiette entière ou quasi entière, marge naturelle de table visible autour, aucun bord important coupé. "
        f"Recette et présentation: {description}. Ingrédients visibles et cohérents: {ingredients}. "
        "Lumière naturelle chaude et douce, textures alimentaires réalistes, ingrédients nets et lisibles, couleurs gourmandes mais naturelles. "
        "Quelques ingrédients cohérents en arrière-plan légèrement flous. Aucun collage, aucune grille, aucun deuxième plat, aucun texte, logo, "
        "watermark, main ou personne, aucun gros flou artificiel dans les coins, aucune bordure étirée."
    )


# Format des photos de plats de l'app (cartes iPhone en 4:3), comme les photos existantes de www/Plats/.
# La génération est demandée directement en 4:3 (côtés multiples de 16), en plan large. La taille de
# l'assiette varie d'une génération à l'autre : frame_dish_photo recadre ensuite autour de l'assiette
# repérée par locate_plate pour qu'elle occupe toujours DISH_PLATE_WIDTH_RATIO de la largeur (comme les
# plats existants, sans toucher les bords ni passer sous le cœur favori). fit_dish_photo reste un garde-fou.
DISH_PHOTO_SIZE = (1448, 1086)
DISH_GENERATION_SIZE = "1472x1104"
DISH_PLATE_WIDTH_RATIO = 0.85
# Hauteur maximale de l'assiette dans le cadre (marge de table au-dessus et au-dessous).
DISH_PLATE_MAX_HEIGHT_RATIO = 0.9
# En deçà, la détection est jugée douteuse (assiette minuscule ou mal repérée).
DISH_PLATE_MIN_DETECTED_RATIO = 0.3
DISH_FRAMING_ATTEMPTS = 2


class DishFramingError(RuntimeError):
    """L'assiette générée ne peut pas être recadrée au format des cartes (coupée ou trop grande)."""


def locate_plate(image: bytes, api_key: str) -> dict:
    """Demande au modèle de texte la position de l'assiette (fractions 0-1 de la largeur et de la hauteur)."""
    import io
    from PIL import Image

    with Image.open(io.BytesIO(image)) as source:
        preview = source.convert("RGB")
    preview.thumbnail((768, 768))
    buffer = io.BytesIO()
    preview.save(buffer, "JPEG", quality=85)
    data_url = "data:image/jpeg;base64," + base64.b64encode(buffer.getvalue()).decode("ascii")
    prompt = (
        "Repère l'assiette principale (bord extérieur compris) sur cette photo culinaire. "
        "Réponds UNIQUEMENT par un objet JSON {\"left\":…,\"top\":…,\"right\":…,\"bottom\":…} : "
        "coordonnées du rectangle qui entoure exactement toute l'assiette, en fractions de 0 à 1 de la largeur "
        "(left, right) et de la hauteur (top, bottom) de l'image, origine en haut à gauche. "
        "Si l'assiette dépasse un bord de l'image, mets 0 ou 1 pour ce bord."
    )
    payload = api_json(
        "https://api.openai.com/v1/responses",
        {
            "model": os.getenv("COURSES_TEXT_MODEL", "gpt-6-luna"),
            "input": [{"role": "user", "content": [
                {"type": "input_text", "text": prompt},
                {"type": "input_image", "image_url": data_url},
            ]}],
            "store": False,
        },
        api_key,
    )
    try:
        box = parse_json_object(response_text(payload))
        box = {key: float(box[key]) for key in ("left", "top", "right", "bottom")}
    except Exception as error:
        raise DishFramingError(f"Position de l'assiette illisible: {error}") from error
    if not all(math.isfinite(value) and 0 <= value <= 1 for value in box.values()):
        raise DishFramingError("Position de l'assiette hors de l'image")
    if box["right"] <= box["left"] or box["bottom"] <= box["top"]:
        raise DishFramingError("Position de l'assiette incohérente")
    return box


def frame_dish_photo(image: bytes, box: dict) -> bytes:
    """Recadre en 4:3 autour de l'assiette pour qu'elle fasse DISH_PLATE_WIDTH_RATIO de la largeur."""
    import io
    from PIL import Image

    with Image.open(io.BytesIO(image)) as source:
        photo = source.convert("RGB")
    width, height = photo.size
    edge = 0.005
    if box["left"] <= edge or box["right"] >= 1 - edge or box["top"] <= edge or box["bottom"] >= 1 - edge:
        raise DishFramingError("Assiette coupée par un bord de la photo générée")
    if box["right"] - box["left"] < DISH_PLATE_MIN_DETECTED_RATIO:
        raise DishFramingError("Assiette trop petite ou mal repérée")
    plate_left, plate_right = box["left"] * width, box["right"] * width
    plate_top, plate_bottom = box["top"] * height, box["bottom"] * height
    ratio = DISH_PHOTO_SIZE[0] / DISH_PHOTO_SIZE[1]
    crop_width = max((plate_right - plate_left) / DISH_PLATE_WIDTH_RATIO,
                     (plate_bottom - plate_top) / DISH_PLATE_MAX_HEIGHT_RATIO * ratio)
    crop_height = crop_width / ratio
    if crop_width > width + 1 or crop_height > height + 1:
        raise DishFramingError("Assiette trop grande pour le cadrage des cartes")
    crop_width, crop_height = min(crop_width, width), min(crop_height, height)
    # Centré sur l'assiette, puis ramené dans l'image (l'assiette reste entière : le cadre la contient).
    left = min(max((plate_left + plate_right) / 2 - crop_width / 2, 0), width - crop_width)
    top = min(max((plate_top + plate_bottom) / 2 - crop_height / 2, 0), height - crop_height)
    photo = photo.crop((round(left), round(top), round(left + crop_width), round(top + crop_height)))
    photo = photo.resize(DISH_PHOTO_SIZE, Image.LANCZOS)
    output = io.BytesIO()
    photo.save(output, "PNG", optimize=True)
    return output.getvalue()


def generate_framed_image(name: str, metadata: dict, child: bool, api_key: str) -> bytes:
    """Génère la photo puis la recadre autour de l'assiette ; régénère une fois si le cadrage est impossible."""
    error: Exception | None = None
    for _ in range(DISH_FRAMING_ATTEMPTS):
        image = generate_image(name, metadata, child, api_key)
        try:
            return frame_dish_photo(image, locate_plate(image, api_key))
        except DishFramingError as framing_error:
            error = framing_error
            print(f"Cadrage de la photo impossible ({framing_error}) : nouvelle génération", file=sys.stderr)
    raise RuntimeError(f"Photo de plat impossible à cadrer après {DISH_FRAMING_ATTEMPTS} essais: {error}")


def fit_dish_photo(image: bytes) -> bytes:
    """Recadre au centre la photo générée en 4:3 et la met au format DISH_PHOTO_SIZE (PNG)."""
    import io
    from PIL import Image

    with Image.open(io.BytesIO(image)) as source:
        photo = source.convert("RGB")
    target_ratio = DISH_PHOTO_SIZE[0] / DISH_PHOTO_SIZE[1]
    width, height = photo.size
    if width / height > target_ratio:
        crop_width = round(height * target_ratio)
        left = (width - crop_width) // 2
        photo = photo.crop((left, 0, left + crop_width, height))
    elif width / height < target_ratio:
        crop_height = round(width / target_ratio)
        top = (height - crop_height) // 2
        photo = photo.crop((0, top, width, top + crop_height))
    photo = photo.resize(DISH_PHOTO_SIZE, Image.LANCZOS)
    output = io.BytesIO()
    photo.save(output, "PNG", optimize=True)
    return output.getvalue()


def generate_image(name: str, metadata: dict, child: bool, api_key: str) -> bytes:
    model = os.getenv("COURSES_IMAGE_MODEL", "gpt-image-2")
    # Référence photographique réelle ; un nom de fichier dans le prompt ne suffit pas.
    if "Dessert" in metadata.get("tags", []):
        reference_file = "enfant-creme-brulee.png"
    elif child:
        reference_file = "enfant-pates-jambon.png"
    else:
        reference_file = "salade-cesar-saumon.png"
    reference_path = ROOT / "www" / "Plats" / reference_file
    if not reference_path.is_file():
        fail("Image de référence du thème introuvable: " + reference_file)
    reference_image = "data:image/png;base64," + base64.b64encode(reference_path.read_bytes()).decode("ascii")
    # La référence remplit presque toute la largeur : le modèle copiait son cadrage serré malgré la consigne
    # des 80 % (assiettes coupées par la carte et sous le cœur favori). Le cadrage est donc donné en premier,
    # en chiffres, et la référence ne sert plus qu'au style. Le plan large demandé ici laisse de la marge :
    # la taille finale de l'assiette est fixée ensuite par frame_dish_photo.
    framing = (
        "CADRAGE OBLIGATOIRE POUR LA CARTE IPHONE (prioritaire sur l'image jointe) : image au format 4:3, affichée avec object-fit: cover. "
        "Plan plus large que l'image jointe : l'assiette entière occupe environ 65 à 70 % de la largeur de l'image, jamais plus des 80 % centraux. "
        "L'assiette est centrée horizontalement, entière, jamais coupée par un bord, avec au moins 15 % de table en bois visible "
        "à gauche et à droite, et de la table visible au-dessus et au-dessous d'elle. "
        "Le coin supérieur droit reste de la table ou de l'arrière-plan flou, sans assiette ni nourriture (un bouton y est superposé). "
        "L'image jointe est une RÉFÉRENCE DE STYLE UNIQUEMENT : retrouve son angle trois-quarts, sa perspective "
        "légèrement plongeante, sa lumière chaude naturelle, le style de son assiette et son fond de table en bois, "
        "mais pas son cadrage serré ni la taille de l'assiette dans l'image. "
        "Ne copie jamais ses ingrédients : la nourriture doit être uniquement celle du plat demandé. "
        "Ne prends pas une vue strictement zénithale ; le bord de l'assiette et le volume du plat restent visibles. "
        "Aucun texte, main, watermark, collage, second plat, bord coupé ou angle différent de la référence."
    )
    payload = api_json(
        "https://api.openai.com/v1/images/edits",
        {
            "model": model,
            "images": [{"image_url": reference_image}],
            "prompt": framing + "\n\n" + image_prompt(name, metadata, child),
            "size": DISH_GENERATION_SIZE,
            "quality": "high",
            "output_format": "png",
            "background": "opaque",
            "n": 1,
        },
        api_key,
        timeout=300,
    )
    encoded = ((payload.get("data") or [{}])[0] or {}).get("b64_json")
    if not encoded:
        raise RuntimeError("L'API image n'a retourné aucune image")
    try:
        return base64.b64decode(encoded, validate=True)
    except Exception as error:
        raise RuntimeError("Image OpenAI invalide") from error


def append_child_set(text: str, name: str) -> str:
    pattern = re.compile(r"(const CHILD_DISHES=new Set\(\[)(.*?)(\]\);)", re.S)
    match = pattern.search(text)
    if not match:
        fail("CHILD_DISHES introuvable")
    body = match.group(2)
    existing = [normalize(value.replace("\\'", "'")) for value in re.findall(r"'((?:\\.|[^'])*)'", body)]
    if normalize(name) in existing:
        return text
    quoted = js_quote(name)
    if "\n" in body:
        updated = body.rstrip() + ",\n  " + quoted + "\n"
    else:
        updated = body + ("," if body.strip() else "") + quoted
    return text[: match.start(2)] + updated + text[match.end(2) :]




def find_dishes_insert_position(text: str) -> int:
    """Find the end of DISHES independently of declarations placed after it."""
    start = re.search(r"(?m)^const DISHES=Object\.freeze\(\[[ \t]*\r?$", text)
    if not start:
        fail("Début de DISHES introuvable dans js/catalog/dishes-ui.js")
    end = re.search(r"(?m)^\]\);[ \t]*\r?$", text[start.end():])
    if not end:
        fail("Fin de DISHES introuvable dans js/catalog/dishes-ui.js")
    return start.end() + end.start()


def insert_dish_needs(text: str, name: str, needs: dict[str, float]) -> str:
    """Add one complete two-person recipe without modifying existing amounts."""
    start = re.search(r"(?m)^const DISH_NEEDS_FOR_TWO=Object\.freeze\(\{[ \t]*\r?\n", text)
    if not start or not re.search(r"(?m)^\}\);[ \t]*\r?$", text[start.end():]):
        fail("DISH_NEEDS_FOR_TWO introuvable dans js/catalog/catalog-quantities.js")
    entry = "  " + js_quote(name) + ":{" + ",".join(
        js_quote(item) + ":" + format(amount, "g") for item, amount in needs.items()
    ) + "},\n"
    return text[:start.end()] + entry + text[start.end():]


def insert_collective_recipe(text: str, name: str, profile: dict) -> str:
    start = re.search(r"(?m)^const COLLECTIVE_RECIPES=Object\.freeze\(\{[ \t]*\r?\n", text)
    if not start or not re.search(r"(?m)^\}\);[ \t]*\r?$", text[start.end():]):
        fail("COLLECTIVE_RECIPES introuvable dans js/catalog/catalog-quantities.js")
    entry = "  " + js_quote(name) + ":Object.freeze({servings:" + str(profile["servings"]) + ",needs:Object.freeze({" + ",".join(
        js_quote(item) + ":" + format(amount, "g") for item, amount in profile["needs"].items()
    ) + "})}),\n"
    return text[:start.end()] + entry + text[start.end():]


def integrate_files(name: str, metadata: dict, child: bool, image: bytes) -> tuple[int, str]:
    catalog_path = ROOT / "js/catalog/catalog.js"
    quantities_path = ROOT / "js/catalog/catalog-quantities.js"
    dishes_path = ROOT / "js/catalog/dishes-ui.js"
    local_images_path = ROOT / "js/catalog/dish-local-images.js"
    sw_path = ROOT / "sw.js"
    index_path = ROOT / "index.html"
    catalog_text = catalog_path.read_text(encoding="utf-8")
    quantities_text = quantities_path.read_text(encoding="utf-8")
    dishes_text = dishes_path.read_text(encoding="utf-8")
    local_text = local_images_path.read_text(encoding="utf-8")
    sw_text = sw_path.read_text(encoding="utf-8")
    index_text = index_path.read_text(encoding="utf-8")

    version_match = re.search(r"const APP_VERSION='v(\d+)'", local_text)
    if not version_match:
        fail("Version globale introuvable dans js/catalog/dish-local-images.js")
    new_version = int(version_match.group(1)) + 1

    entry = "  {name:" + js_quote(name) + ",photoId:'',tags:[" + ",".join(js_quote(tag) for tag in metadata["tags"]) + "],ingredients:[" + ",".join(js_quote(item) for item in metadata["ingredients"]) + "]},"
    position = find_dishes_insert_position(dishes_text)
    dishes_text = dishes_text[:position] + entry + "\n" + dishes_text[position:]
    quantities_text = insert_dish_needs(quantities_text, name, metadata["needs"])
    if metadata.get("collective"):
        quantities_text = insert_collective_recipe(quantities_text, name, metadata["collective"])
    if child:
        dishes_text = append_child_set(dishes_text, name)
        local_text = append_child_set(local_text, name)

    catalog_text = re.sub(r"(dishes-ui\.js\?v=)\d+", rf"\g<1>{new_version}", catalog_text, count=1)
    catalog_text, quantities_count = re.subn(r"(catalog-quantities\.js\?v=)\d+", rf"\g<1>{new_version}", catalog_text, count=1)
    if quantities_count != 1:
        fail("Version de js/catalog/catalog-quantities.js introuvable dans js/catalog/catalog.js")
    catalog_text = re.sub(r"(dish-local-images\.js\?v=)\d+", rf"\g<1>{new_version}", catalog_text, count=1)
    local_text = re.sub(r"const APP_VERSION='v\d+'", f"const APP_VERSION='v{new_version}'", local_text, count=1)
    sw_text, count = re.subn(r"const CACHE='courses-app-v\d+-r\d+'", f"const CACHE='courses-app-v{new_version}-r1'", sw_text, count=1)
    if count != 1:
        fail("Version de cache introuvable dans sw.js")
    sw_text = ensure_shell_assets(sw_text, [
        f"./js/catalog/catalog.js?v={new_version}",
        f"./js/catalog/catalog-quantities.js?v={new_version}",
        f"./js/catalog/dishes-ui.js?v={new_version}",
        f"./js/catalog/dish-local-images.js?v={new_version}",
    ])
    index_text, count = re.subn(
        r'(<span class="page-version">)v\d+(</span>)',
        rf'\g<1>v{new_version}\g<2>',
        index_text,
    )
    if count != 3:
        fail("Badges de version visibles introuvables dans index.html")
    index_text = re.sub(r"(catalog\.js\?v=)\d+", rf"\g<1>{new_version}", index_text, count=1)
    # Le script initial des quantités dans index.html suit la même URL que le catalogue et le précache.
    catalog_quantities_asset = f"./js/catalog/catalog-quantities.js?v={new_version}"
    index_text, count = re.subn(
        r'(<script src=")\./js/catalog/catalog-quantities\.js\?v=\d+(" data-catalog-quantities="script">)',
        lambda match: match.group(1) + catalog_quantities_asset + match.group(2),
        index_text,
    )
    if count != 1:
        fail("Référence unique de catalog-quantities.js introuvable dans index.html")

    filename = ("enfant-" if child else "") + slugify(name) + ".png"
    image_path = ROOT / "www" / "Plats" / filename
    if image_path.exists():
        fail(f"Le fichier image existe déjà: {filename}")
    image_path.parent.mkdir(parents=True, exist_ok=True)
    image_path.write_bytes(fit_dish_photo(image))
    catalog_path.write_text(catalog_text, encoding="utf-8")
    quantities_path.write_text(quantities_text, encoding="utf-8")
    dishes_path.write_text(dishes_text, encoding="utf-8")
    local_images_path.write_text(local_text, encoding="utf-8")
    sw_path.write_text(sw_text, encoding="utf-8")
    index_path.write_text(index_text, encoding="utf-8")
    # Vignette de carte et photo de fiche (WebP) : sans elles, l'app retombe sur la photo d'origine
    # et signale « Visuel de catalogue indisponible ». Puis empreintes des visuels du service worker.
    import make_dish_cards
    import update_visual_hashes
    make_dish_cards.make_copies(image_path)
    update_visual_hashes.refresh()
    return new_version, filename


def main() -> None:
    name = re.sub(r"\s+", " ", str(os.getenv("DISH_NAME") or "")).strip()
    selected_category = str(os.getenv("DISH_CATEGORY") or "").strip()
    api_key = str(os.getenv("OPENAI_API_KEY") or "").strip()
    if not name or len(name) > 80:
        fail("Nom de plat invalide")
    if selected_category not in ["", *ALLOWED_TAGS]:
        fail("Catégorie de plat invalide")

    dishes_text = (ROOT / "js/catalog/dishes-ui.js").read_text(encoding="utf-8")
    for existing in existing_dish_names(dishes_text):
        if normalize(existing) == normalize(name):
            local_text = (ROOT / "js/catalog/dish-local-images.js").read_text(encoding="utf-8")
            version = int(re.search(r"const APP_VERSION='v(\d+)'", local_text).group(1))
            child = existing in re.findall(r"'((?:\\.|[^'])*)'", re.search(r"const CHILD_DISHES=new Set\(\[(.*?)\]\);", dishes_text, re.S).group(1))
            filename = ("enfant-" if child else "") + SPECIAL_SLUGS.get(existing, slugify(existing)) + ".png"
            RESULT_PATH.write_text(json.dumps({
                "ok": True,
                "already_exists": True,
                "name": existing,
                "version": version,
                "filename": filename,
            }, ensure_ascii=False, indent=2), encoding="utf-8")
            return

    # Vérifier la structure avant tout appel OpenAI payant.
    find_dishes_insert_position(dishes_text)
    quantities_text = (ROOT / "js/catalog/catalog-quantities.js").read_text(encoding="utf-8")
    if not re.search(r"(?m)^const DISH_NEEDS_FOR_TWO=Object\.freeze\(\{[ \t]*\r?\n", quantities_text):
        fail("DISH_NEEDS_FOR_TWO introuvable dans js/catalog/catalog-quantities.js")
    if not re.search(r"(?m)^const COLLECTIVE_RECIPES=Object\.freeze\(\{[ \t]*\r?\n", quantities_text):
        fail("COLLECTIVE_RECIPES introuvable dans js/catalog/catalog-quantities.js")
    if not api_key:
        fail("Secret GitHub OPENAI_API_KEY manquant")
    catalog_names = load_catalog_names()
    metadata = infer_metadata(name, selected_category, catalog_names, api_key)
    child = "Enfants" in metadata["tags"]
    image = generate_framed_image(name, metadata, child, api_key)
    version, filename = integrate_files(name, metadata, child, image)
    RESULT_PATH.write_text(json.dumps({
        "ok": True,
        "already_exists": False,
        "name": name,
        "version": version,
        "filename": filename,
        "tags": metadata["tags"],
        "ingredients": metadata["ingredients"],
    }, ensure_ascii=False, indent=2), encoding="utf-8")


if __name__ == "__main__":
    try:
        main()
    except Exception as error:
        if not RESULT_PATH.exists():
            RESULT_PATH.write_text(json.dumps({"ok": False, "error": str(error)}, ensure_ascii=False, indent=2), encoding="utf-8")
        print(str(error), file=sys.stderr)
        sys.exit(1)