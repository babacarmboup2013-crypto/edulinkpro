import { describe, it, expect } from 'vitest';
import { effectifsParNiveau, studentGenderKey, NIVEAU_NON_PRECIS } from './effectifs.js';

const classes = [
  ['c1', { level: 'CI', students: [{ genre: 'M' }, { genre: 'F' }, { genre: 'M' }] }],
  ['c2', { level: 'CP', students: [{ genre: 'F' }, { genre: 'F' }, { genre: '' }] }],
  ['c3', { level: 'CE1', students: [] }],
];

describe('effectifsParNiveau', () => {
  it('ventile chaque niveau en garçons / filles / non renseigné', () => {
    const r = effectifsParNiveau(classes, ['CI', 'CP', 'CE1', 'CE2']);
    expect(r.byLevel.map((x) => [x.niveau, x.garcons, x.filles, x.inconnu, x.effectif])).toEqual([
      ['CI', 2, 1, 0, 3],
      ['CP', 0, 2, 1, 3],
      ['CE1', 0, 0, 0, 0],
      ['CE2', 0, 0, 0, 0],
    ]);
    expect(r.total).toBe(6);
    expect(r.garcons).toBe(2);
    expect(r.filles).toBe(3);
    expect(r.inconnu).toBe(1);
    expect(r.activeClasses).toBe(2);
    expect(r.totalClasses).toBe(3);
  });

  it('respecte le filtre enseignant (classes assignées uniquement)', () => {
    const r = effectifsParNiveau(classes, ['CI', 'CP', 'CE1'], ([, c]) => c.level === 'CP');
    expect(r.total).toBe(3);
    expect(r.byLevel.find((x) => x.niveau === 'CI').effectif).toBe(0);
    expect(r.byLevel.find((x) => x.niveau === 'CP')).toMatchObject({ garcons: 0, filles: 2, inconnu: 1 });
  });

  it('ajoute les niveaux présents dans les classes mais absents de la liste du cycle', () => {
    const r = effectifsParNiveau([['c4', { level: '6e', students: [{ genre: 'M' }] }]], ['CI']);
    expect(r.byLevel.map((x) => x.niveau)).toEqual(['CI', '6e']);
    expect(r.byLevel[1]).toMatchObject({ garcons: 1, effectif: 1 });
  });

  it('classe les élèves sans niveau dans « Non précisé »', () => {
    const r = effectifsParNiveau([['c5', { students: [{ genre: 'F' }] }]], ['CI']);
    expect(r.byLevel.map((x) => x.niveau)).toEqual(['CI', NIVEAU_NON_PRECIS]);
    expect(r.byLevel[1]).toMatchObject({ filles: 1, effectif: 1 });
  });

  it('accepte un objet classes au lieu de entries', () => {
    const r = effectifsParNiveau({ c1: { level: 'CI', students: [{ genre: 'M' }] } }, ['CI']);
    expect(r.garcons).toBe(1);
  });
});

describe('studentGenderKey', () => {
  it('reconnaît les variantes de genre', () => {
    expect(studentGenderKey('M')).toBe('garcons');
    expect(studentGenderKey('Masculin')).toBe('garcons');
    expect(studentGenderKey('Garçon')).toBe('garcons');
    expect(studentGenderKey('F')).toBe('filles');
    expect(studentGenderKey('Féminin')).toBe('filles');
    expect(studentGenderKey('Fille')).toBe('filles');
    expect(studentGenderKey('')).toBe('inconnu');
  });
});
