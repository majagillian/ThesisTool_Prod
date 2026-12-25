import{n}from"./teile-aIdcobdo.js";var t=`/*
 * Führt Python in einem eigenen Hintergrund-Thread aus, damit die Oberfläche beim Laden und Rechnen bedienbar bleibt.
 * Alle Texte bleiben im Browser. Von außen geladen wird nur Python selbst.
 *
 * Warum einfaches JavaScript: python.ts startet diesen Text direkt als Worker. Nur so läuft er auch,
 * wenn die App als einzelne Datei per Doppelklick geöffnet wird.
 */
const BRUECKE = \`
import sys
sys.path.insert(0, "/thesis")
from thesis_core.bruecke import rufe

def _rufe(aufgabe, text, dateien):
    text, dateien = rufe(aufgabe, text, {k: bytes(v) for k, v in dateien.to_py().items()})
    return text, dateien
\`;

/** @type {Promise<any> | null} */
let python = null;

async function starte(s, melde) {
  melde('Python wird geladen. Das dauert nur beim ersten Mal länger.');
  const adresse = \`\${s.quelle}pyodide.mjs\`;
  const { loadPyodide } = await import(adresse);
  const py = await loadPyodide({ indexURL: s.quelle });
  await py.loadPackage(['lxml', 'typing-extensions']);
  py.unpackArchive(s.paket, 'wheel');
  py.FS.mkdirTree('/thesis/thesis_core');
  for (const [name, code] of Object.entries(s.module)) py.FS.writeFile(\`/thesis/thesis_core/\${name}\`, code);
  py.runPython(BRUECKE);
  return py;
}

self.onmessage = async ({ data: a }) => {
  const sende = (x) => self.postMessage({ id: a.id, ...x });
  let py;
  try {
    python ??= starte(a.start, (stufe) => sende({ stufe }));
    py = await python;
  } catch (e) {
    python = null; // der nächste Versuch beginnt von vorn
    return sende({ fehler: String(e), laden: true });
  }
  try {
    sende({ stufe: 'Datei wird verarbeitet.' });
    const e = py.globals.get('_rufe')(a.aufgabe, a.text, a.dateien);
    const [text, dateien] = e.toJs({ dict_converter: Object.fromEntries });
    e.destroy();
    sende({ ergebnis: { text, dateien } });
  } catch (e) {
    sende({ fehler: String(e) });
  }
};
`,e=new URL(`python_docx-1.2.0-py3-none-any-DbK5kLcB.whl`,import.meta.url).href,r=Object.fromEntries(Object.entries(Object.assign({"../../../thesis_core/thesis_core/__init__.py":`"""Fachlogik von Caros Thesis. Reines Python, ohne Zugriff auf Netz oder Oberfläche."""
`,"../../../thesis_core/thesis_core/bruecke.py":`"""Einziger Eingang für den Browser: Name der Aufgabe, JSON-Text und Dateien hinein, dasselbe wieder heraus."""

import json

from . import literatur, projektpaket, refiqda, textanalyse, wordexport, wordimport


def rufe(aufgabe: str, text: str, dateien: dict[str, bytes]) -> tuple[str, dict[str, bytes]]:
    d = json.loads(text) if text else None
    try:
        match aufgabe:
            case "word-export":
                return "{}", {"datei": wordexport.exportiere(d)}
            case "word-import":
                return json.dumps(wordimport.lies_word(dateien["datei"])), {}
            case "word-text":
                return json.dumps({"text": wordimport.nur_text(dateien["datei"])}), {}
            case "literatur":
                return json.dumps({"quellen": literatur.lies(d["text"])}), {}
            case "bibtex":
                return json.dumps({"text": literatur.bibtex(d["quellen"])}), {}
            case "qda-export":
                return "{}", {"datei": refiqda.schreibe(d["titel"], d["codes"], d["interviews"])}
            case "qda-import":
                return json.dumps(refiqda.lies(dateien["datei"])), {}
            case "textpruefung":
                return json.dumps(textanalyse.pruefe(d)), {}
            case "paket":
                return "{}", {"datei": projektpaket.packe(d["daten"], dateien, d.get("beigaben"))}
            case "auspacken":
                p, anhang = projektpaket.entpacke(dateien["datei"])
                return json.dumps({"projekt": p}), anhang
    except ValueError as e:  # nur erwartete, verständlich formulierte Fehler
        return json.dumps({"fehler": str(e)}), {}
    raise KeyError(aufgabe)
`,"../../../thesis_core/thesis_core/literatur.py":`"""Liest und schreibt Literaturlisten als BibTeX und RIS (Zotero, Citavi, Bibliothekskataloge)."""

import re
import unicodedata

BIB_ARTEN = {"book": "book", "mvbook": "book", "article": "article-journal", "incollection": "chapter", "inbook": "chapter",
             "inproceedings": "chapter", "online": "webpage", "electronic": "webpage", "www": "webpage"}
RIS_ARTEN = {"BOOK": "book", "EBOOK": "book", "JOUR": "article-journal", "JFULL": "article-journal", "MGZN": "article-journal",
             "CHAP": "chapter", "ECHAP": "chapter", "CONF": "chapter", "ELEC": "webpage", "WEB": "webpage", "BLOG": "webpage"}
AKZENTE = {'"': "\\u0308", "'": "\\u0301", "\`": "\\u0300", "^": "\\u0302", "~": "\\u0303", "c": "\\u0327", "v": "\\u030c", "=": "\\u0304", ".": "\\u0307"}
ZEICHEN = {r"\\ss": "ß", r"\\o": "ø", r"\\O": "Ø", r"\\aa": "å", r"\\AA": "Å", r"\\ae": "æ", r"\\AE": "Æ", r"\\i": "ı", r"\\l": "ł", r"\\L": "Ł"}


def _latex(text):
    """Macht aus LaTeX-Schreibweisen wie {\\\\"o} normale Buchstaben."""
    text = re.sub(r"\\\\([\\"'\`^~=.]|[cv](?=[\\s{]))\\s*\\{?\\\\?([A-Za-zı])\\}?", lambda m: unicodedata.normalize("NFC", m[2].replace("ı", "i") + AKZENTE[m[1]]), text)
    text = re.sub(r"\\\\(ss|o|O|aa|AA|ae|AE|i|l|L)(?![A-Za-z])\\s?", lambda m: ZEICHEN["\\\\" + m[1]], text)
    text = re.sub(r"\\\\(?:textit|textbf|emph|enquote)\\s*", "", text)
    text = re.sub(r"\\\\([&%$#_{}])", r"\\1", text)
    return re.sub(r"\\s+", " ", text.replace("{", "").replace("}", "").replace("--", "–").replace("~", " ")).strip()


def _name(text):
    text = text.strip()
    if "," in text:
        teile = [t.strip() for t in text.split(",")]
        return {"family": teile[0], "given": " ".join(teile[1:])}
    teile = text.split()
    return {"family": teile[-1], "given": " ".join(teile[:-1])} if teile else {"family": "", "given": ""}


def _quelle(art, werte):
    q = {"type": art, "title": "", "author": [], "jahr": "", **{k: w for k, w in werte.items() if w}}
    if q.get("DOI"):
        q["DOI"] = re.sub(r"^https?://(dx\\.)?doi\\.org/", "", q["DOI"])
    return q


def _bibtex(text):
    quellen = []
    for m in re.finditer(r"@(\\w+)\\s*\\{\\s*([^,\\s]*)\\s*,", text):
        art = m[1].lower()
        if art in ("comment", "string", "preamble"):
            continue
        f = _felder(text, m.end())
        jahr = re.search(r"\\d{4}", f.get("year") or f.get("date") or "")
        typ = BIB_ARTEN.get(art, "book")
        if typ == "book" and f.get("url") and not f.get("publisher") and art == "misc":
            typ = "webpage"

        def namen(feld):
            return [_name(_latex(n)) for n in re.split(r"\\s+and\\s+", f.get(feld, "")) if n.strip()]

        titel = _latex(f.get("title", ""))
        if f.get("subtitle"):
            titel += ": " + _latex(f["subtitle"])
        quellen.append(_quelle(typ, {
            "title": titel, "author": namen("author"), "editor": namen("editor"), "jahr": jahr[0] if jahr else "",
            "container-title": _latex(f.get("journaltitle") or f.get("journal") or f.get("booktitle") or ""),
            "publisher": _latex(f.get("publisher") or f.get("school") or f.get("institution") or ""), "volume": _latex(f.get("volume", "")),
            "issue": _latex(f.get("number") or f.get("issue") or ""), "page": _latex(f.get("pages", "")).replace(" ", ""), "DOI": f.get("doi", "").strip(), "URL": f.get("url", "").strip(),
        }))
    return quellen


def _felder(text, i):
    """Felder eines BibTeX-Eintrags; Werte in {…}, "…" oder als Zahl, auch mit # verbunden."""
    felder = {}
    feld = re.compile(r"[\\s,]*([\\w-]+)\\s*=\\s*")
    while m := feld.match(text, i):
        i, wert = m.end(), ""
        while i < len(text):
            anfang = text[i]
            if anfang in '{"':
                tiefe, a = 0, i + 1
                i += 1
                while i < len(text) and not (tiefe == 0 and text[i] == ("}" if anfang == "{" else '"') and text[i - 1] != "\\\\"):
                    tiefe += {"{": 1, "}": -1}.get(text[i], 0) if text[i - 1] != "\\\\" else 0
                    i += 1
                wert += text[a:i]
                i += 1
            elif w := re.compile(r"[^,}\\s#]+").match(text, i):
                wert += w[0]
                i = w.end()
            if not (v := re.compile(r"\\s*#\\s*").match(text, i)):
                break
            i = v.end()
        felder[m[1].lower()] = wert
    return felder


def _ris(text):
    quellen, f = [], {}
    for zeile in text.splitlines():
        m = re.match(r"\\s*([A-Z][A-Z0-9])\\s{1,2}-\\s?(.*)", zeile)
        if not m:
            continue
        schluessel, wert = m[1], m[2].strip()
        if schluessel == "TY":
            f = {"TY": [wert]}
        elif schluessel == "ER":
            if f:
                quellen.append(_aus_ris(f))
            f = {}
        elif wert:
            f.setdefault(schluessel, []).append(wert)
    if f.get("TI") or f.get("T1"):
        quellen.append(_aus_ris(f))
    return quellen


def _aus_ris(f):
    def erst(*namen):
        return next((f[n][0] for n in namen if f.get(n)), "")

    jahr = re.search(r"\\d{4}", erst("PY", "Y1", "DA"))
    seiten = "–".join(x for x in (erst("SP"), erst("EP")) if x)
    return _quelle(RIS_ARTEN.get(erst("TY").upper(), "book"), {
        "title": erst("TI", "T1", "CT"), "author": [_name(n) for n in f.get("AU", []) + f.get("A1", [])], "editor": [_name(n) for n in f.get("A2", []) + f.get("ED", [])],
        "jahr": jahr[0] if jahr else "", "container-title": erst("JO", "T2", "JF", "BT"), "publisher": erst("PB"), "volume": erst("VL"), "issue": erst("IS"),
        "page": seiten.replace("-", "–"), "DOI": erst("DO"), "URL": erst("UR"),
    })


def lies(text: str) -> list[dict]:
    """Erkennt das Format selbst. Leere Liste, wenn nichts Lesbares enthalten ist."""
    quellen = _ris(text) if re.search(r"^\\s*TY\\s{1,2}-", text, re.MULTILINE) else _bibtex(text)
    return [q for q in quellen if q["title"]]


def bibtex(quellen: list[dict]) -> str:
    """Schreibt BibTeX in UTF-8, wie es Zotero und Citavi lesen."""
    arten = {"book": "book", "article-journal": "article", "chapter": "incollection", "webpage": "online"}
    zeilen, vergeben = [], set()
    for q in quellen:
        name = re.sub(r"\\W", "", (q.get("author") or [{"family": "ohne"}])[0]["family"]) or "quelle"
        basis = f'{name}{q.get("jahr", "")}'
        schluessel, n = basis, 0
        while schluessel in vergeben:
            schluessel = f"{basis}{chr(97 + n % 26)}{n // 26 or ''}"
            n += 1
        vergeben.add(schluessel)
        artikel = q["type"] == "article-journal"
        felder = {
            "title": q.get("title"), "author": q.get("author"), "editor": q.get("editor"), "year": q.get("jahr"),
            "journal" if artikel else "booktitle": q.get("container-title"), "publisher": q.get("publisher"),
            "volume": q.get("volume"), "number": q.get("issue"), "pages": (q.get("page") or "").replace("–", "--"), "doi": q.get("DOI"), "url": q.get("URL"),
        }
        zeilen.append(f"@{arten.get(q['type'], 'misc')}{{{schluessel},")
        for k, w in felder.items():
            if isinstance(w, list):
                w = " and ".join(f'{x["family"]}, {x["given"]}' if x.get("given") else f'{{{x["family"]}}}' for x in w)
            if w:
                zeilen.append(f"  {k} = {{{w}}},")
        zeilen.append("}\\n")
    return "\\n".join(zeilen)
`,"../../../thesis_core/thesis_core/projektpaket.py":`"""Vollständiger Projektexport als ZIP: für Menschen lesbar und in der App wieder importierbar."""

import csv
import io
import json
import re
import zipfile

from .literatur import bibtex
from .wordexport import exportiere

FORMATVERSION = 1


class KeinProjektpaket(ValueError):
    """Die Datei ist kein Export dieser App."""


def _dateiname(text):
    return re.sub(r"\\s+", " ", re.sub(r"[^\\w .-]+", " ", text)).strip(" .")[:70] or "ohne Titel"


def _csv(zeilen):
    b = io.StringIO()
    # Ein führendes = + - @ würde Excel als Formel ausführen.
    csv.writer(b, delimiter=";").writerows([[f"'{z}" if isinstance(z, str) and z[:1] in "=+-@" else z for z in r] for r in zeilen])
    return "\\ufeff" + b.getvalue()


def markdown(knoten, arbeit, tiefe=0):
    """Dokument als Markdown, mit fertigen Belegen."""
    kinder = knoten.get("content", [])

    def zeile(k):
        aus = ""
        for x in k.get("content", []):
            a = x.get("attrs", {})
            match x.get("type"):
                case "text":
                    t = x["text"]
                    marken = {m["type"] for m in x.get("marks", [])}
                    aus += f"**{t}**" if "bold" in marken else f"*{t}*" if "italic" in marken else t
                case "nachweis":
                    aus += arbeit["belege"].get(a["id"], "[Quelle fehlt]")
                case "fussnote":
                    aus += f' [Fußnote: {a.get("text", "")}]'
                case "querverweis":
                    aus += arbeit.get("verweise", {}).get(a["ziel"], "[Verweis fehlt]")
                case "hardBreak":
                    aus += "  \\n"
        return aus

    match knoten.get("type"):
        case "paragraph":
            return zeile(knoten) + "\\n\\n"
        case "heading":
            return "#" * (knoten["attrs"]["level"] + 0) + " " + zeile(knoten) + "\\n\\n"
        case "blockquote":
            return "".join(f"> {z}\\n" for k in kinder for z in markdown(k, arbeit).strip().split("\\n")) + "\\n"
        case "bulletList" | "orderedList" as art:
            aus = ""
            for i, p in enumerate(kinder):
                inhalt = "".join(markdown(k, arbeit, tiefe + 1) for k in p.get("content", [])).strip()
                aus += "  " * tiefe + ("- " if art == "bulletList" else f"{i + 1}. ") + inhalt + "\\n"
            return aus + ("\\n" if tiefe == 0 else "")
        case "abbildung":
            a = knoten["attrs"]
            return f'[{arbeit.get("verweise", {}).get(a.get("id"), "Abbildung")}: {a.get("beschriftung") or ""}]\\n\\n'
        case "tabellentitel":
            return f'**{arbeit.get("verweise", {}).get(knoten["attrs"].get("id"), "Tabelle")}: {zeile(knoten)}**\\n\\n'
        case "table":
            reihen = [[" ".join(zeile(p) for p in z.get("content", [])).replace("|", "\\\\|") for z in r.get("content", [])] for r in kinder]
            if not reihen:
                return ""
            n = len(reihen[0])
            return "\\n".join("| " + " | ".join(r) + " |" for r in [reihen[0], ["---"] * n, *reihen[1:]]) + "\\n\\n"
        case _:
            return "".join(markdown(k, arbeit, tiefe) for k in kinder)


def kontext(p, arbeit):
    """Thesis-Kontext als Markdown. Der Name der Betreuung steht hier bewusst nicht."""
    absprachen = sorted(((r["datum"], a["text"]) for r in p["ruecksprachen"] for a in r["absprachen"]), reverse=True)
    zeilen = ["# Thesis-Kontext", "", f'**Thema:** {p["titel"]}', "", f'**Forschungsfrage:** {p["frage"] or "noch offen"}', "", f'**Methode:** {p["methode"] or "noch offen"}', "",
              f'**Abgabe:** {p["abgabe"] or "noch offen"}', "", f'**Umfang:** {p["zielWoerter"]} Wörter, Zitierstil {p["stil"]}', "", "## Gliederung", ""]
    zeilen += [f'- {k["nummer"]} {k["titel"]}' for k in arbeit["kapitel"]]
    zeilen += ["", "## Absprachen mit der Betreuung", "", "Neuere Absprachen gehen älteren vor.", ""]
    zeilen += [f"- {d}: {t}" for d, t in absprachen] or ["- noch keine"]
    return "\\n".join(zeilen) + "\\n"


def packe(daten: dict, dateien: dict[str, bytes], beigaben: dict[str, str] | None = None) -> bytes:
    """daten: projekt, arbeit (wie beim Word-Export), bereiche, transkripte, zuordnung, ki, fehlend."""
    p, arbeit = json.loads(json.dumps(daten["projekt"])), daten["arbeit"]
    bereiche = set(daten.get("bereiche") or ["thesis", "kontext", "betreuung", "planung", "literatur", "interviews", "agent", "verlauf"])
    transkripte = daten.get("transkripte", "keine")  # keine, pseudonymisiert, original
    fehlend = list(daten.get("fehlend") or [])

    # Was abgewählt ist, darf auch in projekt.json nicht stehen.
    if "interviews" not in bereiche or transkripte == "keine":
        p["interviews"] = []
        p["zuordnungen"] = []
    elif transkripte == "pseudonymisiert":
        weg = [i["name"] for i in p["interviews"] if not i.get("pseudonymisiert")]
        fehlend += [f"Interview „{n}“: noch nicht pseudonymisiert" for n in weg]
        p["interviews"] = [i for i in p["interviews"] if i.get("pseudonymisiert")]
    if not daten.get("zuordnung") or transkripte != "original":
        p["zuordnungen"] = []
    for bereich, felder in {"interviews": ["codes"], "literatur": ["quellen", "exzerpte"], "planung": ["aufgaben"], "betreuung": ["ruecksprachen"], "kontext": ["notizen", "tagebuch", "methoden"], "verlauf": ["kommentare"], "thesis": ["kapitel"]}.items():
        if bereich not in bereiche:
            for f in felder:
                p[f] = []
    # Gespräche mit der KI können Interviewstellen enthalten und gehen deshalb nur mit, wenn Transkripte mitgehen.
    if "verlauf" not in bereiche:
        p["gespraeche"] = []
    elif transkripte == "keine":
        p["gespraeche"] = [g for g in p.get("gespraeche", []) if not g.get("mitInterviews")]
    p["freigaben"] = []

    puffer = io.BytesIO()
    with zipfile.ZipFile(puffer, "w", zipfile.ZIP_DEFLATED) as z:
        def schreibe(name, inhalt):
            z.writestr(name, inhalt.encode() if isinstance(inhalt, str) else inhalt)

        if "thesis" in bereiche:
            schreibe("thesis/Arbeit.docx", exportiere(arbeit))
            alles = f'# {arbeit["titel"]}\\n\\n'
            for i, k in enumerate(arbeit["kapitel"]):
                name = f'thesis/kapitel/{i + 1:02d} {_dateiname(k["titel"])}'
                text = f'{"#" * k["ebene"]}{"#" if k["ebene"] == 1 else "#"} {k["nummer"]} {k["titel"]}\\n\\n{markdown(k["inhalt"], arbeit)}'
                alles += text
                schreibe(f"{name}.md", text)
                schreibe(f"{name}.docx", exportiere({**arbeit, "titel": k["titel"], "kapitel": [k], "anhang": [], "kommentare": []}))
            schreibe("thesis/Arbeit.md", alles)
        if "kontext" in bereiche:
            schreibe("kontext/THESIS-KONTEXT.md", daten.get("kontext") if daten.get("kontext") and "betreuung" in bereiche else kontext(p if "betreuung" in bereiche else {**p, "ruecksprachen": []}, arbeit))
            schreibe("kontext/Notizen.md", "# Notizen\\n\\n" + "\\n".join(f'- {n["text"]}' for n in p["notizen"]) + "\\n")
            schreibe("kontext/Forschungstagebuch.md", "# Forschungstagebuch\\n\\n" + "".join(f'## {t["datum"]}\\n\\n{t["text"]}\\n\\n' for t in p.get("tagebuch", [])))
        if "betreuung" in bereiche:
            for r in p["ruecksprachen"]:
                schreibe(f'betreuung/{r["datum"]} Ruecksprache.md', f'# Rücksprache am {r["datum"]}\\n\\n## Agenda\\n\\n' + "".join(f"- {a}\\n" for a in r["agenda"])
                         + (f'\\n## Ergebnisse\\n\\n{r["ergebnis"]}\\n' if r.get("ergebnis") else "") + "\\n## Verbindliche Absprachen\\n\\n" + "".join(f'- {a["text"]}\\n' for a in r["absprachen"]))
        if "planung" in bereiche:
            phasen = daten.get("phasen") or []
            schreibe("planung/Phasenplan.csv", _csv([["Phase", "Beginn", "Ende"], *[[f["name"], f["von"], f["bis"]] for f in phasen]]))
            schreibe("planung/Aufgaben.csv", _csv([["Aufgabe", "Status", "Phase"], *[[a["titel"], a["status"], a["phase"]] for a in p["aufgaben"]]]))
            schreibe("planung/Planung.md", f'# Planung\\n\\nAbgabe: {p["abgabe"] or "offen"}\\n\\nZiel: {p["zielWoerter"]} Wörter, {p["wochenziel"]} pro Woche\\n\\n'
                     + "".join(f'- {f["name"]}: {f["von"]} bis {f["bis"]}\\n' for f in phasen) + "\\n## Aufgaben\\n\\n" + "".join(f'- [{"x" if a["status"] == "erledigt" else " "}] {a["titel"]}\\n' for a in p["aufgaben"]))
        if "literatur" in bereiche:
            schreibe("literatur/Literatur.bib", bibtex(p["quellen"]))
            titel = {q["id"]: q["title"] for q in p["quellen"]}
            schreibe("literatur/Exzerpte.md", "# Exzerpte\\n\\n" + "".join(f'## {titel.get(e["quelleId"], "Quelle fehlt")}{", S. " + e["seite"] if e["seite"] else ""}\\n\\n> {e["text"]}\\n\\n{e["gedanke"]}\\n\\n' for e in p["exzerpte"]))
            if daten.get("csl"):
                schreibe("literatur/Zitierstil.csl", daten["csl"])
        if p["interviews"]:
            codes = {c["id"]: c["name"] for c in p["codes"]}
            stellen = [["Interview", "Absatz", "Code", "Textstelle"]]
            for i in p["interviews"]:
                schreibe(f'interviews/{_dateiname(i["name"])}.md', f'# {i["name"]}\\n\\n{i["merkmale"]}\\n\\n' + "".join(f'[{n + 1}] **{a["wer"]}:** {a["text"]}\\n\\n' for n, a in enumerate(i["absaetze"])) + (f'## Memo\\n\\n{i["memo"]}\\n' if i["memo"] else ""))
                stellen += [[i["name"], k["absatz"] + 1, codes.get(k["codeId"], ""), i["absaetze"][k["absatz"]]["text"][k["von"]:k["bis"]]] for k in i["kodierungen"] if k["absatz"] < len(i["absaetze"])]
            schreibe("interviews/Kodierungen.csv", _csv(stellen))
        if "interviews" in bereiche:
            schreibe("interviews/Codesystem.md", "# Codesystem\\n\\n" + "".join(f'## {c["name"]}\\n\\n{c["definition"]}\\n\\nAnkerbeispiel: {c["anker"] if transkripte != "keine" else "nicht enthalten"}\\n\\nKodierregel: {c["regel"]}\\n\\n' for c in p["codes"]))
            if p["zuordnungen"]:
                schreibe("interviews/VERTRAULICH Zuordnung.json", json.dumps(p["zuordnungen"], ensure_ascii=False, indent=1))
        if "agent" in bereiche:
            for name, text in (beigaben or {}).items():
                schreibe(f"agent/{name}", text)
        if "verlauf" in bereiche:
            schreibe("verlauf/Kommentare.csv", _csv([["Datum", "Von", "Art", "Kommentar", "Erledigt"], *[[k["datum"], k["von"], k["art"], k["text"], "ja" if k["erledigt"] else "nein"] for k in p["kommentare"]]]))
            schreibe("verlauf/KI-Nutzung.csv", _csv([["Datum", "Funktion", "Stelle", "Anbieter", "Modell"], *[[k["datum"], k["funktion"], k["stelle"], k["anbieter"], k["modell"]] for k in daten.get("ki") or []]]))

        pdf_erlaubt, bild_erlaubt = "literatur" in bereiche, "thesis" in bereiche
        p["dateien"] = [d for d in p.get("dateien", []) if (pdf_erlaubt if d["typ"] == "pdf" else bild_erlaubt)]
        for d in p["dateien"]:
            ordner = "literatur/pdf" if d["typ"] == "pdf" else "thesis/abbildungen"
            if d["id"] in dateien:
                d["pfad"] = f'{ordner}/{d["id"]} {_dateiname(d["name"])}'
                schreibe(d["pfad"], dateien[d["id"]])
                if f'{d["id"]}.txt' in dateien:
                    schreibe(f'{d["pfad"]}.txt', dateien[f'{d["id"]}.txt'])
            else:
                fehlend.append(f'Datei „{d["name"]}“ konnte nicht geladen werden')
        schreibe("projekt.json", json.dumps({"format": "caros-thesis", "version": FORMATVERSION, "projekt": p}, ensure_ascii=False, indent=1))
        schreibe("LIESMICH.md", LIESMICH + ("\\n## Nicht enthalten\\n\\n" + "".join(f"- {f}\\n" for f in fehlend) if fehlend else ""))
    return puffer.getvalue()


LIESMICH = """# Dein Projekt

Alle Ordner lassen sich auch ohne die App lesen: .docx mit Word, .md mit jedem Textprogramm, .csv mit Excel.

| Ordner | Inhalt |
|---|---|
| thesis | gesamte Arbeit und einzelne Kapitel |
| kontext | Thema, Frage, Absprachen, Notizen, Forschungstagebuch |
| betreuung | Rücksprachen |
| planung | Phasenplan und Aufgaben |
| literatur | BibTeX, Exzerpte, PDFs |
| interviews | Transkripte, Codesystem, Kodierungen |
| agent | Anleitung, um mit einer KI außerhalb der App weiterzuarbeiten |
| verlauf | Kommentare, KI-Nutzung |

projekt.json braucht die App, um alles wiederherzustellen: Projekte, dann „Projekt wiederherstellen“.
Schlüssel und Passwörter sind nie enthalten.
"""


def entpacke(daten: bytes) -> tuple[dict, dict[str, bytes]]:
    """Projekt und Dateien aus einem Export."""
    try:
        with zipfile.ZipFile(io.BytesIO(daten)) as z:
            if sum(i.file_size for i in z.infolist()) > 1_500_000_000:
                raise KeinProjektpaket("Das Paket ist zu groß.")
            inhalt = json.loads(z.read("projekt.json"))
            if inhalt.get("format") != "caros-thesis":
                raise KeyError
            if inhalt["version"] > FORMATVERSION:
                raise KeinProjektpaket("Dieses Paket stammt aus einer neueren Version der App. Lade die App neu.")
            p = inhalt["projekt"]
            dateien = {d["id"]: z.read(d["pfad"]) for d in p.get("dateien", []) if d.get("pfad") in z.namelist()}
            for d in p.get("dateien", []):
                if (text := f'{d.pop("pfad", "")}.txt') in z.namelist():
                    dateien[f'{d["id"]}.txt'] = z.read(text)
            return p, dateien
    except (zipfile.BadZipFile, KeyError, json.JSONDecodeError) as e:
        raise KeinProjektpaket("Das ist kein Projektpaket dieser App. Wähle die ZIP-Datei, die du beim Projektexport gespeichert hast.") from e
`,"../../../thesis_core/thesis_core/refiqda.py":`"""Austausch mit MAXQDA, ATLAS.ti und NVivo über das offene Format REFI-QDA (.qdpx)."""

import io
import uuid
import xml.etree.ElementTree as ET
import zipfile

NS = "urn:QDA-XML:project:1.0"
Q = f"{{{NS}}}"
UHR = "2000-01-01T00:00:00Z"
FARBEN = ["#0C5A46", "#7A4B94", "#B45309", "#1D4E89", "#9B2C2C", "#4A5568"]


class KeinQdaProjekt(ValueError):
    """Die Datei ist kein REFI-QDA-Projekt."""


def _guid(text):
    # Aus der Kennung abgeleitet: Derselbe Code behält bei jedem Export dieselbe GUID.
    return str(uuid.uuid5(uuid.NAMESPACE_URL, f"caros-thesis:{text}"))


def _text_und_orte(interview):
    """Transkript als Text und die Position, an der jeder Absatz beginnt."""
    text, orte = "", []
    for a in interview["absaetze"]:
        vorspann = f'{a["wer"]}: '
        orte.append(len(text) + len(vorspann))
        text += vorspann + a["text"].replace("\\n", " ") + "\\n"
    return text, orte


def schreibe(titel: str, codes: list[dict], interviews: list[dict]) -> bytes:
    ET.register_namespace("", NS)
    nutzer = _guid("nutzerin")
    projekt = ET.Element(f"{Q}Project", {"name": titel, "origin": "Caros Thesis", "creatingUserGUID": nutzer, "creationDateTime": UHR})
    ET.SubElement(ET.SubElement(projekt, f"{Q}Users"), f"{Q}User", {"guid": nutzer, "name": "Autorin"})
    codebaum = ET.SubElement(ET.SubElement(projekt, f"{Q}CodeBook"), f"{Q}Codes")

    def fuege(ziel, ober):
        for i, c in enumerate(c for c in codes if c["oberId"] == ober):
            e = ET.SubElement(ziel, f"{Q}Code", {"guid": _guid(c["id"]), "name": c["name"], "isCodable": "true", "color": FARBEN[i % len(FARBEN)]})
            teile = [c["definition"], f'Ankerbeispiel: {c["anker"]}' if c["anker"] else "", f'Kodierregel: {c["regel"]}' if c["regel"] else ""]
            if any(teile):
                ET.SubElement(e, f"{Q}Description").text = "\\n".join(t for t in teile if t)
            fuege(e, c["id"])

    fuege(codebaum, None)
    quellen = ET.SubElement(projekt, f"{Q}Sources")
    puffer = io.BytesIO()
    with zipfile.ZipFile(puffer, "w", zipfile.ZIP_DEFLATED) as z:
        for i in interviews:
            text, orte = _text_und_orte(i)
            datei = _guid(f'text:{i["id"]}')
            q = ET.SubElement(quellen, f"{Q}TextSource", {"guid": _guid(i["id"]), "name": i["name"], "plainTextPath": f"internal://{datei}.txt", "creatingUser": nutzer, "creationDateTime": UHR})
            if i.get("merkmale"):
                ET.SubElement(q, f"{Q}Description").text = i["merkmale"]
            for k in i["kodierungen"]:
                von, bis = orte[k["absatz"]] + k["von"], orte[k["absatz"]] + k["bis"]
                s = ET.SubElement(q, f"{Q}PlainTextSelection", {"guid": _guid(k["id"]), "name": text[von:bis][:60], "startPosition": str(von), "endPosition": str(bis), "creatingUser": nutzer, "creationDateTime": UHR})
                ET.SubElement(ET.SubElement(s, f"{Q}Coding", {"guid": _guid(f'k:{k["id"]}'), "creatingUser": nutzer, "creationDateTime": UHR}), f"{Q}CodeRef", {"targetGUID": _guid(k["codeId"])})
            z.writestr(f"Sources/{datei}.txt", text.encode())
        z.writestr("project.qde", ET.tostring(projekt, encoding="utf-8", xml_declaration=True))
    return puffer.getvalue()


def lies(daten: bytes) -> dict:
    """Codes und Texte samt Kodierungen aus einem .qdpx-Projekt."""
    try:
        z = zipfile.ZipFile(io.BytesIO(daten))
        roh = z.read(next(n for n in z.namelist() if n.lower().endswith(".qde")))
        if b"<!DOCTYPE" in roh or b"<!ENTITY" in roh:  # Schutz vor aufgeblähten XML-Dateien
            raise KeinQdaProjekt("Diese Datei enthält unerlaubte Angaben und wurde nicht geöffnet.")
        wurzel = ET.fromstring(roh)
    except (zipfile.BadZipFile, StopIteration, ET.ParseError) as e:
        raise KeinQdaProjekt("Das ist kein REFI-QDA-Projekt. Exportiere in MAXQDA über „Export“ als REFI-QDA-Projekt (.qdpx).") from e

    codes, interviews, ausgelassen = [], [], []

    def sammle(knoten, ober):
        for c in knoten.findall(f"{Q}Code"):
            codes.append({"id": c.get("guid"), "name": c.get("name", "Code"), "oberId": ober, "definition": (c.findtext(f"{Q}Description") or "").strip(), "anker": "", "regel": ""})
            sammle(c, c.get("guid"))

    for baum in wurzel.iter(f"{Q}Codes"):
        sammle(baum, None)
    bekannt = {c["id"] for c in codes}
    dateien = {n.lower().rsplit("/", 1)[-1]: n for n in z.namelist()}

    for q in wurzel.findall(f"{Q}Sources/*"):
        name = q.get("name", "Transkript")
        inhalt = q.findtext(f"{Q}PlainTextContent")
        pfad = (q.get("plainTextPath") or "").rsplit("/", 1)[-1].lower()
        if q.tag != f"{Q}TextSource" or (inhalt is None and pfad not in dateien):
            ausgelassen.append(name)
            continue
        text = inhalt if inhalt is not None else z.read(dateien[pfad]).decode("utf-8-sig")
        text = text.replace("\\r\\n", "\\n") if "\\r\\n" in text and inhalt is not None else text
        absaetze, orte, stelle = [], [], 0
        for zeile in text.split("\\n"):
            nackt = zeile.rstrip("\\r")
            if nackt.strip():
                wer, vorspann = "B", 0
                kopf, trenner, _ = nackt.partition(":")
                if trenner and 0 < len(kopf) <= 12 and " " not in kopf.strip():
                    wer = kopf.strip()
                    vorspann = len(kopf) + 1 + (len(nackt[len(kopf) + 1:]) - len(nackt[len(kopf) + 1:].lstrip()))
                absaetze.append({"wer": wer, "text": nackt[vorspann:]})
                orte.append((stelle + vorspann, stelle + len(nackt)))
            stelle += len(zeile) + 1
        kodierungen = []
        for s in q.findall(f"{Q}PlainTextSelection"):
            von, bis = int(s.get("startPosition", 0)), int(s.get("endPosition", 0))
            for ref in s.findall(f"{Q}Coding/{Q}CodeRef"):
                if ref.get("targetGUID") not in bekannt:
                    continue
                # Eine Kodierung über mehrere Absätze wird je Absatz geteilt.
                for nr, (a, b) in enumerate(orte):
                    if max(a, von) < min(b, bis):
                        kodierungen.append({"codeId": ref.get("targetGUID"), "absatz": nr, "von": max(a, von) - a, "bis": min(b, bis) - a})
        interviews.append({"name": name, "merkmale": (q.findtext(f"{Q}Description") or "").strip(), "absaetze": absaetze, "kodierungen": kodierungen})
    return {"codes": codes, "interviews": interviews, "ausgelassen": ausgelassen}
`,"../../../thesis_core/thesis_core/sprache.py":`"""Werkzeuge für deutsche Texte: Sätze trennen, Wörter zählen, gebeugte Formen zusammenfassen. Ohne Wörterbuch und ohne Internet."""

import re

NACHWEIS = "\\ufffc"  # Platzhalter für Nachweis oder Fußnote
ANDERES = "\\ufffb"  # Platzhalter für Querverweis, Zeilenumbruch und Ähnliches
VERDECKT = "\\ue000"  # ersetzt den Inhalt wörtlicher Zitate

WORT = re.compile(r"[^\\W_]+(?:[-'’:*][^\\W_]+)*")
ZITAT = re.compile(r"„[^“”\\"]*[“”\\"]|“[^”]*”|»[^«]*«|«[^»]*»|\\"[^\\"]*\\"")
ABK = {
    "abb", "abs", "anm", "art", "aufl", "bd", "bzw", "ca", "dr", "ebd", "etc", "evtl", "ggf", "hrsg", "inkl", "insb", "jh", "kap", "max", "min", "nr",
    "prof", "sog", "st", "tab", "u", "usf", "usw", "vgl", "zit", "al", "ff", "f", "geb",
}
# Kommen nach dem Satzzeichen noch Belege, gehören sie zum Satz davor.
SATZENDE = re.compile(rf"([.!?…])[\\"“”»«’)\\]]*(?:\\s*{NACHWEIS})*\\s+(?=[\\"„»“(\\[]?[A-ZÄÖÜ{NACHWEIS}{VERDECKT}])")

# Wörter ohne eigenen Inhalt. Sie zählen nicht als Wiederholung.
STOPP = set("""
aber alle allem allen aller alles als also am an andere anderem anderen anderer anderes anders ans auch auf aufs aus ausser außer außerdem bei beide beiden beim bereits besonders bevor bin
bis bist bleiben bleibt da dabei dadurch dafür dagegen daher dahin damals damit danach daneben dann daran darauf daraus darf darin darüber darum darunter das dass davon davor dazu dein deine dem
demnach den denen denn dennoch der deren derer des deshalb dessen desto deutlich dich die dies diese dieselbe diesem diesen dieser dieses dir doch dort du durch dürfen eben ebenfalls ebenso eher ein eine
einem einen einer eines einige einigen einiger einiges einmal erst erste ersten erster es etwa etwas euch euer für fürs gab ganz ganze ganzen gar geben gegen gegenüber geht gemacht genau gibt gleich
gut haben habe hat hatte hatten hätte hätten her hier hierbei hierzu hin hinter ich ihm ihn ihnen ihr ihre ihrem ihren ihrer ihres im immer in indem infolge innerhalb ins ist je jede jedem jeden jeder
jedes jedoch jene jenem jenen jener jenes jetzt kann kein keine keinem keinen keiner können könnte könnten lassen lässt machen macht man manche manchen mehr mein meine mich mir mit mittels möchte muss
müssen musste mussten nach nachdem neben nicht nichts noch nun nur ob obwohl oder ohne per pro schon sehr sei seien sein seine seinem seinen seiner seines seit selbst sich sie sind so sobald sodass
sogar solche solchem solchen solcher solches soll sollen sollte sollten somit sondern sonst sowie sowohl statt trotz trotzdem über überhaupt um und uns unser unsere unter viel viele vielen vieler vom von
vor war waren warum was weil weitere weiteren weiterer welche welchem welchen welcher welches wenig wenige wenn wer werden wie wieder will wir wird wo wobei wohl wollen worden wurde wurden während wäre
wären zu zudem zufolge zum zur zurück zwar zwei drei vier fünf zwischen zweite zweiten dritte dritten jeweils sowohl weder anhand aufgrund hinsichtlich bezüglich einerseits andererseits
vgl bzw ca etc usw sog ebd abb tab kap
""".split())


def verdecke_zitate(text: str) -> str:
    """Macht wörtliche Zitate unsichtbar, ohne die Länge zu ändern. Ein Satzzeichen am Zitatende bleibt stehen."""

    def ersetze(m: re.Match) -> str:
        z = m.group()
        schluss = z[-2] if len(z) > 2 and z[-2] in ".!?…" else ""
        return z[0] + VERDECKT * (len(z) - 2 - len(schluss)) + schluss + z[-1]

    return ZITAT.sub(ersetze, text)


def saetze(text: str) -> list[tuple[int, int]]:
    """Anfang und Ende jedes Satzes. Abkürzungen und Ordnungszahlen wie „z. B.“ oder „3. Mai“ trennen nicht."""
    grenzen, anfang = [], 0
    for m in SATZENDE.finditer(text):
        davor = re.search(r"([^\\W_]+)$", text[anfang : m.start()])
        if m.group(1) == "." and davor and m.group().strip() == ".":
            w = davor.group(1)
            if w.lower() in ABK or len(w) == 1 or (w.isdigit() and len(w) < 3):
                continue
        grenzen.append((anfang, m.end()))
        anfang = m.end()
    grenzen.append((anfang, len(text)))
    return [(a, b) for a, b in grenzen if WORT.search(text[a:b]) or VERDECKT in text[a:b]]


def woerter(text: str) -> list[str]:
    return WORT.findall(text)


UMLAUTE = str.maketrans("äöü", "aou")


def stamm(wort: str) -> str:
    """Führt gebeugte Formen grob zusammen: „zeigt“ und „zeigten“, „Gespräch“ und „Gespräche“.

    Bewusst einfache Regeln statt eines großen Wörterbuchs. Unregelmäßige Formen wie „ging“ und „gehen“ bleiben getrennt.
    """
    w = wort.lower().replace("ß", "ss").translate(UMLAUTE)
    w = re.sub(r"[*:]?innen$", "", w) if len(w) > 7 else w
    while len(w) > 4:
        kurz = re.sub(r"(?:ern|em|er|en|es|st|te|e|s|n|t)$", "", w, count=1)
        if kurz == w or len(kurz) < 4:
            break
        w = kurz
    return w
`,"../../../thesis_core/thesis_core/textanalyse.py":`"""Regelbasierte Textprüfung für wissenschaftliche Arbeiten auf Deutsch.

Die Regeln finden auffällige Stellen. Sie bewerten nicht, ob ein Gedanke stimmt, und vergeben keine Note.
Wörtliche Zitate gelten nie als Stil der Autorin.
"""

import hashlib
import re
from collections import Counter, defaultdict
from dataclasses import dataclass, field

from .sprache import ANDERES, NACHWEIS, STOPP, VERDECKT, WORT, saetze, stamm, verdecke_zitate, woerter

# Regel: (Bereich, Name). Reihenfolge = Reihenfolge in der App.
REGELN = {
    "person": ("stil", "Ich, wir, man"),
    "wertung": ("stil", "Wertende Wörter"),
    "uebertreibung": ("stil", "Übertreibungen"),
    "abschwaechung": ("stil", "Zu viel Abschwächung"),
    "umgangssprache": ("stil", "Umgangssprache"),
    "fuell": ("stil", "Füllwörter"),
    "passiv": ("stil", "Passiv"),
    "nominal": ("stil", "Nominalstil"),
    "beleg": ("belege", "Behauptung ohne Beleg"),
    "absatz_ohne": ("belege", "Absatz ohne Nachweis"),
    "eine_quelle": ("belege", "Nur eine Quelle"),
    "viele_zitate": ("belege", "Viele wörtliche Zitate"),
    "lang": ("verstaendlich", "Lange Sätze"),
    "schachtel": ("verstaendlich", "Schachtelsätze"),
    "langes_wort": ("verstaendlich", "Sehr lange Wörter"),
    "absatz_lang": ("verstaendlich", "Lange Absätze"),
    "absatz_kurz": ("verstaendlich", "Absatz aus einem Satz"),
    "unerklaert": ("begriffe", "Begriff nicht erklärt"),
    "variante": ("begriffe", "Uneinheitlicher Begriff"),
    "abkuerzung": ("begriffe", "Abkürzung ohne Erklärung"),
    "doppelt": ("wiederholung", "Doppelte Wörter"),
    "nah": ("wiederholung", "Gleiches Wort kurz hintereinander"),
    "formulierung": ("wiederholung", "Wiederkehrende Formulierung"),
    "anfang": ("satzbau", "Gleiche Satzanfänge"),
    "absatzanfang": ("satzbau", "Gleiche Absatzanfänge"),
    "uebergang": ("satzbau", "Immer gleicher Übergang"),
    "laenge": ("satzbau", "Eintönige Satzlänge"),
    "bauart": ("satzbau", "Ähnlicher Satzbau"),
}


def _wahl(*w: str) -> re.Pattern:
    return re.compile(r"(?<!\\w)(?:" + "|".join(w) + r")(?!\\w)", re.I)


PERSON = _wahl("ich", "mich", "mir", "meine[rnms]?", "mein", "wir", "uns", "unser(?:e[rnms]?)?", "man")
WERTUNG = _wahl(
    "leider", "glücklicherweise", "erfreulich(?:erweise)?", "bedauerlich(?:erweise)?", "erschreckend(?:e[rnms]?)?", "schockierend(?:e[rnms]?)?", "unglaublich(?:e[rnms]?)?",
    "wunderbar(?:e[rnms]?)?", "großartig(?:e[rnms]?)?", "furchtbar(?:e[rnms]?)?", "schrecklich(?:e[rnms]?)?", "schlimm(?:e[rnms]?)?", "tragisch(?:e[rnms]?|erweise)?",
    "dramatisch(?:e[rnms]?)?", "beeindruckend(?:e[rnms]?)?", "interessanterweise", "erstaunlich(?:e[rnms]?|erweise)?",
)
UEBERTREIBUNG = _wahl(
    "immer(?! (?:wieder|noch|mehr|häufiger|öfter|stärker|größer|weiter|weniger|wenn|dann))", "niemals", "ausnahmslos", "zweifellos", "zweifelsohne", "unbestreitbar", "extrem(?:e[rnms]?)?",
    "enorm(?:e[rnms]?)?", "absolut(?:e[rnms]?)?", "völlig", "vollkommen", "total", "beweis(?:t|en)", "bewiesen", "jeder weiß", "überall", "einzigartig(?:e[rnms]?)?",
)
ABSCHWAECHUNG = _wahl("vielleicht", "möglicherweise", "eventuell", "könnten?", "dürften?", "scheint", "scheinen", "vermutlich", "wahrscheinlich", "womöglich", "unter Umständen", "gegebenenfalls", "gewissermaßen", "tendenziell", "eher")
UMGANG = _wahl("mega", "echt", "krass", "super", "toll(?:e[rnms]?)?", "kriegen", "kriegt", "gucken", "guckt", "ein bisschen", "jede Menge", "Sachen", "Dinger", "halt eben", "sowieso", "klappt", "klappen", "losgehen", "rausfinden", "drum", "dran")
FUELL = _wahl(
    "eigentlich", "sozusagen", "quasi", "irgendwie", "natürlich", "selbstverständlich", "bekanntlich", "im Grunde genommen", "an und für sich", "durchaus", "letztendlich", "letztlich", "ja schon",
    "einfach nur", "nun mal", "regelrecht", "gerade(?:zu)? mal", "in gewisser Weise", "an dieser Stelle",
)
BEHAUPTUNG = _wahl(
    r"Studien (?:zeigen|belegen)", r"(?:die )?Forschung (?:zeigt|belegt)", r"(?:nachgewiesen|erwiesen|belegt|bekannt) (?:ist|wurde)", r"es ist (?:bekannt|erwiesen)", "laut (?=[A-ZÄÖÜ])", "zufolge", "Prozent", "signifikant",
    r"(?:die )?(?:meisten|viele) (?:Studien|Autor\\S*|Forschenden)",
)

# Partizipien: „gezeigt“, „durchgeführt“, „beschrieben“. Unregelmäßige mit Vorsilbe stehen in der Liste, weil sie sonst wie Grundformen aussehen.
_VORSILBE = "ab|an|auf|aus|bei|dar|durch|ein|fest|heran|heraus|hervor|her|hin|mit|nach|nieder|statt|teil|um|voraus|vor|wahr|weg|weiter|wieder|zurück|zusammen|zu|gegenüber"
_STARK = (
    "beschrieben|verstanden|verwiesen|bewiesen|erhoben|entnommen|übernommen|unternommen|entschieden|unterschieden|vergeben|ergriffen|begriffen|verglichen|bezogen|vollzogen|entworfen|besprochen|"
    "versprochen|getroffen|betroffen|gefunden|empfunden|verbunden|gewonnen|begonnen|vernommen|befunden|beschlossen|geschlossen|ausgeschlossen|abgeschlossen|unterschrieben|verschoben|verloren|geboten|angeboten|verboten|erfunden"
)
PASSIV = re.compile(rf"(?<!\\w)(wird|werden|wurden?|worden)(?!\\w)[^!?;:,]*?(?<!\\w)((?:{_VORSILBE})?ge[a-zäöüß]{{2,}}(?:t|en)|(?:be|ver|er|ent|zer|miss|über|unter|hinter)[a-zäöüß]{{2,}}t|[a-zäöüß]{{2,}}iert|{_STARK})(?![\\w-])(?!\\s+[A-ZÄÖÜ])(?!\\s+(?:kann|können|soll|will|muss))")
KEIN_PARTIZIP = {"gerecht", "gesamt", "gegeben", "gemeinsamen", "gewissen", "geraten", "bereit", "bekannt", "verwandt", "gehen", "geben", "gelten", "gelingen", "geschehen", "genießen", "gewinnen", "gehören", "gestalten", "überhaupt", "unterwegs", "ernst", "erst", "bestimmt"}
FUNKTIONSVERB = _wahl(
    r"zu[rm] (?:Anwendung|Einsatz|Durchführung|Ausdruck|Verfügung|Diskussion) (?:kommt|kommen|kam|kamen|gebracht|bringt|bringen|gestellt|stellt|stellen|steht|stehen|gelangt|gelangen)", r"in (?:Betracht|Erwägung) (?:gezogen|zieht|ziehen)",
    r"(?:die )?(?:Durchführung|Auswertung|Untersuchung|Analyse|Befragung)\\b[^.,;]{0,60}\\b(?:erfolgte?n?|fand(?:en)? statt|findet statt|vorgenommen)", r"unter Beweis (?:gestellt|stellt|stellen)",
)
NOMINAL = re.compile(r"(?<!\\w)[A-ZÄÖÜ][a-zäöüß]{3,}(?:ungs?|ungen|heit|heiten|keit|keiten|ität|itäten|ierung|ierungen|ismus|nahme|nahmen)(?!\\w)")
# Übliche Wörter, die zwar auf „-ung“ enden, aber keinen Vorgang verstecken.
KEIN_NOMINAL = {stamm(w) for w in "Forschung Bildung Ausbildung Erfahrung Erzählung Beziehung Wohnung Zeitung Bedeutung Einrichtung Verbindung Meinung Untersuchung Bevölkerung Regierung Behörde Einleitung Betreuung Handlung Gesundheit Universität Identität Mehrheit Minderheit Sicherheit Krankheit Möglichkeit Fähigkeit Tätigkeit Realität Öffentlichkeit Gesellschaft Erinnerung Unterstützung Beratung Verwaltung Umgebung Fluchterfahrung Lebenserfahrung Wirklichkeit Zugehörigkeit Vergangenheit Anhörung Spannung Vorstellung".split()}
NEBENSATZ = re.compile(r",\\s+(?:(?:in|mit|von|zu|bei|auf|an|für|durch|aus|über|unter|nach)\\s+)?(?:dass|weil|obwohl|wenn|während|nachdem|bevor|sodass|damit|indem|ob|wie|wo|was|wobei|wodurch|die|der|das|den|dem|deren|dessen|denen|welche[rnms]?)(?!\\w)")
ERKLAERT = re.compile(r"(?:versteh\\w*|verstanden|bezeichne\\w*|definier\\w*|Definition|meint|gemeint|bedeutet|umfasst|das heißt|d\\. ?h\\.|(?:Der|Den|Dem|Des) Begriff\\w*|ist (?:ein|eine)\\b|sind (?:alle|Personen|Menschen)\\b|gilt als|gelten als|nennt|genannt)")
# Zu allgemein für Wiederholungen und Begriffsvorschläge
ALLGEMEIN = {stamm(w) for w in "Kapitel Prozent Jahre Beispiel Abschnitt Abbildung Tabelle Interview Interviews Seite Absatz".split()}
KEIN_BEGRIFF = ALLGEMEIN | {stamm(w) for w in "Menschen Personen Deutschland Bedeutung Situation Situationen Studie Studien Ergebnis Ergebnisse Zeitpunkt Bereich Untersuchung Fragestellung Forschungsfrage Unterschied Unterschiede Möglichkeit Masterarbeit Verhältnis Befragte Zusammenhang Ereignisse".split()}
ABKUERZUNG = re.compile(r"(?<![\\w-])[A-ZÄÖÜ][A-ZÄÖÜa-z]{0,3}[A-ZÄÖÜ](?![\\w])")
BEKANNT = {"USA", "EU", "UNO", "PDF", "ISBN", "DOI", "DIN", "AG", "GmbH", "KI", "PC", "TV", "WLAN", "DVD", "NGO", "ZDF", "ARD", "OK", "DDR", "BRD", "NS", "AfD", "CDU", "CSU", "SPD", "FDP", "NATO"}
ROEMISCH = re.compile(r"[IVXLCDM]+$")
UEBERGANG = re.compile(r"(außerdem|zudem|darüber hinaus|des weiteren|ferner|weiterhin|jedoch|allerdings|somit|daher|deshalb|folglich|dabei|hierbei|zusätzlich|auch|dennoch|schließlich|zunächst|insgesamt)(?!\\w)", re.I)

# Grobe Einteilung des ersten Wortes, um ähnlichen Satzbau zu erkennen
_KLASSEN = {
    "Artikel": "der die das den dem des ein eine einer einem einen eines diese dieser dieses diesem diesen",
    "Fürwort": "ich wir er sie es man ihr ihre sein seine",
    "Verhältniswort": "in im auf an am bei beim mit nach von vom vor zu zum zur für durch über unter aus während neben zwischen aufgrund",
    "Bindewort": "wenn weil da obwohl als nachdem bevor indem damit dass ob",
}
KLASSE = {w: k for k, liste in _KLASSEN.items() for w in liste.split()}


@dataclass
class Satz:
    roh: str  # mit Platzhaltern, damit der Editor die Stelle wiederfindet
    eigen: str  # Zitate verdeckt
    woerter: list[str]
    belegt: bool
    text: str = ""

    def __post_init__(self):
        self.text = " ".join(self.roh.replace(NACHWEIS, " ").replace(ANDERES, " ").split())
        self.text = re.sub(r"\\s+([.,;:!?)])", r"\\1", self.text)


@dataclass
class Absatz:
    saetze: list[Satz]
    quellen: list[str]
    fliesstext: bool  # keine Liste und kein Blockzitat
    zitat: bool
    roh: str
    zitierte: int  # Wörter in längeren wörtlichen Zitaten
    leitet_ein: bool  # danach folgt eine Liste oder ein Blockzitat


@dataclass
class Kapitel:
    id: str
    art: str
    absaetze: list[Absatz]
    funde: list = field(default_factory=list)


def _kapitelart(titel: str) -> str:
    t = titel.lower()
    for art, muster in (
        ("methode", r"method|vorgehen|durchführung|erhebung|auswertung|sampling|auswahl der|forschungsethik|forschungsdesign"), ("ergebnis", r"ergebnis|befund|fallvergleich|falldarstellung|empirie"),
        ("diskussion", r"diskussion|grenzen|reflexion"), ("fazit", r"fazit|schluss|ausblick|zusammenfassung"), ("einleitung", r"einleitung|einführung|aufbau|forschungsfrage|zielsetzung|fragestellung"),
        ("theorie", r"theor|forschungsstand|stand der forschung|grundlagen|begriff|lücke"),
    ):
        if re.search(muster, t):
            return art
    return ""


def _lies(kapitel: list[dict]) -> list[Kapitel]:
    aus, oben = [], ""
    for k in kapitel:
        eigene = _kapitelart(k["titel"])
        if k["ebene"] == 1:
            oben = eigene
        # Unterkapitel erben die Art, außer in Theorie und Einleitung sagt der eigene Titel mehr.
        art = oben if k["ebene"] == 2 and oben in ("methode", "ergebnis", "theorie", "fazit") else eigene or oben
        absaetze = []
        for i, a in enumerate(k["absaetze"]):
            roh = a["text"]
            sicht = roh.replace(ANDERES, " ")
            # In einem Blockzitat steht kein eigener Text.
            eigen = verdecke_zitate(sicht)
            liste = [Satz(roh[x:y].strip(), eigen[x:y].strip(), woerter(eigen[x:y]), NACHWEIS in roh[x:y]) for x, y in saetze(eigen)] if a["art"] != "zitat" else []
            zitate = [len(woerter(m)) for m in re.findall(r"„([^“”\\"]*)[“”\\"]|»([^«]*)«", sicht) for m in m if m]
            danach = k["absaetze"][i + 1]["art"] if i + 1 < len(k["absaetze"]) else ""
            absaetze.append(Absatz(liste, a.get("quellen", []), a["art"] == "text", a["art"] == "zitat", roh, sum(n for n in zitate if n > 3) if a["art"] != "zitat" else len(woerter(sicht)), danach in ("liste", "zitat") or sicht.rstrip().endswith(":")))
        aus.append(Kapitel(k["id"], art, [a for a in absaetze if a.saetze or a.zitat]))
    return aus


class _Pruefung:
    def __init__(self, kapitel: list[Kapitel], begriffe: list[dict], namen: list[str]):
        self.kapitel = kapitel
        self.begriffe = [b for b in begriffe if b["name"].strip()]
        self.geschuetzt = {stamm(w) for b in self.begriffe for w in woerter(b["name"])}
        self.namen = {stamm(w) for n in namen for w in woerter(n)}
        self.funde: list[dict] = []

    def merke(self, k: Kapitel, regel: str, satz: Satz | str, stelle: str, hinweis: str, roh: str = "") -> None:
        text, roh = (satz.text, satz.roh) if isinstance(satz, Satz) else (satz, roh)
        # Die Kennung hängt am Wortlaut: Wird die Stelle umgeschrieben, gilt ein früheres „passt so“ nicht mehr.
        kennung = hashlib.sha1(f"{regel}|{text}|{stelle}".encode()).hexdigest()[:12]
        self.funde.append({"id": kennung, "kapitelId": k.id, "regel": regel, "satz": text, "stelle": stelle, "hinweis": hinweis, "roh": roh})

    # ---------------------------------------------------------------- einzelne Sätze

    def satz(self, k: Kapitel, s: Satz) -> None:
        def treffer(muster: re.Pattern) -> list[str]:
            return list(dict.fromkeys(m.group().strip() for m in muster.finditer(s.eigen)))

        for regel, muster, hinweis in (
            ("person", PERSON, "Manche Hochschulen erlauben das „Ich“, andere nicht. Frag deine Betreuung. „Man“ lässt offen, wer gemeint ist."),
            ("wertung", WERTUNG, "Beschreibe, was zu sehen ist, statt es zu bewerten."),
            ("uebertreibung", UEBERTREIBUNG, "Gilt das wirklich ohne Ausnahme? Sonst formuliere es enger."),
            ("umgangssprache", UMGANG, "Wähle ein sachlicheres Wort."),
            ("fuell", FUELL, "Der Satz sagt ohne dieses Wort meist dasselbe."),
        ):
            t = treffer(muster)
            if regel == "person" and k.art == "methode":
                t = [x for x in t if x.lower() == "man"]  # Die eigene Rolle zu benennen, gehört in den Methodenteil.
            if t:
                self.merke(k, regel, s, ", ".join(t), hinweis)
        t = [m.group() for m in ABSCHWAECHUNG.finditer(s.eigen)]
        if len(t) > 1:
            self.merke(k, "abschwaechung", s, ", ".join(t), "Eine Abschwächung im Satz reicht.")
        if k.art != "methode" and (p := next((m for m in PASSIV.finditer(s.eigen) if m.group(2) not in KEIN_PARTIZIP), None)):
            self.merke(k, "passiv", s, f"{p.group(1)} … {p.group(2)}", "Wer handelt? Nenne die Person, wenn sie wichtig ist.")
        f = FUNKTIONSVERB.search(s.eigen)
        n = [w for w in NOMINAL.findall(s.eigen) if stamm(w) not in KEIN_NOMINAL | self.geschuetzt]
        if f:
            self.merke(k, "nominal", s, f.group(), "Ein einfaches Verb ist klarer, zum Beispiel „befragt“ statt „eine Befragung durchgeführt“.")
        elif len(n) > 2:
            self.merke(k, "nominal", s, ", ".join(n), "Viele Hauptwörter machen den Satz schwer. Mach aus einem davon ein Verb.")
        b = BEHAUPTUNG.search(s.eigen)
        if b and not s.belegt and k.art not in ("ergebnis", "fazit"):
            self.merke(k, "beleg", s, b.group().strip(), "Hier erwarten Lesende eine Quelle.")
        w = len(s.woerter)
        if w > 28:
            self.merke(k, "lang", s, f"{w} Wörter", "Lässt sich der Satz teilen?")
        nebensaetze = len(NEBENSATZ.findall(s.eigen))
        if nebensaetze > 2:
            self.merke(k, "schachtel", s, f"{nebensaetze} Nebensätze", "Gib jedem Gedanken einen eigenen Satz.")
        d = re.search(r"(?<!\\w)([^\\W\\d_]{2,})\\s+\\1(?!\\w)", s.eigen, re.I)
        if d and d.group(1).lower() not in ("die", "der", "das", "sie"):
            self.merke(k, "doppelt", s, d.group(), "Vermutlich ein Tippfehler.")

    # ---------------------------------------------------------------- Absätze und Kapitel

    def absatz(self, k: Kapitel, a: Absatz) -> None:
        w = sum(len(s.woerter) for s in a.saetze)
        if a.zitat or not a.fliesstext or a.roh.lstrip().startswith("["):  # Platzhalter wie [Beleg fehlt]
            return
        if w > 200:
            self.merke(k, "absatz_lang", a.saetze[0], f"{w} Wörter", "Beginnt darin ein zweiter Gedanke? Dann teile den Absatz.")
        if len(a.saetze) == 1 and len(k.absaetze) > 1 and not a.leitet_ein:
            self.merke(k, "absatz_kurz", a.saetze[0], f"{w} Wörter", "Verbinde ihn mit dem Absatz davor oder danach oder führe den Gedanken aus.")
        if k.art == "theorie" and w >= 50 and not any(s.belegt for s in a.saetze):
            self.merke(k, "absatz_ohne", a.saetze[0], f"{w} Wörter ohne Nachweis", "In Theorie und Forschungsstand braucht fast jeder Absatz eine Quelle.")
        self._nah(k, a)
        self._reihen(k, a.saetze)

    def _nah(self, k: Kapitel, a: Absatz) -> None:
        gemeldet: set[str] = set()
        for i in range(len(a.saetze)):
            fenster = a.saetze[i : i + 3]
            formen = defaultdict(list)
            for s in fenster:
                for w in s.woerter:
                    if len(w) > 3 and w.lower() not in STOPP and not w.isdigit():
                        formen[stamm(w)].append(w)
            for st, ws in formen.items():
                if len(ws) > 2 and st not in gemeldet | self.geschuetzt | ALLGEMEIN:
                    gemeldet.add(st)
                    erster = next(s for s in fenster if any(stamm(w) == st for w in s.woerter))
                    self.merke(k, "nah", erster, f"{', '.join(dict.fromkeys(ws))} ({len(ws)}-mal)", "Dreimal in höchstens drei Sätzen. Prüfe ein anderes Wort oder ein Fürwort. Fachbegriffe dürfen sich wiederholen.")

    def _reihen(self, k: Kapitel, s: list[Satz]) -> None:
        """Sucht aufeinanderfolgende Sätze mit gleichem Anfang, gleicher Länge oder gleicher Bauart."""
        def lauf(schluessel, mindestens: int):
            i = 0
            while i < len(s):
                j = i + 1
                while j < len(s) and schluessel(s[i]) is not None and schluessel(s[j]) == schluessel(s[i]):
                    j += 1
                if j - i >= mindestens:
                    yield s[i:j]
                i = j

        gemeldet = set()
        for n, mindestens in ((2, 2), (1, 3)):
            for r in lauf(lambda x, n=n: _anfang(x, n), mindestens):
                if id(r[0]) not in gemeldet:
                    gemeldet.add(id(r[0]))
                    self.merke(k, "anfang", r[0], f"{len(r)} Sätze mit „{' '.join(r[0].woerter[:n])} …“", "Stelle bei einem Satz etwas anderes an den Anfang.")
        i = 0
        while i < len(s):
            j = i + 1
            while j < len(s) and max(len(x.woerter) for x in s[i : j + 1]) - min(len(x.woerter) for x in s[i : j + 1]) <= 2:
                j += 1
            if j - i >= 4:
                self.merke(k, "laenge", s[i], f"{j - i} Sätze mit {min(len(x.woerter) for x in s[i:j])} bis {max(len(x.woerter) for x in s[i:j])} Wörtern", "Wechsle zwischen kurzen und längeren Sätzen.")
            i = j if j - i >= 4 else i + 1
        for r in lauf(_bauart, 4):
            self.merke(k, "bauart", r[0], f"{len(r)} Sätze: Anfang mit {_bauart(r[0])[0]}, {('ohne Komma', 'ein Komma', 'mehrere Kommas')[_bauart(r[0])[1]]}", "Diese Prüfung ist grob. Lies die Stelle laut: Klingt sie eintönig?")

    def kapitelweise(self, k: Kapitel) -> None:
        nachweise = [q for a in k.absaetze for q in a.quellen]
        w = sum(len(s.woerter) for a in k.absaetze for s in a.saetze)
        z = sum(a.zitierte for a in k.absaetze)
        erster = next((s for a in k.absaetze for s in a.saetze), None)
        if not erster:
            return
        if len(nachweise) > 2 and len(set(nachweise)) == 1 and k.art != "ergebnis":
            self.merke(k, "eine_quelle", erster, f"{len(nachweise)} Nachweise, eine Quelle", "Gibt es eine zweite Stimme zu diesem Thema?")
        if w + z > 100 and z / (w + z) > 0.25 and k.art != "ergebnis":
            self.merke(k, "viele_zitate", erster, f"{round(100 * z / (w + z))} % des Kapitels sind wörtlich zitiert", "Gib einige Zitate in eigenen Worten wieder.")
        fliess = [a for a in k.absaetze if a.fliesstext and a.saetze]
        i = 0
        while i < len(fliess):
            a = _anfang(fliess[i].saetze[0], 2)
            j = i + 1
            while a and j < len(fliess) and _anfang(fliess[j].saetze[0], 2) == a:
                j += 1
            if j - i > 1:
                self.merke(k, "absatzanfang", fliess[i].saetze[0], f"{j - i} Absätze mit „{' '.join(fliess[i].saetze[0].woerter[:2])} …“", "Beginne einen der Absätze anders.")
            i = j

    # ---------------------------------------------------------------- ganze Arbeit

    def _alle(self):
        return ((k, a, s) for k in self.kapitel for a in k.absaetze for s in a.saetze)

    def lange_woerter(self) -> None:
        gesehen = set()
        for k, _, s in self._alle():
            for w in s.woerter:
                if len(w) > 21 and "-" not in w and (st := stamm(w)) not in gesehen | self.geschuetzt:
                    gesehen.add(st)
                    self.merke(k, "langes_wort", s, f"{w} ({len(w)} Buchstaben)", "Ein Bindestrich oder eine Umschreibung hilft beim Lesen.")

    def uebergaenge(self) -> None:
        stellen = defaultdict(list)
        for k, _, s in self._alle():
            if m := UEBERGANG.match(s.eigen):
                stellen[m.group(1).lower()].append((k, s, m.group(1)))
        for liste in stellen.values():
            if len(liste) > 3:
                k, s, wort = liste[0]
                self.merke(k, "uebergang", s, f"{len(liste)} Sätze beginnen mit „{wort}“", "Zeige mit dem Übergang, wie die Gedanken zusammenhängen, zum Beispiel Gegensatz, Folge oder Beispiel.")

    def formulierungen(self) -> None:
        """Gleiche Wortfolgen ab vier Wörtern, die mindestens dreimal vorkommen. Kürzere, die in längeren stecken, fallen weg."""
        stellen: dict[tuple, list] = defaultdict(list)
        for k, _, s in self._alle():
            w = [x.lower() for x in s.woerter]
            for n in range(4, 9):
                for i in range(len(w) - n + 1):
                    stellen[tuple(w[i : i + n])].append((k, s, i))
        fest = {stamm(w) for b in self.begriffe for w in woerter(b["name"])}
        gut = {f: o for f, o in stellen.items() if len(o) > 2 and sum(w not in STOPP and stamm(w) not in fest for w in f) > 1}
        for f, orte in sorted(gut.items(), key=lambda x: -len(x[0])):
            if any(len(g) > len(f) and len(gut[g]) >= len(orte) and _steckt(f, g) for g in gut):
                continue
            k, s, i = orte[0]
            self.merke(k, "formulierung", s, f"„{' '.join(s.woerter[i : i + len(f)])}“ ({len(orte)}-mal)", "Diese Wortfolge kommt mehrmals vor. Variiere sie, wenn sie kein fester Begriff ist.")

    def abkuerzungen(self) -> None:
        gesehen = set()
        text = " ".join(s.eigen for _, _, s in self._alle())
        for k, _, s in self._alle():
            for m in ABKUERZUNG.finditer(s.eigen):
                a = m.group()
                if a in gesehen | BEKANNT or ROEMISCH.match(a):
                    continue
                gesehen.add(a)
                # Erklärt ist „Bundesamt für … (BAMF)“ oder „BAMF (Bundesamt …)“, und zwar beim ersten Vorkommen.
                if not re.search(rf"\\({a}[),;]|{a} \\([A-ZÄÖÜ]", s.eigen) and not any(a in woerter(b["name"]) for b in self.begriffe):
                    spaeter = re.search(rf"\\({a}\\)", text)
                    self.merke(k, "abkuerzung", s, a, "Die Erklärung kommt erst später." if spaeter else "Schreibe sie beim ersten Mal aus, mit der Abkürzung in Klammern dahinter.")

    def fachbegriffe(self) -> list[dict]:
        aus = []
        for b in self.begriffe:
            muster = _begriff(b["name"])
            orte = [(k, a, i) for k in self.kapitel for a in k.absaetze for i, x in enumerate(a.saetze) if muster.search(x.eigen)]
            eintrag = {"name": b["name"], "anzahl": sum(len(muster.findall(x.eigen)) for _, _, x in self._alle()), "kapitelId": "", "roh": "", "erklaertIn": "", "erklaertRoh": "", "kapitel": len({k.id for k, _, _ in orte})}
            if orte:
                k, a, i = orte[0]
                # Eine Erklärung steht im selben oder im nächsten Satz.
                erklaert = next(((x, y, j) for x, y, j in orte if any(ERKLAERT.search(z.eigen) and not re.search(r"Kapitel \\d", z.eigen) for z in y.saetze[j : j + 2])), None)
                eintrag |= {"kapitelId": k.id, "roh": a.saetze[i].roh}
                if erklaert:
                    eintrag |= {"erklaertIn": erklaert[0].id, "erklaertRoh": erklaert[1].saetze[erklaert[2]].roh}
                    # In der Einleitung darf ein Begriff vor seiner Erklärung stehen.
                    if erklaert[0].id != k.id and k.art != "einleitung":
                        self.merke(k, "unerklaert", a.saetze[i], b["name"], "Erstes Vorkommen. Die Erklärung steht erst in einem späteren Kapitel.")
                else:
                    self.merke(k, "unerklaert", a.saetze[i], b["name"], "Erstes Vorkommen. Im ganzen Text ist keine Erklärung zu erkennen, zum Beispiel mit „versteht man“ oder „meint“.")
            aus.append(eintrag)
            varianten = [_begriff(v) for v in b.get("varianten", []) if v.strip()]
            for k, _, s in self._alle():
                # „Flüchtling“ und „Flüchtlinge“ als Varianten sollen eine Stelle nicht doppelt melden.
                stellen = {m.start(): m.group() for v in varianten for m in v.finditer(s.eigen)}
                if stellen:
                    self.merke(k, "variante", s, ", ".join(dict.fromkeys(stellen.values())), f"Du hast „{b['name']}“ als Begriff festgelegt.")
        return aus

    def vorschlaege(self) -> list[dict]:
        """Häufige Hauptwörter, die Fachbegriffe sein könnten."""
        zahl, formen = Counter(), defaultdict(Counter)
        for _, _, s in self._alle():
            for w in s.woerter[1:]:
                if len(w) > 6 and w[0].isupper() and not w.isupper() and w.lower() not in STOPP:
                    zahl[stamm(w)] += 1
                    formen[stamm(w)][w] += 1
        bekannt = KEIN_BEGRIFF | self.namen | self.geschuetzt | {stamm(w) for b in self.begriffe for v in b.get("varianten", []) for w in woerter(v)}
        # Angezeigt wird die häufigste Form, bei Gleichstand die kürzere.
        return [{"name": min(formen[st].items(), key=lambda x: (-x[1], len(x[0])))[0], "anzahl": n} for st, n in zahl.most_common(40) if n > 3 and st not in bekannt][:12]

    def lieblingswoerter(self) -> list[dict]:
        """Häufige Verben, Eigenschafts- und Umstandswörter. Hauptwörter fehlen, weil sie meist zum Thema gehören."""
        zahl, formen = Counter(), defaultdict(Counter)
        for _, _, s in self._alle():
            for w in s.woerter:
                if len(w) > 3 and w.islower() and w not in STOPP:
                    zahl[stamm(w)] += 1
                    formen[stamm(w)][w] += 1
        return [{"formen": [f for f, _ in formen[st].most_common(3)], "anzahl": n} for st, n in zahl.most_common(12) if n > 4]

    def uebersicht(self) -> list[dict]:
        aus = []
        for k in self.kapitel:
            s = [x for a in k.absaetze for x in a.saetze if len(x.woerter) > 1]
            w = [y for x in s for y in x.woerter]
            if not w:
                continue
            z = sum(a.zitierte for a in k.absaetze)
            schnitt = len(w) / len(s)
            passiv = sum(any(m.group(2) not in KEIN_PARTIZIP for m in PASSIV.finditer(x.eigen)) for x in s)
            # LIX: mittlere Satzlänge plus Anteil der Wörter mit mehr als sechs Buchstaben
            aus.append({
                "kapitelId": k.id, "woerter": len(w), "satzlaenge": round(schnitt, 1), "lix": round(schnitt + 100 * sum(len(y) > 6 for y in w) / len(w)) if len(s) > 4 else None,
                "passiv": round(100 * passiv / len(s)), "zitate": round(100 * z / (len(w) + z)), "nachweise": sum(len(a.quellen) for a in k.absaetze),
            })
        return aus


def _anfang(s: Satz, n: int) -> tuple | None:
    # Beginnt der Satz mit einem Zitat, zählt er nicht mit.
    return tuple(w.lower() for w in s.woerter[:n]) if len(s.woerter) > n and s.eigen[:1] not in "„»\\"“" + NACHWEIS else None


def _bauart(s: Satz) -> tuple | None:
    if not s.woerter or s.eigen[:1] in "„»\\"“" + NACHWEIS:
        return None
    klasse = KLASSE.get(s.woerter[0].lower())
    return (klasse, min(2, s.eigen.count(","))) if klasse else None


def _steckt(kurz: tuple, lang: tuple) -> bool:
    return any(lang[i : i + len(kurz)] == kurz for i in range(len(lang) - len(kurz) + 1))


def _begriff(name: str) -> re.Pattern:
    """Findet den Begriff auch gebeugt: „biographische Arbeit“ passt auf „biographischer Arbeit“."""
    teile = [re.escape(re.sub(r"(?<=\\w{4})(?:en|er|es|em|e|n|s)$", "", w)) + r"(?:innen|en|er|es|em|e|n|s)?" for w in name.split()]
    return re.compile(r"(?<![\\w-])" + r"\\s+".join(teile) + r"(?![\\w])", 0 if name[:1].isupper() else re.I)


def pruefe(daten: dict) -> dict:
    """Eingang: {kapitel: [{id, titel, ebene, absaetze: [{text, art: text|liste|zitat, quellen}]}], begriffe: [{name, varianten}], namen: [Nachnamen aus dem Verzeichnis]}"""
    p = _Pruefung(_lies(daten["kapitel"]), daten.get("begriffe", []), daten.get("namen", []))
    begriffe = p.fachbegriffe()
    for k in p.kapitel:
        p.kapitelweise(k)
        for a in k.absaetze:
            p.absatz(k, a)
            for s in a.saetze:
                p.satz(k, s)
    p.lange_woerter()
    p.uebergaenge()
    p.formulierungen()
    p.abkuerzungen()
    return {
        "funde": p.funde, "regeln": [{"id": r, "bereich": b, "name": n} for r, (b, n) in REGELN.items()], "kapitel": p.uebersicht(),
        "begriffe": begriffe, "vorschlaege": p.vorschlaege(), "lieblingswoerter": p.lieblingswoerter(),
    }
`,"../../../thesis_core/thesis_core/wordexport.py":`"""Erzeugt aus der Arbeit eine Word-Datei mit echten Formatvorlagen.

Überschriften, Nummern und Verzeichnis sind Word-Funktionen und kein fertiger Text.
So lässt sich die Datei in Word normal weiterbearbeiten.
"""

import base64
import io
from html.parser import HTMLParser

from docx import Document
from docx.enum.style import WD_STYLE_TYPE
from docx.enum.text import WD_ALIGN_PARAGRAPH, WD_BREAK
from docx.opc.packuri import PackURI
from docx.opc.part import Part
from docx.oxml import OxmlElement, parse_xml
from docx.oxml.ns import nsdecls, qn
from docx.shared import Cm, Pt, RGBColor

# Allgemeine Masterarbeit. Eigene Hochschulvorgaben überschreiben einzelne Werte.
VORLAGE = {
    "schrift": "Times New Roman",
    "groesse": 12,
    "zeilenabstand": 1.5,
    "rand_oben": 2.5,
    "rand_unten": 2.5,
    "rand_links": 3.0,
    "rand_rechts": 2.5,
    "blocksatz": True,
    "kapitel_neue_seite": True,
    "deckblatt": {},  # hochschule, fach, art, name, matrikel, betreuung, datum
}

W = "http://schemas.openxmlformats.org/wordprocessingml/2006/main"


def _element(name, **attribute):
    e = OxmlElement(name)
    for schluessel, wert in attribute.items():
        e.set(qn(f"w:{schluessel}"), str(wert))
    return e


def _sauber(text):
    """Entfernt Steuerzeichen, die in XML verboten sind und den Export abbrechen würden."""
    return "".join(z for z in text if z in "\\t\\n" or ord(z) >= 32 and not 0xFFFE <= ord(z) <= 0xFFFF)


class _Export:
    def __init__(self, arbeit, vorlage):
        self.arbeit = arbeit
        self.v = {**VORLAGE, **vorlage}
        self.dok = Document()
        self.laeufe_je_kommentar = {}
        self.fussnoten = []
        self._formate()
        self._nummerierung()

    # ---------------------------------------------------------------- Vorlagen

    def _schrift(self, stil, groesse=None, fett=None, kursiv=None):
        f = stil.font
        f.name = self.v["schrift"]
        # Word merkt sich die Schrift je Schriftsystem getrennt; ohne das bleibt bei Überschriften Calibri stehen.
        rpr = stil.element.get_or_add_rPr()
        fonts = rpr.find(qn("w:rFonts"))
        for art in ("asciiTheme", "hAnsiTheme", "eastAsiaTheme", "cstheme"):
            fonts.attrib.pop(qn(f"w:{art}"), None)
        for art in ("ascii", "hAnsi", "cs", "eastAsia"):
            fonts.set(qn(f"w:{art}"), self.v["schrift"])
        f.color.rgb = RGBColor(0, 0, 0)
        if groesse:
            f.size = Pt(groesse)
        if fett is not None:
            f.bold = fett
        if kursiv is not None:
            f.italic = kursiv

    def _stil(self, name, basis="Normal"):
        stile = self.dok.styles
        try:
            return stile[name]
        except KeyError:
            neu = stile.add_style(name, WD_STYLE_TYPE.PARAGRAPH)
            neu.base_style = stile[basis]
            return neu

    def _formate(self):
        d, v = self.dok, self.v
        seite = d.sections[0]
        seite.page_width, seite.page_height = Cm(21), Cm(29.7)
        seite.top_margin, seite.bottom_margin = Cm(v["rand_oben"]), Cm(v["rand_unten"])
        seite.left_margin, seite.right_margin = Cm(v["rand_links"]), Cm(v["rand_rechts"])

        g = v["groesse"]
        normal = d.styles["Normal"]
        self._schrift(normal, g)
        normal.paragraph_format.line_spacing = v["zeilenabstand"]
        normal.paragraph_format.space_after = Pt(6)
        # Deutsch als Sprache, sonst unterstreicht Word den ganzen Text als Fehler.
        vorgabe = d.styles.element.find(f"{qn('w:docDefaults')}/{qn('w:rPrDefault')}/{qn('w:rPr')}")
        for alt in vorgabe.findall(qn("w:lang")):
            vorgabe.remove(alt)
        vorgabe.append(_element("w:lang", val="de-DE", eastAsia="de-DE", bidi="ar-SA"))

        for ebene, groesse in ((1, g + 4), (2, g + 2), (3, g), (4, g)):
            stil = d.styles[f"Heading {ebene}"]
            self._schrift(stil, groesse, fett=True, kursiv=ebene == 4)
            pf = stil.paragraph_format
            pf.space_before, pf.space_after = Pt(18 if ebene < 3 else 12), Pt(6)
            pf.keep_with_next, pf.line_spacing = True, 1.15
        d.styles["Heading 1"].paragraph_format.page_break_before = bool(v["kapitel_neue_seite"])

        # Ohne Nummer, aber als Überschrift 1 im Inhaltsverzeichnis
        verzeichnis = self._stil("Überschrift ohne Nummer", "Heading 1")
        verzeichnis.element.get_or_add_pPr().append(parse_xml(f'<w:numPr {nsdecls("w")}><w:numId w:val="0"/></w:numPr>'))
        verzeichnis.paragraph_format.left_indent = verzeichnis.paragraph_format.first_line_indent = Cm(0)

        titel = self._stil("Titel der Arbeit")
        self._schrift(titel, g + 10, fett=True)
        titel.paragraph_format.alignment = WD_ALIGN_PARAGRAPH.CENTER
        titel.paragraph_format.space_before, titel.paragraph_format.line_spacing = Pt(200), 1.2

        inhalt = self._stil("Inhalt Titel")
        self._schrift(inhalt, g + 4, fett=True)
        inhalt.paragraph_format.page_break_before = True

        zitat = self._stil("Blockzitat")
        self._schrift(zitat, g - 1)
        zitat.paragraph_format.left_indent, zitat.paragraph_format.right_indent = Cm(1), Cm(1)
        zitat.paragraph_format.line_spacing = 1.0

        beschriftung = self._stil("Caption")
        self._schrift(beschriftung, g - 1, fett=False)
        beschriftung.paragraph_format.line_spacing, beschriftung.paragraph_format.keep_with_next = 1.0, False

        fussnote = self._stil("footnote text")
        self._schrift(fussnote, g - 2)
        fussnote.paragraph_format.line_spacing, fussnote.paragraph_format.space_after = 1.0, Pt(2)

        literatur = self._stil("Literatur")
        literatur.paragraph_format.left_indent, literatur.paragraph_format.first_line_indent = Cm(1.25), Cm(-1.25)
        literatur.paragraph_format.line_spacing = 1.15

        for n in (1, 2, 3):
            stil = self._stil(f"toc {n}")
            stil.paragraph_format.left_indent = Cm(0.75 * (n - 1))
            stil.paragraph_format.space_after, stil.paragraph_format.line_spacing = Pt(3), 1.15

    def _nummerierung(self):
        """Verbindet Überschrift 1 und 2 mit einer mehrstufigen Nummerierung und bereitet Listen vor."""
        self.nummern = self.dok.part.numbering_part.element
        vorhanden = [int(a.get(qn("w:abstractNumId"))) for a in self.nummern.findall(qn("w:abstractNum"))]
        basis = max(vorhanden, default=0) + 1
        self.abstrakt = {"kapitel": basis, "punkte": basis + 1, "zahlen": basis + 2}

        def ebene(i, art, text, links, haengend, stil=""):
            verweis = f'<w:pStyle w:val="{stil}"/>' if stil else ""
            return (f'<w:lvl w:ilvl="{i}"><w:start w:val="1"/><w:numFmt w:val="{art}"/>{verweis}<w:lvlText w:val="{text}"/><w:lvlJc w:val="left"/>'
                    f'<w:pPr><w:ind w:left="{links}" w:hanging="{haengend}"/></w:pPr></w:lvl>')

        kapitel = ebene(0, "decimal", "%1", 567, 567, "Heading1") + ebene(1, "decimal", "%1.%2", 709, 709, "Heading2")
        punkte = "".join(ebene(i, "bullet", "•" if i % 2 == 0 else "–", 567 * (i + 1), 340) for i in range(9))
        zahlen = "".join(ebene(i, ("decimal", "lowerLetter", "lowerRoman")[i % 3], f"%{i + 1}.", 567 * (i + 1), 400) for i in range(9))
        erste_num = self.nummern.find(qn("w:num"))
        for name, inhalt in (("kapitel", kapitel), ("punkte", punkte), ("zahlen", zahlen)):
            neu = parse_xml(f'<w:abstractNum {nsdecls("w")} w:abstractNumId="{self.abstrakt[name]}"><w:multiLevelType w:val="multilevel"/>{inhalt}</w:abstractNum>')
            # Word verlangt alle abstractNum vor dem ersten num.
            if erste_num is not None:
                erste_num.addprevious(neu)
            else:
                self.nummern.append(neu)
        kapitel_num = self._neue_num("kapitel")
        for i, stil in enumerate(("Heading 1", "Heading 2")):
            ppr = self.dok.styles[stil].element.get_or_add_pPr()
            ppr._insert_numPr(parse_xml(f'<w:numPr {nsdecls("w")}><w:ilvl w:val="{i}"/><w:numId w:val="{kapitel_num}"/></w:numPr>'))

    def _neue_num(self, name):
        """Jede Liste bekommt eine eigene Nummer, damit sie wieder bei 1 beginnt."""
        num = self.nummern.add_num(self.abstrakt[name])
        if name == "zahlen":
            for i in range(9):
                num.add_lvlOverride(ilvl=i).add_startOverride(1)
        return num.numId

    # ---------------------------------------------------------------- Inhalt

    def _feld(self, absatz, befehl, vorschau=""):
        def lauf(kind):
            r = absatz.add_run()
            r._r.append(kind)
            return r

        lauf(_element("w:fldChar", fldCharType="begin"))
        anweisung = _element("w:instrText")
        anweisung.set(qn("xml:space"), "preserve")
        anweisung.text = befehl
        lauf(anweisung)
        lauf(_element("w:fldChar", fldCharType="separate"))
        absatz.add_run(vorschau)
        return lambda ziel=absatz: ziel.add_run()._r.append(_element("w:fldChar", fldCharType="end"))

    def _titelseite(self):
        d = {k: _sauber(str(w)) for k, w in (self.v.get("deckblatt") or {}).items() if w}

        def zeile(text, abstand=0):
            a = self.dok.add_paragraph(text)
            a.alignment = WD_ALIGN_PARAGRAPH.CENTER
            a.paragraph_format.space_before, a.paragraph_format.space_after = Pt(abstand), Pt(2)

        for k in ("hochschule", "fach"):
            if k in d:
                zeile(d[k])
        titel = self.dok.add_paragraph(_sauber(self.arbeit["titel"]), style="Titel der Arbeit")
        if d:
            titel.paragraph_format.space_before = Pt(120)
        if "art" in d:
            zeile(d["art"], 24)
        for i, (k, vorsatz) in enumerate((("name", "Vorgelegt von: "), ("matrikel", "Matrikelnummer: "), ("betreuung", "Betreuung: "), ("datum", "Abgabe: "))):
            if k in d:
                zeile(vorsatz + d[k], 90 if i == 0 else 0)

    def _inhaltsverzeichnis(self):
        self.dok.add_paragraph("Inhaltsverzeichnis", style="Inhalt Titel")
        # Die Einträge stehen schon drin, falls das Verzeichnis nicht aktualisiert wird. Seitenzahlen kennt nur Word.
        zeilen = [(k["ebene"], f'{k["nummer"]}\\t{k["titel"]}') for k in self.arbeit["kapitel"]]
        if self.arbeit.get("literatur"):
            zeilen.append((1, "Literaturverzeichnis"))
        zeilen += [(1, a["titel"]) for a in self.arbeit.get("anhang", [])]
        erster = self.dok.add_paragraph(style=f"toc {zeilen[0][0] if zeilen else 1}")
        # \\\\u nimmt auch das Literaturverzeichnis auf, weil dessen Vorlage die Gliederungsebene von Überschrift 1 erbt.
        schliesse = self._feld(erster, 'TOC \\\\o "1-2" \\\\h \\\\z \\\\u', _sauber(zeilen[0][1]) if zeilen else "")
        letzter = erster
        for ebene, text in zeilen[1:]:
            letzter = self.dok.add_paragraph(_sauber(text), style=f"toc {ebene}")
        schliesse(letzter)
        # Fragt beim Öffnen, ob Felder aktualisiert werden sollen, und trägt dann die Seitenzahlen ein.
        self.dok.settings.element.append(_element("w:updateFields", val="true"))

    def _seitenzahlen(self):
        seite = self.dok.sections[0]
        seite.different_first_page_header_footer = True  # Titelblatt ohne Seitenzahl
        absatz = seite.footer.paragraphs[0]
        absatz.alignment = WD_ALIGN_PARAGRAPH.CENTER
        self._feld(absatz, "PAGE", "1")()

    def _text(self, absatz, knoten):
        """Schreibt Textstücke eines Absatzes mit ihren Auszeichnungen."""
        for k in knoten.get("content", []):
            art = k.get("type")
            if art == "hardBreak":
                absatz.add_run().add_break(WD_BREAK.LINE)
                continue
            if art == "nachweis":
                beleg = self.arbeit["belege"].get(k["attrs"]["id"], "[Quelle fehlt]")
                if self.arbeit.get("belege_als_fussnote"):
                    texte = absatz._p.findall(f".//{{{W}}}t")
                    if texte and texte[-1].text and absatz.runs and absatz.runs[-1].text:
                        texte[-1].text = texte[-1].text.rstrip(" ")  # die Nummer steht direkt am Wort
                    self._fussnote(absatz, beleg)
                else:
                    absatz.add_run(_sauber(beleg))
                continue
            if art == "fussnote":
                self._fussnote(absatz, k["attrs"].get("text", ""))
                continue
            if art == "querverweis":
                absatz.add_run(_sauber(self.arbeit.get("verweise", {}).get(k["attrs"]["ziel"], "[Verweis fehlt]")))
                continue
            if art != "text":
                continue
            lauf = absatz.add_run(_sauber(k["text"]))
            for m in k.get("marks", []):
                match m["type"]:
                    case "bold":
                        lauf.bold = True
                    case "italic":
                        lauf.italic = True
                    case "underline":
                        lauf.underline = True
                    case "strike":
                        lauf.font.strike = True
                    case "kommentar":
                        self.laeufe_je_kommentar.setdefault(m["attrs"]["id"], []).append(lauf)

    def _block(self, knoten, liste=None, tiefe=0, stil=None):
        kinder = knoten.get("content", [])
        match knoten.get("type"):
            case "paragraph":
                absatz = self.dok.add_paragraph(style=stil)
                if self.v["blocksatz"] and liste is None:
                    absatz.alignment = WD_ALIGN_PARAGRAPH.JUSTIFY
                if liste is not None:
                    ppr = absatz._p.get_or_add_pPr()
                    ppr.get_or_add_numPr().get_or_add_ilvl().val = min(tiefe, 8)
                    ppr.numPr.get_or_add_numId().val = liste
                    absatz.paragraph_format.space_after = Pt(3)
                self._text(absatz, knoten)
            case "heading":
                self._text(self.dok.add_paragraph(style=f'Heading {4 if knoten["attrs"]["level"] >= 4 else 3}'), knoten)
            case "bulletList" | "orderedList" as art:
                num = self._neue_num("punkte" if art == "bulletList" else "zahlen")
                stufe = tiefe if liste is None else tiefe + 1
                for punkt in kinder:
                    for i, kind in enumerate(punkt.get("content", [])):
                        if kind.get("type") == "paragraph" and i > 0:
                            # Zweiter Absatz im selben Punkt: eingerückt, aber ohne neues Zeichen
                            self._block(kind, stil=stil)
                            self.dok.paragraphs[-1].paragraph_format.left_indent = Cm(stufe + 1)
                        else:
                            self._block(kind, num, stufe, stil)
            case "blockquote":
                for kind in kinder:
                    self._block(kind, liste, tiefe, "Blockzitat")
            case "seitenumbruch":
                self.dok.add_paragraph().add_run().add_break(WD_BREAK.PAGE)
            case "abbildung":
                self._abbildung(knoten["attrs"])
            case "tabellentitel":
                a = self.dok.add_paragraph(f"{self._verweis(knoten)}: ", style="Caption")
                a.paragraph_format.keep_with_next = True
                self._text(a, knoten)
            case "table":
                self._tabelle(knoten)
            case "horizontalRule":
                self.dok.add_paragraph("* * *").alignment = WD_ALIGN_PARAGRAPH.CENTER
            case _:
                for kind in kinder:
                    self._block(kind, liste, tiefe, stil)

    def _verweis(self, knoten):
        return self.arbeit.get("verweise", {}).get(knoten["attrs"].get("id"), "Tabelle" if knoten["type"] == "tabellentitel" else "Abbildung")

    def _abbildung(self, attrs):
        absatz = self.dok.add_paragraph()
        absatz.alignment = WD_ALIGN_PARAGRAPH.CENTER
        absatz.paragraph_format.keep_with_next = True
        daten = self.arbeit.get("bilder", {}).get(attrs.get("dateiId"))
        try:
            breite = 21 - self.v["rand_links"] - self.v["rand_rechts"]
            absatz.add_run().add_picture(io.BytesIO(base64.b64decode(daten)), width=Cm(breite * min(100, int(attrs.get("breite") or 100)) / 100))
        except Exception:  # fehlende oder unlesbare Bilddatei darf den Export nicht verhindern
            absatz.add_run("[Abbildung fehlt]")
        name = self.arbeit.get("verweise", {}).get(attrs.get("id"), "Abbildung")
        self.dok.add_paragraph(_sauber(f'{name}: {attrs.get("beschriftung") or ""}'), style="Caption").alignment = WD_ALIGN_PARAGRAPH.CENTER

    def _tabelle(self, knoten):
        zeilen = [z.get("content", []) for z in knoten.get("content", [])]
        spalten = max((sum(int((c.get("attrs") or {}).get("colspan") or 1) for c in z) for z in zeilen), default=0)
        if not spalten:
            return
        tabelle = self.dok.add_table(len(zeilen), spalten)
        tabelle.style = "Table Grid"
        belegt = set()
        for i, zeile in enumerate(zeilen):
            j = 0
            for c in zeile:
                while (i, j) in belegt:
                    j += 1
                a = c.get("attrs") or {}
                hoch, breit = int(a.get("rowspan") or 1), int(a.get("colspan") or 1)
                ende = (min(i + hoch, len(zeilen)) - 1, min(j + breit, spalten) - 1)
                belegt |= {(y, x) for y in range(i, ende[0] + 1) for x in range(j, ende[1] + 1)}
                zelle = tabelle.cell(i, j)
                if ende != (i, j):
                    zelle = zelle.merge(tabelle.cell(*ende))
                for n, p in enumerate(c.get("content", [])):
                    absatz = zelle.paragraphs[0] if n == 0 else zelle.add_paragraph()
                    absatz.paragraph_format.line_spacing, absatz.paragraph_format.space_after = 1.0, Pt(2)
                    self._text(absatz, p)
                    if c.get("type") == "tableHeader":
                        for lauf in absatz.runs:
                            lauf.bold = True
        self.dok.add_paragraph().paragraph_format.space_after = Pt(0)

    def _fussnote(self, absatz, text):
        """Echte Word-Fußnote. python-docx kann das nicht, deshalb entsteht der Teil footnotes.xml hier selbst."""
        self.fussnoten.append(_sauber(text))
        lauf = absatz.add_run()
        lauf.font.superscript = True
        lauf._r.append(_element("w:footnoteReference", id=len(self.fussnoten) + 1))

    def _schreibe_fussnoten(self):
        if not self.fussnoten:
            return
        stil = self.dok.styles["footnote text"].style_id
        wurzel = parse_xml(f'<w:footnotes xmlns:w="{W}"><w:footnote w:type="separator" w:id="0"><w:p><w:r><w:separator/></w:r></w:p></w:footnote>'
                           '<w:footnote w:type="continuationSeparator" w:id="1"><w:p><w:r><w:continuationSeparator/></w:r></w:p></w:footnote></w:footnotes>')
        for i, text in enumerate(self.fussnoten):
            f = parse_xml(f'<w:footnote xmlns:w="{W}" w:id="{i + 2}"><w:p><w:pPr><w:pStyle w:val="{stil}"/></w:pPr>'
                          '<w:r><w:rPr><w:vertAlign w:val="superscript"/></w:rPr><w:footnoteRef/></w:r><w:r><w:t xml:space="preserve"> </w:t></w:r></w:p></w:footnote>')
            t = f.findall(f".//{{{W}}}t")[-1]
            t.text = f" {text}"
            wurzel.append(f)
        from lxml import etree

        teil = Part(PackURI("/word/footnotes.xml"), "application/vnd.openxmlformats-officedocument.wordprocessingml.footnotes+xml",
                    etree.tostring(wurzel, xml_declaration=True, encoding="UTF-8", standalone=True), self.dok.part.package)
        self.dok.part.relate_to(teil, "http://schemas.openxmlformats.org/officeDocument/2006/relationships/footnotes")

    def _anhang(self):
        """Abbildungs- und Tabellenverzeichnis, Transkripte, KI-Verzeichnis, Erklärung: fertige Abschnitte aus der App."""
        for teil in self.arbeit.get("anhang", []):
            self.dok.add_paragraph(_sauber(teil["titel"]), style="Überschrift ohne Nummer")
            for zeile in teil.get("absaetze", []):
                self.dok.add_paragraph(_sauber(zeile))
            if teil.get("tabelle"):
                self._tabelle({"content": [{"content": [{"type": "tableHeader" if i == 0 else "tableCell", "content": [{"content": [{"type": "text", "text": str(z) or " "}]}]} for z in reihe]}
                                           for i, reihe in enumerate(teil["tabelle"])]})

    def _literaturverzeichnis(self):
        if not self.arbeit.get("literatur"):
            return
        self.dok.add_paragraph("Literaturverzeichnis", style="Überschrift ohne Nummer")
        for html in self.arbeit["literatur"]:
            absatz = self.dok.add_paragraph(style="Literatur")
            for text, fett, kursiv, lage in _lies_html(html):
                lauf = absatz.add_run(_sauber(text))
                lauf.bold, lauf.italic = fett or None, kursiv or None
                if lage == "sup":
                    lauf.font.superscript = True
                elif lage == "sub":
                    lauf.font.subscript = True

    def _kommentare(self):
        for k in self.arbeit.get("kommentare", []):
            laeufe = self.laeufe_je_kommentar.get(k["id"])
            if laeufe:
                self.dok.add_comment(laeufe, text=_sauber(k["text"]), author=k["von"], initials=k["von"][:2])

    def datei(self):
        self.dok.core_properties.title = _sauber(self.arbeit["titel"])
        self.dok.core_properties.author = _sauber(self.arbeit.get("autorin", ""))
        self.dok.core_properties.comments = ""
        self._titelseite()
        self._inhaltsverzeichnis()
        self._seitenzahlen()
        for k in self.arbeit["kapitel"]:
            self.dok.add_paragraph(_sauber(k["titel"]), style=f'Heading {k["ebene"]}')
            self._block(k["inhalt"])
        self._literaturverzeichnis()
        self._anhang()
        self._kommentare()
        self._schreibe_fussnoten()
        puffer = io.BytesIO()
        self.dok.save(puffer)
        return puffer.getvalue()


class _HtmlLeser(HTMLParser):
    """Zerlegt einen Literatureintrag des Zitier-Prozessors in Textstücke mit Auszeichnung."""

    def __init__(self):
        super().__init__()
        self.offen, self.stuecke = [], []

    def handle_starttag(self, tag, attrs):
        self.offen.append((tag, dict(attrs)))

    def handle_endtag(self, tag):
        while self.offen:
            zu, attrs = self.offen.pop()
            if "csl-left-margin" in attrs.get("class", ""):
                self.stuecke.append(("\\t", False, False, ""))
            if zu == tag:
                break

    def handle_data(self, text):
        tags = [t for t, _ in self.offen]
        stil = " ".join(a.get("style", "") for _, a in self.offen)
        lage = "sup" if "sup" in tags else "sub" if "sub" in tags else ""
        self.stuecke.append((text, "b" in tags or "font-weight:bold" in stil.replace(" ", ""), "i" in tags or "font-style:italic" in stil.replace(" ", ""), lage))


def _lies_html(html):
    leser = _HtmlLeser()
    leser.feed(html.strip())
    leser.close()
    stuecke = [s for s in leser.stuecke if s[0] == "\\t" or s[0].strip("\\n")]
    while stuecke and not stuecke[0][0].strip():
        stuecke.pop(0)
    return [(t if t == "\\t" else t.replace("\\n", " "), *rest) for t, *rest in stuecke]


def exportiere(arbeit: dict, vorlage: dict | None = None) -> bytes:
    """Arbeit als .docx. Erwartet titel, kapitel, belege, literatur und wahlweise kommentare."""
    return _Export(arbeit, {**(arbeit.get("vorlage") or {}), **(vorlage or {})}).datei()
`,"../../../thesis_core/thesis_core/wordimport.py":`"""Liest eine Word-Datei und macht daraus Kapitel im Format des Editors.

Belege aus dem Zotero-Plugin werden samt Quelle übernommen. Was der Editor noch nicht kennt
(Tabellen, Fußnoten, Bilder), geht nicht still verloren: Der Text bleibt, und ein Hinweis nennt die Stelle.
"""

import io
import json
import re
import zipfile

from docx import Document
from docx.opc.exceptions import PackageNotFoundError
from docx.oxml.ns import qn
from docx.table import Table
from docx.text.paragraph import Paragraph

NUMMER = re.compile(r"^\\s*\\d+(\\.\\d+)*\\.?\\s+(?=\\S)")
CSL_TYPEN = {"book": "book", "article-journal": "article-journal", "chapter": "chapter", "webpage": "webpage"}


class KeineWordDatei(ValueError):
    """Die Datei lässt sich nicht als .docx lesen."""


def _an(rpr, name):
    e = rpr.find(qn(f"w:{name}")) if rpr is not None else None
    return e is not None and e.get(qn("w:val")) not in ("0", "false", "none")


class _Import:
    def __init__(self, daten):
        try:
            self.dok = Document(io.BytesIO(daten))
        except (PackageNotFoundError, zipfile.BadZipFile, KeyError, ValueError) as e:
            raise KeineWordDatei("Das ist keine lesbare Word-Datei (.docx). Speichere sie in Word noch einmal als „Word-Dokument (.docx)“.") from e
        self.kapitel = []
        self.quellen = {}
        self.zaehler = 0
        self.tabellen = self.bilder = self.fussnoten = self.fremde_belege = 0
        self.notizen = self._lies_fussnoten()
        self.felder = []  # Word-Felder können verschachtelt sein und über mehrere Läufe gehen

    def _lies_fussnoten(self):
        texte = {}
        for teil in self.dok.part.package.iter_parts():
            art = "footnote" if str(teil.partname).endswith("/footnotes.xml") else "endnote" if str(teil.partname).endswith("/endnotes.xml") else None
            if not art:
                continue
            from docx.oxml import parse_xml

            for f in parse_xml(teil.blob).findall(qn(f"w:{art}")):
                texte[art, f.get(qn("w:id"))] = "".join(t.text or "" for t in f.iter(qn("w:t"))).strip()
        return texte

    # ---------------------------------------------------------------- Text eines Absatzes

    def _laeufe(self, element):
        """Alle Läufe in Lesereihenfolge, auch in Links und angenommenen Änderungen, aber ohne Gelöschtes."""
        for kind in element:
            if kind.tag == qn("w:r"):
                yield kind
            elif kind.tag in (qn("w:del"), qn("w:moveFrom"), qn("w:pPr")):
                continue
            else:
                yield from self._laeufe(kind)

    def _inhalt(self, p):
        stuecke = []

        def text(wert, marken=()):
            if not wert:
                return
            m = [{"type": x} for x in marken]
            if stuecke and stuecke[-1]["type"] == "text" and stuecke[-1].get("marks", []) == m:
                stuecke[-1]["text"] += wert
            else:
                stuecke.append({"type": "text", "text": wert, **({"marks": m} if m else {})})

        for lauf in self._laeufe(p):
            rpr = lauf.find(qn("w:rPr"))
            if _an(rpr, "vanish"):
                continue
            marken = [m for m, n in (("bold", "b"), ("italic", "i"), ("underline", "u"), ("strike", "strike")) if _an(rpr, n)]
            for e in lauf:
                if e.tag == qn("w:fldChar"):
                    self._feld(e.get(qn("w:fldCharType")), stuecke)
                elif e.tag == qn("w:instrText"):
                    if self.felder:
                        self.felder[-1]["befehl"] += e.text or ""
                elif self.felder and (self.felder[-1]["phase"] == "befehl" or any(f["ersetzt"] for f in self.felder)):
                    continue  # sichtbarer Text eines übernommenen Belegs; der Nachweis ersetzt ihn
                elif e.tag == qn("w:t"):
                    text(e.text, marken)
                elif e.tag == qn("w:tab"):
                    text(" ", marken)
                elif e.tag == qn("w:noBreakHyphen"):
                    text("\\u2011", marken)
                elif e.tag == qn("w:br") and e.get(qn("w:type")) not in ("page", "column"):
                    stuecke.append({"type": "hardBreak"})
                elif e.tag in (qn("w:drawing"), qn("w:pict"), qn("w:object")):
                    self.bilder += 1
                    text("[Abbildung fehlt]")
                elif e.tag in (qn("w:footnoteReference"), qn("w:endnoteReference")):
                    art = "footnote" if e.tag == qn("w:footnoteReference") else "endnote"
                    notiz = self.notizen.get((art, e.get(qn("w:id"))))
                    if notiz:
                        self.fussnoten += 1
                        self.zaehler += 1
                        stuecke.append({"type": "fussnote", "attrs": {"id": f"f{self.zaehler}", "text": notiz}})
        while stuecke and stuecke[-1]["type"] == "hardBreak":
            stuecke.pop()
        return stuecke

    def _feld(self, art, stuecke):
        if art == "begin":
            self.felder.append({"befehl": "", "phase": "befehl", "ersetzt": False})
        elif art == "separate" and self.felder:
            f = self.felder[-1]
            f["phase"] = "ergebnis"
            nachweise = self._zotero(f["befehl"])
            if nachweise:
                f["ersetzt"] = True
                for i, n in enumerate(nachweise):
                    if i:
                        stuecke.append({"type": "text", "text": " "})
                    stuecke.append(n)
            elif re.search(r"ADDIN\\s+(ZOTERO_BIBL|CSL_CITATION|Mendeley Bib|EN\\.CITE|EN\\.REFLIST)", f["befehl"]):
                self.fremde_belege += "BIBL" not in f["befehl"] and "Bib" not in f["befehl"] and "REFLIST" not in f["befehl"]
        elif art == "end" and self.felder:
            self.felder.pop()

    # ---------------------------------------------------------------- Zotero

    def _zotero(self, befehl):
        """Zotero (und Mendeley) legen die Quellenangaben als JSON im Word-Feld ab."""
        start = befehl.find("{")
        if "CSL_CITATION" not in befehl or start < 0:
            return []
        try:
            stellen = json.JSONDecoder().raw_decode(befehl[start:])[0]["citationItems"]
            return [self._nachweis(s) for s in stellen]
        except (ValueError, KeyError, TypeError, AttributeError):
            return []

    def _nachweis(self, stelle):
        daten = stelle["itemData"]
        schluessel = json.dumps([daten.get("title"), daten.get("author"), daten.get("issued")], sort_keys=True)
        if schluessel not in self.quellen:
            self.quellen[schluessel] = self._quelle(daten)
        self.zaehler += 1
        vorsatz = (stelle.get("prefix") or "").strip().lower()
        return {"type": "nachweis", "attrs": {
            "id": f"n{self.zaehler}", "quelleId": self.quellen[schluessel]["id"], "exzerptId": None,
            "seite": str(stelle.get("locator") or "") if stelle.get("label", "page") == "page" else "",
            "vgl": vorsatz.startswith("vgl"),
        }}

    def _quelle(self, d):
        def namen(liste):
            return [{"family": n.get("family") or n.get("literal") or "", "given": n.get("given") or ""} for n in liste or []]

        teile = (d.get("issued") or {}).get("date-parts") or [[""]]
        q = {
            "id": f"q{len(self.quellen) + 1}", "type": CSL_TYPEN.get(d.get("type"), "book"),
            "title": d.get("title") or "", "author": namen(d.get("author")), "jahr": str(teile[0][0] if teile[0] else ""),
        }
        if d.get("editor"):
            q["editor"] = namen(d["editor"])
        for feld in ("container-title", "publisher", "volume", "issue", "page", "DOI", "URL"):
            if d.get(feld):
                q[feld] = str(d[feld])
        return q

    # ---------------------------------------------------------------- Aufbau

    def _ebene(self, absatz):
        """Stufe der Überschrift; der Stilname ist auch in deutschem Word intern englisch."""
        stil = absatz.style
        while stil is not None:
            treffer = re.match(r"(?:heading|überschrift)\\s*(\\d)", stil.name or "", re.IGNORECASE)
            if treffer:
                return int(treffer[1])
            if (stil.name or "").lower() in ("überschrift ohne nummer",):
                return 1
            stil = stil.base_style
        return 0

    def _liste(self, absatz):
        """'bulletList', 'orderedList' oder None."""
        num = absatz._p.pPr.numPr if absatz._p.pPr is not None else None
        stil = absatz.style
        while num is None and stil is not None:
            ppr = stil.element.pPr
            num = ppr.numPr if ppr is not None else None
            stil = stil.base_style
        if num is None or num.numId is None or num.numId.val == 0:
            return None
        stufe = str(num.ilvl.val if num.ilvl is not None else 0)
        try:
            wurzel = self.dok.part.numbering_part.element
        except (KeyError, NotImplementedError):
            return "bulletList"
        n = next((x for x in wurzel.findall(qn("w:num")) if x.get(qn("w:numId")) == str(num.numId.val)), None)
        ziel = n.find(qn("w:abstractNumId")).get(qn("w:val")) if n is not None else None
        for a in wurzel.findall(qn("w:abstractNum")):
            if a.get(qn("w:abstractNumId")) == ziel:
                for lvl in a.findall(qn("w:lvl")):
                    if lvl.get(qn("w:ilvl")) == stufe:
                        return "bulletList" if lvl.find(qn("w:numFmt")).get(qn("w:val")) == "bullet" else "orderedList"
        return "bulletList"

    def _bloecke(self, element):
        """Absätze und Tabellen, auch innerhalb von Inhaltssteuerelementen."""
        for e in element:
            if e.tag == qn("w:p"):
                yield Paragraph(e, self.dok._body)
            elif e.tag == qn("w:tbl"):
                yield Table(e, self.dok._body)
            elif e.tag in (qn("w:sdt"), qn("w:sdtContent"), qn("w:ins")):
                yield from self._bloecke(e)

    def _tabelle(self, block):
        zeilen = []
        for zeile in block.rows:
            zellen = []
            for z in zeile.cells:
                if zellen and zellen[-1][0] is z._tc:  # waagerecht verbundene Zelle
                    zellen[-1][1] += 1
                else:
                    zellen.append([z._tc, 1, z.text.strip()])
            zeilen.append({"type": "tableRow", "content": [
                {"type": "tableCell", "attrs": {"colspan": n, "rowspan": 1, "colwidth": None},
                 "content": [{"type": "paragraph", "content": [{"type": "text", "text": t}]} if t else {"type": "paragraph"}]} for _, n, t in zellen]})
        if zeilen:
            self.tabellen += 1
            self._ablage().append({"type": "table", "content": zeilen})

    def _ablage(self):
        if not self.kapitel:
            self.kapitel.append({"titel": "Vor dem ersten Kapitel", "ebene": 1, "inhalt": {"type": "doc", "content": []}})
        return self.kapitel[-1]["inhalt"]["content"]

    def lies(self):
        im_literaturverzeichnis = False
        for block in self._bloecke(self.dok.element.body):
            if isinstance(block, Table):
                self._tabelle(block)
                continue

            stilname = (block.style.name or "").lower()
            inhalt = self._inhalt(block._p)
            klartext = "".join(s.get("text", "") for s in inhalt).strip()
            if stilname.startswith(("toc", "verzeichnis", "inhaltsverzeichnis", "inhalt titel", "table of figures")):
                continue  # entsteht in der App von selbst
            if not self.kapitel and stilname in ("title", "titel", "titel der arbeit", "subtitle", "untertitel"):
                continue  # Titelblatt; der Titel steht schon beim Projekt
            ebene = self._ebene(block)
            if ebene and not klartext:
                continue
            if ebene in (1, 2):
                titel = NUMMER.sub("", klartext)
                im_literaturverzeichnis = bool(re.fullmatch(r"(literatur|quellen)(verzeichnis|angaben)?|bibliographie|references", titel, re.IGNORECASE))
                if titel.lower() in ("inhaltsverzeichnis", "inhalt"):
                    continue
                if im_literaturverzeichnis and self.quellen:
                    continue  # wird aus den übernommenen Quellen neu erzeugt
                # Ohne Zotero-Angaben ist die Liste die einzige Spur der Quellen und bleibt als Kapitel erhalten.
                im_literaturverzeichnis = False
                self.kapitel.append({"titel": titel, "ebene": ebene, "inhalt": {"type": "doc", "content": []}})
                continue
            if im_literaturverzeichnis or not klartext and not any(s["type"] in ("nachweis", "fussnote") for s in inhalt):
                continue
            ablage = self._ablage()
            if ebene:
                ablage.append({"type": "heading", "attrs": {"level": 3 if ebene == 3 else 4}, "content": [{"type": "text", "text": NUMMER.sub("", klartext)}]})
                continue
            absatz = {"type": "paragraph", "content": inhalt}
            art = self._liste(block)
            if art:
                if not ablage or ablage[-1]["type"] != art:
                    ablage.append({"type": art, "content": []})
                ablage[-1]["content"].append({"type": "listItem", "content": [absatz]})
            elif re.search(r"zitat|quote", stilname):
                ablage.append({"type": "blockquote", "content": [absatz]})
            else:
                ablage.append(absatz)

        for k in self.kapitel:
            if not k["inhalt"]["content"]:
                k["inhalt"]["content"].append({"type": "paragraph"})
        return {"kapitel": self.kapitel, "quellen": list(self.quellen.values()), "nachweise": self.zaehler, "hinweise": self._hinweise()}

    def _hinweise(self):
        def zahl(n, eins, viele):
            return f"{n} {eins if n == 1 else viele}"

        h = []
        if not any(k["titel"] != "Vor dem ersten Kapitel" for k in self.kapitel):
            h.append("Keine Überschriften gefunden. Weise ihnen in Word die Formatvorlagen „Überschrift 1“ und „Überschrift 2“ zu, dann entstehen einzelne Kapitel.")
        if self.tabellen:
            h.append(f"{zahl(self.tabellen, 'Tabelle wurde', 'Tabellen wurden')} übernommen. Prüfe Kopfzeilen und verbundene Zellen.")
        if self.bilder:
            h.append(f"{zahl(self.bilder, 'Abbildung wurde', 'Abbildungen wurden')} nicht übernommen. Die Stellen sind markiert.")
        if self.fremde_belege:
            h.append(f"{zahl(self.fremde_belege, 'Beleg', 'Belege')} aus einem anderen Literaturprogramm bleiben normaler Text.")
        return h


def nur_text(daten: bytes) -> str:
    """Reiner Text, eine Zeile je Absatz; für Transkripte."""
    i = _Import(daten)
    zeilen = []
    for b in i._bloecke(i.dok.element.body):
        if isinstance(b, Table):
            zeilen += [": ".join(dict.fromkeys(z.text.strip() for z in r.cells)) for r in b.rows]
        else:
            zeilen.append("".join(s.get("text", "") for s in i._inhalt(b._p)))
    return "\\n".join(zeilen)


def lies_word(daten: bytes) -> dict:
    """Kapitel, Quellen und Hinweise aus einer .docx-Datei."""
    return _Import(daten).lies()
`})).map(([n,t])=>[n.split(`/`).at(-1),t])),i=null,a=0,o=new Map,s=null,c=()=>s??=fetch(e).then(n=>n.arrayBuffer()).catch(n=>{throw s=null,console.error(n),Error(`Der Python-Teil konnte nicht geladen werden. Prüfe deine Internetverbindung und versuche es noch einmal.`)});async function l(e,s,l,u={}){let d=await c(),f=await new Promise((c,f)=>{let p=a++;o.set(p,{fertig:c,fehler:f,stufe:l}),function(){if(i)return i;let n=URL.createObjectURL(new Blob([t],{type:`text/javascript`}));return i=new Worker(n,{type:`module`}),i.onmessage=({data:n})=>{let t=o.get(n.id);if(t){if(n.stufe)return t.stufe(n.stufe);if(o.delete(n.id),n.ergebnis!==void 0)return t.fertig(n.ergebnis);console.error(n.fehler),t.fehler(Error(n.laden?`Der Python-Teil konnte nicht geladen werden. Prüfe deine Internetverbindung und versuche es noch einmal.`:`Mit dieser Datei ist etwas schiefgegangen. Dein Projekt ist unverändert.`))}},i.onerror=()=>{o.forEach(n=>n.fehler(Error(`Der Python-Teil ließ sich nicht starten. Lade die Seite neu.`))),o.clear(),i?.terminate(),i=null},i}().postMessage({id:p,start:{quelle:n,paket:d,module:r},aufgabe:e,text:s===null?``:JSON.stringify(s),dateien:u})}),p=JSON.parse(f.text);if(p.fehler)throw Error(p.fehler);return{antwort:p,dateien:f.dateien}}export{l as rufe};