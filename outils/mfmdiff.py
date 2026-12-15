#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""
============================================================
SUIVRE LE MUNITORUM D'UNE VERSION À L'AUTRE — npm run points

Le dépôt BSData/wh40k-11e-mfm, d'où l'extraction tirait les points, a
disparu en décembre 2026. mfmdiff.com publie chaque version du
Munitorum Field Manual en JSON, faction par faction :

    https://mfmdiff.com/data/<version>/<faction>.json

Ce script compare deux versions (par défaut l'avant-dernière et la
dernière) et ne reporte dans chaque data-<faction>.js que ce qui a
bougé entre elles :

  · le barème d'une fiche (UNITS, colonne points), seuils de copie
    compris (« 1st to 2nd » / « 3rd + ») ;
  · le coût d'une amélioration (ENHANCEMENTS) ;
  · les points de détachement (DETACHMENTS) ;
  · le prix d'une option payante (OPTIONS_PTS).

Il ne touche à rien d'autre : profils, armes et aptitudes restent ceux
de l'extraction. Avant d'écrire, il vérifie que l'application portait
bien l'ancienne valeur ; sinon il le signale et n'écrit pas la ligne.
Les fiches nouvelles, retirées ou passées en Legends sont signalées.

    python3 outils/mfmdiff.py                 # 1.6 → 1.7, toutes les factions
    python3 outils/mfmdiff.py 1.6 1.7 custodes
    python3 outils/mfmdiff.py --essai         # n'écrit rien

curl télécharge les JSON sous build/mfmdiff/ (le site refuse Python).
============================================================
"""
import json, os, re, subprocess, sys

ICI = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, ICI)
RACINE = os.path.dirname(ICI)
import extraction as X

CACHE = os.path.join(RACINE, 'build', 'mfmdiff')
URL = 'https://mfmdiff.com/data/%s/%s.json'

def telecharge(version, slug):
    chemin = os.path.join(CACHE, version, slug + '.json')
    if not os.path.exists(chemin):
        os.makedirs(os.path.dirname(chemin), exist_ok=True)
        subprocess.run(['curl', '-sSf', '-m', '60', '-o', chemin, URL % (version, slug)], check=True)
    return json.load(open(chemin, encoding='utf-8'))

# ------------------------------------------------------------------
# le Munitorum au format de l'application
# ------------------------------------------------------------------
def rang(tier):
    """« YOUR 3RD + UNIT COSTS » → 3 ; « YOUR 1ST TO 2ND UNITS COST » → 1"""
    m = re.search(r'(\d+)(?:ST|ND|RD|TH)\s*\+', tier or '')
    return int(m.group(1)) if m else 1

def bareme(u):
    """même forme que extraction.bareme : un objet, ou [[rang, {…}], …]"""
    blocs = []
    for t in u.get('tiers') or []:
        table = {str(v['models']): v['points'] for v in t.get('variants') or []
                 if v.get('models') is not None and v.get('points') is not None}
        if table: blocs.append((rang(t.get('tier')), table))
    if not blocs: return None
    blocs.sort(key=lambda x: x[0])
    if len(blocs) == 1: return blocs[0][1]
    return [[r, t] for r, t in blocs]

def objet(w):
    """« per Praesidium Shield » → « Praesidium Shield »"""
    return re.sub(r'^\s*per\s+', '', w.get('name') or '', flags=re.I).strip()

def indexe(d):
    """clé → fiche, en préférant comme l'extraction la fiche non Legends
       puis celle sans groupe."""
    U = {}
    for u in d.get('units') or []:
        k, r = X.cle(u['name']), (1 if u.get('legends') else 0, 1 if u.get('group') else 0)
        if k not in U or r < U[k][0]: U[k] = (r, u)
    return {k: u for k, (r, u) in U.items()}

def enhancements(d):
    return {(X.cle(det['name']), X.cle(e['name'])): e['points']
            for det in d.get('detachments') or [] for e in det.get('enhancements') or []
            if e.get('points') is not None}

def pdDetachements(d):
    return {X.cle(det['name']): det.get('dp') for det in d.get('detachments') or []}

# ------------------------------------------------------------------
# le fichier de l'application, ligne à ligne
# ------------------------------------------------------------------
def bloc(src, nom):
    m = re.search(r'^const %s = \[\n(.*?)^\];' % nom, src, re.S | re.M)
    return (m.start(1), m.end(1)) if m else None

def lignes(src, nom):
    """[(début, fin, valeur JSON)] des lignes d'une table « const X = [ … ]; »"""
    b = bloc(src, nom)
    if not b: return []
    out, pos = [], b[0]
    for l in src[b[0]:b[1]].split('\n'):
        t = l.strip().rstrip(',')
        if t.startswith('['):
            try: out.append((pos, pos + len(l), json.loads(t)))
            except ValueError: pass
        pos += len(l) + 1
    return out

