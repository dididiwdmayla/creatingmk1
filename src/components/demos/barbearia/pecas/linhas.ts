/**
 * Junta as palavras do nome em linhas de tamanho parecido, sem partir
 * palavra: cada linha é um trilho do apoio de pé ou uma passada da navalha.
 * Palavra curta ("do", "e", "Seu") nunca fica sozinha quando cabe ao lado.
 */
export function linhasDoNome(nome: string, minimo = 9): string[] {
  const palavras = nome.trim().split(/\s+/);
  const teto = Math.max(minimo, ...palavras.map((p) => p.length));
  const linhas: string[] = [];
  for (const palavra of palavras) {
    const ultima = linhas[linhas.length - 1];
    if (ultima !== undefined && `${ultima} ${palavra}`.length <= teto) linhas[linhas.length - 1] = `${ultima} ${palavra}`;
    else linhas.push(palavra);
  }
  return linhas;
}
