/* O jeito do app falar. Fica tudo junto aqui pra ser fácil de afinar.
   Regra: seco, específico e sem bajulação. Nada de "parabéns, campeão". */

const pick = arr => arr[Math.floor(Math.random() * arr.length)];

export function finishLine({ sets, volume, minutes }) {
  if (sets <= 4) return pick([
    "Curto, mas contou.",
    "Anotado. Meia sessão é melhor que nenhuma."
  ]);
  if (minutes && minutes >= 75) return pick([
    `${sets} séries e ${minutes} min. Sessão longa.`,
    `Fechou ${minutes} min de treino.`
  ]);
  if (volume >= 8000) return pick([
    `${sets} séries no banco. Semana pesada.`,
    "Treino salvo. Volume alto nesse."
  ]);
  return pick([
    `Treino salvo. ${sets} séries.`,
    `${sets} séries registradas.`,
    "Salvo no histórico."
  ]);
}

export function prLine(prs) {
  const txt = prs.map(p => `${p.name} ${fmt(p.load)} kg`).join(" · ");
  return prs.length === 1 ? `Recorde: ${txt}` : `${prs.length} recordes: ${txt}`;
}

const fmt = n => String(Number(n).toFixed(1)).replace(/\.0$/, "").replace(".", ",");

/* completa o número que aparece do lado — por isso não repete "8" aqui */
export function streakLine(weeks) {
  if (!weeks) return "nenhuma semana ainda";
  if (weeks === 1) return "primeira semana no quadro";
  if (weeks < 4) return "semanas seguidas";
  if (weeks < 8) return "semanas seguidas — já é rotina";
  if (weeks < 16) return "semanas seguidas sem furar";
  return "semanas seguidas. Poucos chegam aqui";
}

export function runLine(km) {
  if (km >= 15) return "Corrida longa registrada.";
  if (km >= 8) return `${fmt(km)} km no histórico.`;
  return `Corrida de ${fmt(km)} km registrada.`;
}

/* aviso de deload: baseado na recomendação de 4 a 8 semanas de bloco */
export function deloadHint(weeks) {
  if (weeks < 6) return null;
  return weeks >= 9
    ? `São ${weeks} semanas seguidas sem uma semana leve. Se as cargas pararam de subir ou o sono piorou, é aqui que costuma estar o motivo.`
    : `${weeks} semanas seguidas de treino. A literatura põe o deload entre 4 e 8 semanas — talvez seja a hora.`;
}

export const EMPTY = {
  history: {
    title: "Nada por aqui ainda",
    body: "Termine um treino na aba Hoje ou registre uma corrida. Cada sessão vira um quadrado no calendário aí em cima."
  },
  exercise: "Finalize um treino com a carga preenchida e a evolução aparece aqui.",
  runs: "Nenhuma corrida registrada. O pace é calculado sozinho a partir da distância e do tempo.",
  groups: "Sem séries no período escolhido."
};