def remplace(l, champ, avant, apres):
    """remplace, dans le texte d'une ligne, la valeur JSON d'un champ"""
    # les tables générées écrivent « {"1": 135} », celle des Nécrons,
    # tenue à la main, « {"1":135} » : on garde l'écriture de la ligne
    for sep in ((', ', ': '), (',', ':')):
        a = json.dumps(avant, ensure_ascii=False, separators=sep)
        b = json.dumps(apres, ensure_ascii=False, separators=sep)
        i = l.find(a)
        if i >= 0: return l[:i] + b + l[i + len(a):]
    return None

def traite(faction, slug, v0, v1, essai, rapport):
    A, B = telecharge(v0, slug), telecharge(v1, slug)
    chemin = os.path.join(RACINE, 'data-%s.js' % faction)
    src = open(chemin, encoding='utf-8').read()
    edits, notes = [], []

    # --- barèmes ---
    UA, UB = indexe(A), indexe(B)
    app = {X.cle(r[0]): (d, f, r) for d, f, r in lignes(src, 'UNITS')}
    for k in sorted(set(UA) | set(UB)):
        a, b = UA.get(k), UB.get(k)
        if a and not b: notes.append('retirée du Munitorum : %s' % a['name'].title()); continue
        if b and not a: notes.append('nouvelle au Munitorum : %s %s' % (b['name'].title(), json.dumps(bareme(b)))); continue
        if bool(a.get('legends')) != bool(b.get('legends')):
            notes.append('%s : %s' % (b['name'].title(), '→ Legends' if b.get('legends') else '← Legends'))
        pa, pb = bareme(a), bareme(b)
        if pa == pb or k not in app:
            if pa != pb: notes.append('absente de l\'application : %s' % b['name'].title())
            continue
        d, f, r = app[k]
        if r[7] != pa:
            notes.append('%s : l\'application porte %s, le Munitorum %s disait %s — non touchée'
                         % (r[0], json.dumps(r[7]), v0, json.dumps(pa)))
            continue
        neuf = remplace(src[d:f], 'pts', pa, pb)
        if neuf is None: notes.append('%s : barème introuvable dans la ligne' % r[0]); continue
        edits.append((d, f, neuf))
        rapport.append((faction, r[0], json.dumps(pa), json.dumps(pb)))

    # --- améliorations : [nom, coût, détachement, …] ---
    EA, EB = enhancements(A), enhancements(B)
    for d, f, r in lignes(src, 'ENHANCEMENTS'):
        k = (X.cle(r[2]), X.cle(r[0]))
        if k not in EA or k not in EB or EA[k] == EB[k]: continue
        if r[1] != EA[k]:
            notes.append('%s (%s) : l\'application porte %s, non touchée' % (r[0], r[2], r[1])); continue
        l = src[d:f]
        tete = '[%s,%s,' % (json.dumps(r[0], ensure_ascii=False), r[1])
        if not l.lstrip().startswith(tete): notes.append('%s : ligne inattendue' % r[0]); continue
        edits.append((d, f, l.replace(tete, '[%s,%s,' % (json.dumps(r[0], ensure_ascii=False), EB[k]), 1)))
        rapport.append((faction, r[0] + ' (amélioration)', str(EA[k]), str(EB[k])))

    # --- points de détachement : [nom, PD, …] ---
    DA, DB = pdDetachements(A), pdDetachements(B)
    for d, f, r in lignes(src, 'DETACHMENTS'):
        k = X.cle(r[0])
        if k not in DA or k not in DB or DA[k] == DB[k] or DB[k] is None: continue
        if r[1] != DA[k]:
            notes.append('%s : PD %s dans l\'application, non touché' % (r[0], r[1])); continue
        l = src[d:f]
        tete = '[%s,%s,' % (json.dumps(r[0], ensure_ascii=False), r[1])
        if not l.lstrip().startswith(tete): notes.append('%s : ligne inattendue' % r[0]); continue
        edits.append((d, f, l.replace(tete, '[%s,%s,' % (json.dumps(r[0], ensure_ascii=False), DB[k]), 1)))
        rapport.append((faction, r[0] + ' (PD)', str(DA[k]), str(DB[k])))

    # --- options payantes : "Fiche" : [[objet, points, …], …] ---
    m = re.search(r'^const OPTIONS_PTS = \{\n(.*?)^\};', src, re.S | re.M)
    if m:
        pos = m.start(1)
        for l in src[m.start(1):m.end(1)].split('\n'):
            mm = re.match(r'\s*("(?:[^"\\]|\\.)*")\s*:\s*(\[.*\])\s*,?\s*$', l)
            if mm:
                nom, T = json.loads(mm.group(1)), json.loads(mm.group(2))
                k = X.cle(nom)
                wa = {X.cle(objet(w)): w['points'] for w in (UA.get(k) or {}).get('wargear') or []}
                wb = {X.cle(objet(w)): w['points'] for w in (UB.get(k) or {}).get('wargear') or []}
                change = False
                for o in T:
                    ko = X.cle(o[0])
                    if ko in wa and ko in wb and wa[ko] != wb[ko]:
                        if o[1] != wa[ko]:
                            notes.append('%s · %s : %s dans l\'application, non touché' % (nom, o[0], o[1])); continue
                        rapport.append((faction, '%s · %s (option)' % (nom, o[0]), str(o[1]), str(wb[ko])))
                        o[1], change = wb[ko], True
                if change:
                    virg = ',' if l.rstrip().endswith(',') else ''
                    edits.append((pos, pos + len(l), ' %s : %s%s' % (json.dumps(nom, ensure_ascii=False),
                                                                    json.dumps(T, ensure_ascii=False), virg)))
            pos += len(l) + 1
    if edits and not essai:
        for d, f, t in sorted(edits, reverse=True):
            src = src[:d] + t + src[f:]

    # options que le Munitorum fait payer depuis cette version : on les
    # relie aux choix d'ARMEMENT comme outils/options.py le fait
    # (les Nécrons, tenus à la main, n'ont pas de table OPTIONS_PTS)
    import options as O
    m = re.search(r'^const OPTIONS_PTS = (\{.*?^\}|\{\});', src, re.S | re.M)
    ajout = 0
    if m:
        noms, armes, arm = O.tablesDuFichier(src)
        parCle = {X.cle(n): n for n in noms}
        T = json.loads(re.sub(r'^ ("(?:[^"\\]|\\.)*") :', r'\1:', m.group(1), flags=re.M))
    for k, b in (UB.items() if m else ()):
        wa = {X.cle(objet(w)) for w in (UA.get(k) or {}).get('wargear') or []}
        for w in b.get('wargear') or []:
            if X.cle(objet(w)) in wa or w.get('points') is None: continue
            nom = parCle.get(k)
            if not nom:
                notes.append('option nouvelle, fiche absente : %s · %s (+%s)' % (b['name'].title(), objet(w), w['points'])); continue
            opts, fixes = O.relie(faction, nom, objet(w), armes.get(nom, []), arm.get(nom))
            if not opts and not fixes:
                notes.append('option nouvelle sans lien : %s · %s (+%s)' % (nom, objet(w), w['points'])); continue
            T.setdefault(nom, []).append([objet(w), w['points'], opts, fixes])
            rapport.append((faction, '%s · %s (option nouvelle)' % (nom, objet(w)), '0', str(w['points'])))
            ajout += 1
    if ajout and m and not essai:
        src = src[:m.start()] + O.ecritTable(T) + src[m.end():]
    if (edits or ajout) and not essai:
        open(chemin, 'w', encoding='utf-8').write(src)
    return len(edits) + ajout, notes

def main():
    args = [a for a in sys.argv[1:] if not a.startswith('--')]
    essai = '--essai' in sys.argv
    vers = [a for a in args if re.match(r'^\d', a)]
    v0, v1 = (vers + ['1.6', '1.7'][len(vers):])[:2] if len(vers) < 2 else vers[:2]
    choix = [a for a in args if a not in vers]
    rapport, total = [], 0
    for faction, F in X.FACTIONS.items():
        if choix and faction not in choix: continue
        fichier = os.path.join(RACINE, 'data-%s.js' % faction)
        if not os.path.exists(fichier): continue
        slug = F['mfm'].replace('.yaml', '')
        try:
            n, notes = traite(faction, slug, v0, v1, essai, rapport)
        except subprocess.CalledProcessError:
            print('%-18s introuvable sur mfmdiff.com' % faction); continue
        total += n
        print('%-18s %3d ligne(s)' % (faction, n))
        for t in notes: print('    · ' + t)
    print('\n%d ligne(s) %s, Munitorum %s → %s' % (total, 'à changer' if essai else 'changées', v0, v1))
    if '--detail' in sys.argv:
        for f, n, a, b in rapport: print('  %-16s %-55s %s → %s' % (f, n, a, b))

if __name__ == '__main__':
    main()
