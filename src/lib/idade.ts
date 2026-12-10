// Regra de maioridade: só temos o ano de nascimento, então considera
// maior de idade quem completa 18 anos ou mais no ano corrente.
export const anoValido = (ano: number, anoAtual = new Date().getFullYear()) =>
  Number.isInteger(ano) && ano >= 1900 && ano <= anoAtual;

export const ehMaiorDeIdade = (ano: number, anoAtual = new Date().getFullYear()) =>
  anoValido(ano, anoAtual) && anoAtual - ano >= 18;
