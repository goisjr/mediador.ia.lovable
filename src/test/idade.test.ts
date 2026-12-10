import { describe, it, expect } from 'vitest';
import { ehMaiorDeIdade, anoValido } from '@/lib/idade';

describe('maioridade pelo ano de nascimento', () => {
  it('aceita quem completa 18 no ano', () => expect(ehMaiorDeIdade(2008, 2026)).toBe(true));
  it('recusa quem tem 17', () => expect(ehMaiorDeIdade(2009, 2026)).toBe(false));
  it('recusa ano inválido', () => {
    expect(anoValido(2030, 2026)).toBe(false);
    expect(ehMaiorDeIdade(1800, 2026)).toBe(false);
  });
});
