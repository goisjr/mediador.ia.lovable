export const API_BASE = 'https://mediador.ia.br';
const KEY = 'mediador_sessao';

export interface Sessao { email: string; token: string }

export const lerSessao = (): Sessao | null => {
  try { return JSON.parse(localStorage.getItem(KEY) || 'null'); } catch { return null; }
};
export const salvarSessao = (s: Sessao) => localStorage.setItem(KEY, JSON.stringify(s));
export const limparSessao = () => localStorage.removeItem(KEY);
export const authHeaders = (token: string) => ({ Authorization: `Bearer ${token}` });
