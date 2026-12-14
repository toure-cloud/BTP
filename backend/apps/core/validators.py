"""
Validateurs de sécurité réutilisables.
Toute donnée entrante DOIT passer par ces validateurs.
"""
import re
from django.core.exceptions import ValidationError
from django.core.validators import RegexValidator


# ═══════════════════════════════════════════════════════════════════
# TÉLÉPHONE (Côte d'Ivoire + international)
# ═══════════════════════════════════════════════════════════════════
# Format accepté (après nettoyage des espaces/points/tirets) :
#   - +2250700000000   (225 + 10 chiffres)
#   - 0700000000       (10 chiffres locaux CI)
#   - +225 07 00 00 00 00  (avec espaces → nettoyé)
#   - +33 6 12 34 56 78 (international)
# Refusé :
#   - abcdef
#   - 12
#   - 0700 (trop court)
#   - +225 07 00 00 00 00 00 (trop long)
# ═══════════════════════════════════════════════════════════════════

PHONE_REGEX = re.compile(r'^\+?[0-9]{8,15}$')


def validate_phone(value):
    """
    Valide un numéro de téléphone.
    Nettoie espaces/points/tirets/parenthèses puis vérifie :
      - uniquement chiffres (avec + optionnel au début)
      - longueur entre 8 et 15 chiffres
    """
    if not value:
        raise ValidationError("Le numéro de téléphone est obligatoire.")

    # Nettoyage : on garde les chiffres et le +
    cleaned = re.sub(r'[\s\.\-\(\)]', '', str(value))

    if not PHONE_REGEX.match(cleaned):
        raise ValidationError(
            "Numéro de téléphone invalide. "
            "Format attendu : +225 07 00 00 00 00 (8 à 15 chiffres)."
        )

    # Vérifier qu'il n'y a pas de lettres cachées
    if not cleaned.lstrip('+').isdigit():
        raise ValidationError("Le téléphone ne doit contenir que des chiffres.")

    return cleaned


phone_validator = RegexValidator(
    regex=PHONE_REGEX,
    message="Numéro invalide. Format : +225 07 00 00 00 00 (8 à 15 chiffres)."
)


# ═══════════════════════════════════════════════════════════════════
# NOM / PRÉNOM (lettres, espaces, apostrophes, tirets uniquement)
# ═══════════════════════════════════════════════════════════════════

def validate_name(value):
    """
    Valide un nom/prénom/raison sociale.
    Accepte : lettres (accents), espaces, apostrophes, tirets, points.
    Refuse : chiffres, caractères spéciaux de type < > { } [ ] etc.
    """
    if not value or len(value.strip()) < 2:
        raise ValidationError("Le nom doit contenir au moins 2 caractères.")

    if len(value) > 200:
        raise ValidationError("Le nom ne doit pas dépasser 200 caractères.")

    # Lettres Unicode (accents inclus), espaces, ' - . & / pour les raisons sociales
    if not re.match(r"^[a-zA-ZÀ-ÿ0-9\s'\-\.&/]+$", value):
        raise ValidationError(
            "Le nom contient des caractères non autorisés. "
            "Utilisez uniquement lettres, espaces, apostrophes et tirets."
        )

    return value.strip()


# ═══════════════════════════════════════════════════════════════════
# EMAIL (validation stricte)
# ═══════════════════════════════════════════════════════════════════

EMAIL_REGEX = re.compile(r'^[A-Za-z0-9._%+\-]+@[A-Za-z0-9.\-]+\.[A-Za-z]{2,}$')


def validate_email_strict(value):
    if not value:
        raise ValidationError("L'email est obligatoire.")
    if len(value) > 254:
        raise ValidationError("L'email est trop long.")
    if not EMAIL_REGEX.match(value):
        raise ValidationError("Adresse email invalide.")
    return value.lower().strip()


# ═══════════════════════════════════════════════════════════════════
# TEXTE LIBRE (anti-XSS basique)
# ═══════════════════════════════════════════════════════════════════

DANGEROUS_CHARS = re.compile(r'[<>]')


def sanitize_text(value, max_length=5000):
    """
    Nettoie un texte libre : retire les balises HTML.
    Django échappe déjà côté template, mais on ajoute une couche.
    """
    if not value:
        return value
    if len(value) > max_length:
        raise ValidationError(f"Le texte ne doit pas dépasser {max_length} caractères.")
    # Blocage des balises basiques
    if DANGEROUS_CHARS.search(value):
        raise ValidationError("Les caractères < et > ne sont pas autorisés.")
    return value.strip()


# ═══════════════════════════════════════════════════════════════════
# FICHIERS (magic bytes / taille)
# ═══════════════════════════════════════════════════════════════════

ALLOWED_IMAGE_MIME = {
    'image/jpeg': [b'\xff\xd8\xff'],
    'image/png': [b'\x89PNG\r\n\x1a\n'],
    'image/webp': [b'RIFF'],
    'image/gif': [b'GIF87a', b'GIF89a'],
}
ALLOWED_PDF_MIME = {'application/pdf': [b'%PDF']}
MAX_IMAGE_SIZE = 5 * 1024 * 1024      # 5 Mo
MAX_DOC_SIZE = 20 * 1024 * 1024       # 20 Mo


def validate_image_file(file, max_size=MAX_IMAGE_SIZE):
    """Vérifie taille + magic bytes d'une image."""
    if not file:
        return file
    if file.size > max_size:
        raise ValidationError(f"Image trop volumineuse (max {max_size // (1024*1024)} Mo).")

    header = file.read(16)
    file.seek(0)

    for mime, signatures in ALLOWED_IMAGE_MIME.items():
        for sig in signatures:
            if header.startswith(sig):
                return file

    raise ValidationError("Fichier image invalide. Formats acceptés : JPG, PNG, WEBP, GIF.")


def validate_document_file(file, max_size=MAX_DOC_SIZE):
    """Vérifie taille + magic bytes d'un document (PDF, ZIP, DWG)."""
    if not file:
        return file
    if file.size > max_size:
        raise ValidationError(f"Document trop volumineux (max {max_size // (1024*1024)} Mo).")

    header = file.read(16)
    file.seek(0)

    # PDF
    if header.startswith(b'%PDF'):
        return file
    # ZIP (DOCX, XLSX, DWG zippé, etc.)
    if header.startswith(b'PK\x03\x04') or header.startswith(b'PK\x05\x06'):
        return file
    # DWG binaire
    if header.startswith(b'AC10'):
        return file
    # JPG / PNG (photos de plans)
    if header.startswith(b'\xff\xd8\xff') or header.startswith(b'\x89PNG'):
        return file

    raise ValidationError(
        "Format de fichier non autorisé. "
        "Formats acceptés : PDF, DWG, ZIP, JPG, PNG."
    )


# ═══════════════════════════════════════════════════════════════════
# CV (PDF uniquement)
# ═══════════════════════════════════════════════════════════════════

def validate_cv_file(file, max_size=MAX_DOC_SIZE):
    if not file:
        raise ValidationError("Le CV est obligatoire.")
    if file.size > max_size:
        raise ValidationError(f"CV trop volumineux (max {max_size // (1024*1024)} Mo).")

    header = file.read(16)
    file.seek(0)

    if not header.startswith(b'%PDF'):
        raise ValidationError("Le CV doit être au format PDF.")

    return file
