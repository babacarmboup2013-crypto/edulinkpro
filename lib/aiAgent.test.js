import { describe, it, expect } from 'vitest';
import { localAgentReply, buildAgentContext, AGENT_SUGGESTIONS } from './aiAgent.js';

describe('Chester — agent IA (mode local)', () => {
  it('répond avec la base de connaissances sans réseau', () => {
    const reply = localAgentReply('Comment saisir les notes ?');
    expect(reply).toContain('Espace élèves');
    expect(reply).toContain('Bulletins');
  });

  it('reconnaît les questions sur la V2', () => {
    expect(localAgentReply('Que contient la V2 ?')).toContain('badge V2');
  });

  it('propose une réponse de repli et des suggestions', () => {
    expect(localAgentReply('sujet inconnu')).toContain('Je n’ai pas encore de réponse');
    expect(AGENT_SUGGESTIONS.length).toBeGreaterThan(0);
  });

  it('construit un contexte minimal sans code sensible', () => {
    const ctx = buildAgentContext({
      session: { role: 'school', schoolCode: 'SECRET', adminCode: 'SECRET' },
      schoolName: 'École Test',
      activePage: 'visite_guidee',
      schoolState: { header: { annee: '2026/2027', periodeActif: 'T1' } },
    });
    expect(ctx).toMatchObject({ role: 'school', school: 'École Test', page: 'visite_guidee', annee: '2026/2027', periode: 'T1' });
    expect(JSON.stringify(ctx)).not.toContain('SECRET');
  });
});
