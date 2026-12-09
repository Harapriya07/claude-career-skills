import re


def compile_personal_terms(terms_file):
    terms = [
        line.strip()
        for line in terms_file.read_text().splitlines()
        if line.strip() and not line.strip().startswith("#")
    ]

    if not terms:
        return None

    return re.compile("|".join(re.escape(term) for term in terms), re.I)