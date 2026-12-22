#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""
============================================================
AJOUTER UNE FICHE QUI MANQUE — npm run fiches

L'extraction tirait les fiches de BSData/wh40k-11e. Ce dépôt a disparu
en décembre 2026, et certaines fiches n'y avaient jamais été lues :
les héros de Chapitre (Calgar, Guilliman, Lysander…), les fiches que le
Munitorum a ajoutées depuis (Damned Legionnaires chez les Space
Marines), quelques véhicules.

Ce script en pose une, à la main, depuis l'export Wahapedia (les mêmes
profils que BSData : vérifié sur le Ballistus Dreadnought) et le
Munitorum de mfmdiff.com pour les points (outils/mfmdiff.py) :

  · UNITS      profil de la première figurine, tailles et barème ;
  · WEAPONS    toutes les armes de la fiche (pas d'ARMEMENT : une fiche
               qui n'y figure pas porte toutes ses armes) ;
  · CAT, KW    d'après les mots-clés de la fiche ;
  · ATTACH     qui elle mène, et qui la mène ;
  · APTITUDES  les aptitudes de fiche et d'équipement, en anglais ;
  · SOCLES     le socle de la première figurine.

Le simulateur n'en câble aucune règle : il joue la fiche nue.

    python3 outils/fiches.py spacemarines "Marneus Calgar" "Tor Garadon"
    python3 outils/fiches.py --manquantes     # tout ce que le Munitorum
                                              # vend et que l'app n'a pas
                                              # (hors Legends)

Il lit l'export sous build/wahapedia/ (ou $WAHAPEDIA) et le Munitorum
sous build/mfmdiff/<version>/ (VERSION, 1.7 par défaut).
============================================================
"""
import json, os, re, sys

ICI = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, ICI)
RACINE = os.path.dirname(ICI)
import extraction as X, mfmdiff as M, wahapedia as W

VERSION = os.environ.get('VERSION', '1.7')

# l'orthographe du codex, quand Wahapedia s'en écarte
NOMS = {'Vulkan He’stan': 'Vulkan He’Stan'}

def singulier(k):
    return re.sub(r's\b', '', k)

# ------------------------------------------------------------------
# l'export Wahapedia
# ------------------------------------------------------------------
class Export:
    def __init__(self):
        self.ds = W.enregistrements('Datasheets.csv')
        if not self.ds: sys.exit('export Wahapedia introuvable sous %s' % W.DOSSIER)
        self.parId = {d['id']: d for d in self.ds}
        def par(t, cle='datasheet_id'):
            out = {}
            for r in W.enregistrements(t + '.csv'): out.setdefault(r.get(cle), []).append(r)
            return out
        self.modeles = par('Datasheets_models')
        self.armes = par('Datasheets_wargear')
        self.aptis = par('Datasheets_abilities')
        self.mots = par('Datasheets_keywords')
        self.mene = par('Datasheets_leader', 'leader_id')
        self.menee = par('Datasheets_leader', 'attached_id')
        self.regles = {a['id']: a for a in W.enregistrements('Abilities.csv')}

    def trouve(self, nom, codes):
        k = singulier(X.cle(nom))
        c = [d for d in self.ds if singulier(X.cle(d['name'])) == k and d['faction_id'] in codes]
        c.sort(key=lambda d: codes.index(d['faction_id']))
        return c[0] if c else None

def entier(s, defaut=0):
    m = re.search(r'-?\d+', str(s or ''))
    return int(m.group(0)) if m else defaut

def nomsArmes(rows):
    """« Missile launcher – frag » et « – krak » deviennent, comme dans
       les tables générées, « ➤ Missile launcher - Frag » / « - Krak »."""
    base = lambda n: re.split(r'\s+[–-]\s+', n, maxsplit=1)[0]
    compte = {}
    for r in rows: compte[base(r['name'])] = compte.get(base(r['name']), 0) + 1
    out = []
    for r in rows:
        n = r['name'].replace('–', '-')
        b = base(r['name'])
        if compte[b] > 1 and b != r['name']:
            reste = re.split(r'\s+[–-]\s+', r['name'], maxsplit=1)[1]
            n = '➤ %s - %s' % (b, reste[:1].upper() + reste[1:])
        out.append(n)
    return out

def fiche(E, d, unite_mfm, inconnus):
    """les lignes de chaque table pour la fiche Wahapedia d"""
    mod = sorted(E.modeles.get(d['id'], []), key=lambda r: entier(r['line']))[0]
    nom = NOMS.get(d['name'], d['name'])
    mots = [r['keyword'] for r in E.mots.get(d['id'], []) if r['keyword']]
    aptis = sorted(E.aptis.get(d['id'], []), key=lambda r: entier(r['line']))
    fnp = 0
    for a in aptis:
        r = E.regles.get(a['ability_id']) or {}
        if (r.get('name') or a['name'] or '').lower().startswith('feel no pain'):
            fnp = entier(a['parameter'] or r.get('name'))
    pts = M.bareme(unite_mfm)
    tailles = sorted({int(k) for t in (pts if isinstance(pts, list) else [[1, pts]]) for k in t[1]})
    meneur = bool(E.mene.get(d['id']))
    unite = [nom, entier(mod['M']), entier(mod['T']), entier(mod['Sv']), entier(mod['inv_sv']),
             entier(mod['W']), tailles, pts, fnp, 'Meneur' if meneur else '', 0, '',
             entier(mod['OC']), (mod['Ld'] or '').strip()]
    rows = sorted(E.armes.get(d['id'], []), key=lambda r: (entier(r['line']), entier(r['line_in_wargear'])))
    vues, armes = set(), []
    for r, n in zip(rows, nomsArmes(rows)):
        genre = 'C' if r['type'].lower() == 'melee' else 'T'
        if (n, genre) in vues: continue
        vues.add((n, genre))
        portee = 'càc' if genre == 'C' else (r['range'].strip() + '"' if r['range'].strip().isdigit() else r['range'].strip())
        armes.append([nom, n, genre, r['A'] or '1', entier(r['BS_WS']), entier(r['S']),
                      abs(entier(r['AP'])), r['D'] or '1',
                      X.drapeaux(W.propre(r['description'] or '', puces=False), inconnus), portee])
    textes = []
    for a in aptis:
        if a['type'] not in ('Datasheet', 'Wargear') or not a['name']: continue
        textes.append([a['name'], W.propre(a['description'] or '', puces=False)])
    socle = (mod.get('base_size') or '').strip().lower()
    socle = re.sub(r'\s*mm$', '', socle) if re.match(r'^[\d.x ]+mm$', socle) else ('coque' if 'hull' in socle else '')
    return dict(unite=unite, armes=armes, cat=[nom, X.categorie(mots)], mots=mots,
                aptis=textes, socle=socle)

# ------------------------------------------------------------------
# l'écriture dans data-<faction>.js
# ------------------------------------------------------------------
def tableListe(src, nom, ligne, cle):
    """insère une ligne dans « const NOM = [ … ]; », à son rang alphabétique"""
    b = M.bloc(src, nom)
    corps = src[b[0]:b[1]]
    L = corps.rstrip('\n').split('\n')
    i = 0
    while i < len(L):
        t = L[i].strip().rstrip(',')
        if t.startswith('[') and json.loads(t)[0].casefold() > cle.casefold(): break
        i += 1
    L = [l.rstrip(',') for l in L]
    L.insert(i, '  ' + ligne)
    return src[:b[0]] + ',\n'.join(L) + '\n' + src[b[1]:]

def tableObjet(src, nom):
    m = re.search(r'^const %s = (\{.*?^\}|\{\});' % nom, src, re.S | re.M)
    return m, json.loads(m.group(1))

def remetObjet(src, nom, obj):
    m, _ = tableObjet(src, nom)
    return src[:m.start(1)] + json.dumps(obj, indent=1, ensure_ascii=False) + src[m.end(1):]

def ajoute(faction, noms, E, bavard=True):
    chemin = os.path.join(RACINE, 'data-%s.js' % faction)
    src = open(chemin, encoding='utf-8').read()
    slug = X.FACTIONS[faction]['mfm'].replace('.yaml', '')
    mfm = M.indexe(json.load(open(os.path.join(M.CACHE, VERSION, slug + '.json'), encoding='utf-8')))
    mfmS = {singulier(k): u for k, u in mfm.items()}
    codes = [W.CODES.get(faction)] + ['SM', 'AoI', 'CSM', 'QI']
    deja = {X.cle(r[0]) for _, _, r in M.lignes(src, 'UNITS')}
    inconnus, faites = {}, []
    for nom in noms:
        u = mfm.get(X.cle(nom)) or mfmS.get(singulier(X.cle(nom)))
        d = E.trouve(nom, codes)
        if not u or not d:
            print('    · %s : %s' % (nom, 'absente du Munitorum' if not u else 'absente de Wahapedia')); continue
        F = fiche(E, d, u, inconnus)
        n = F['unite'][0]
        if X.cle(n) in deja: print('    · %s : déjà là' % n); continue
        src = tableListe(src, 'UNITS', X.ligneUnite(F['unite']), n)
        for a in F['armes']:
            src = tableListe(src, 'WEAPONS', X.ligneUnite(a), n + '￿')
        src = tableListe(src, 'CAT', X.ligneUnite(F['cat']), n)
        appli = {X.cle(r[0]): r[0] for _, _, r in M.lignes(src, 'UNITS')}
        # qui elle mène, qui la mène
        _, A = tableObjet(src, 'ATTACH')
        cibles = sorted({appli[X.cle(E.parId[r['attached_id']]['name'])]
                         for r in E.mene.get(d['id'], []) if r['attached_id'] in E.parId
                         and X.cle(E.parId[r['attached_id']]['name']) in appli})
        if cibles: A[n] = cibles
        for r in E.menee.get(d['id'], []):
            l = E.parId.get(r['leader_id'])
            if l and X.cle(l['name']) in appli:
                ln = appli[X.cle(l['name'])]
                if n not in A.setdefault(ln, []): A[ln] = sorted(A[ln] + [n])
        src = remetObjet(src, 'ATTACH', A)
        # aptitudes
        _, AP = tableObjet(src, 'APTITUDES')
        aptis = F['aptis'][:]
        if cibles:
            aptis.append(['Leader', 'This model can be attached to the following units: '
                          + ', '.join(c.upper() for c in cibles)])
        if aptis:
            AP[n] = aptis
            src = remetObjet(src, 'APTITUDES', AP)
        # mots-clés dont se servent les détachements
        _, KW = tableObjet(src, 'KW')
        mots = {m.lower() for m in F['mots']}
        for k, v in KW.items():
            if k in mots and n not in v: v.append(n); v.sort()
        src = remetObjet(src, 'KW', KW)
        if F['socle']:
            _, S = tableObjet(src, 'SOCLES')
            S[n] = F['socle']
            src = remetObjet(src, 'SOCLES', S)
        faites.append(n)
        if bavard:
            print('    + %-40s %s %s, %d arme(s)' % (n, F['cat'][1], json.dumps(F['unite'][7]), len(F['armes'])))
    open(chemin, 'w', encoding='utf-8').write(src)
    if inconnus: print('    mots-clés d\'arme ignorés : ' + ', '.join(sorted(inconnus)))
    return faites

def manquantes(faction):
    src = open(os.path.join(RACINE, 'data-%s.js' % faction), encoding='utf-8').read()
    app = {singulier(X.cle(r[0])) for _, _, r in M.lignes(src, 'UNITS')}
    slug = X.FACTIONS[faction]['mfm'].replace('.yaml', '')
    d = json.load(open(os.path.join(M.CACHE, VERSION, slug + '.json'), encoding='utf-8'))
    return [u['name'] for u in d['units'] if not u.get('legends') and singulier(X.cle(u['name'])) not in app]

def main():
    args = [a for a in sys.argv[1:] if not a.startswith('--')]
    E = Export()
    if '--manquantes' in sys.argv:
        for f in X.FACTIONS:
            if f in ('necrons',) or not os.path.exists(os.path.join(RACINE, 'data-%s.js' % f)): continue
            if args and f not in args: continue
            m = manquantes(f)
            if not m: continue
            print(f)
            ajoute(f, m, E)
        return
    ajoute(args[0], args[1:], E)

if __name__ == '__main__':
    main()
