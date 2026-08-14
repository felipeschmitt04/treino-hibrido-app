/* Plano padrão. É só a semente: depois de criado, tudo vira dado editável. */

import { uid } from "./util.js";

export const DAY_KEYS = ["seg", "ter", "qua", "qui", "sex", "sab", "dom"];
export const DAY_NAMES = {
  seg: "Segunda", ter: "Terça", qua: "Quarta", qui: "Quinta",
  sex: "Sexta", sab: "Sábado", dom: "Domingo"
};
/* getDay() → chave do dia */
export const JS_DAY_TO_KEY = { 0: "dom", 1: "seg", 2: "ter", 3: "qua", 4: "qui", 5: "sex", 6: "sab" };

export const GROUPS = ["Peito", "Costas", "Ombro", "Bíceps", "Tríceps", "Quadríceps",
  "Posterior", "Glúteo", "Panturrilha", "Core", "Corpo todo"];
export const EFFORTS = ["1 RIR", "2 RIR", "Falha", "Livre"];
export const RUN_TYPES = ["Leve", "Qualidade", "Longa", "Tiro", "Trote"];

const ex = (name, group, type, reps, last, why = "", sets = 3) =>
  ({ id: uid(), name, group, type, sets, reps, last, why });

export function defaultPlan() {
  return {
    id: uid(),
    name: "Híbrido — Hipertrofia 2×/sem",
    createdAt: Date.now(),
    days: [
      {
        key: "seg", kind: "lift", title: "Upper A",
        sub: "Peito, costas, ombro, braços — ênfase horizontal",
        exercises: [
          ex("Supino reto (máquina)", "Peito", "Composto", "12", "1 RIR",
            "Composto pesado fica a <b>1 RIR</b>: falha real aqui custa muita fadiga articular e de sistema nervoso sem ganho proporcional."),
          ex("Puxada alta / graviton", "Costas", "Composto", "12", "1 RIR",
            "Puxada vertical. Recruta bíceps junto."),
          ex("Desenvolvimento", "Ombro", "Composto", "12", "1 RIR",
            "Deltoide anterior + tríceps."),
          ex("Remada baixa", "Costas", "Composto", "12", "1 RIR",
            "Puxada horizontal — complementa a puxada alta em ângulo diferente."),
          ex("Elevação lateral", "Ombro", "Isolado", "12", "Falha",
            "Deltoide medial — é o que dá largura de ombro. Isolado, então <b>falha real</b>."),
          ex("Rosca direta", "Bíceps", "Isolado", "12", "Falha"),
          ex("Tríceps francês", "Tríceps", "Isolado", "12", "Falha",
            "Braço acima da cabeça alonga a cabeça longa do tríceps."),
          ex("Abdominal na paralela", "Core", "Isolado", "12-15", "Falha")
        ],
        run: {
          title: "Corrida leve — pós-treino",
          body: "Ritmo conversável, distância curta a média. Sem cronômetro, sem esforço. Se der, espere <b>3h</b> depois da musculação; se não der, faça logo após — só mantenha leve de verdade.<br><br>Depois de treino de membro superior a corrida quase não compete com nada: as pernas chegam descansadas. Por isso os dois dias de corrida ficaram aqui e não depois de perna."
        },
        note: null
      },
      {
        key: "ter", kind: "lift", title: "Lower A",
        sub: "Quadríceps, panturrilha, core",
        exercises: [
          ex("Agachamento", "Quadríceps", "Composto", "12", "1 RIR",
            "Exercício mais técnico da semana — <b>1 RIR</b> também protege a execução, que degrada rápido perto da falha."),
          ex("Leg press", "Quadríceps", "Composto", "12", "1 RIR",
            "Carga alta com menos exigência de estabilização que o agachamento."),
          ex("Extensora", "Quadríceps", "Isolado", "12", "Falha"),
          ex("Flexora", "Posterior", "Isolado", "12", "Falha"),
          ex("Panturrilha em pé", "Panturrilha", "Isolado", "15", "Falha",
            "Joelho estendido → mais gastrocnêmio. Responde melhor a reps altas."),
          ex("Abdominal curto", "Core", "Isolado", "12-15", "Falha")
        ],
        run: null, note: null
      },
      {
        key: "qua", kind: "rest", title: "Descanso",
        sub: "Sem treino. Recuperação de verdade.",
        exercises: [], run: null,
        note: {
          title: "Por que descanso aqui",
          body: "O cardio virou pós-treino nas segundas e quintas, o que liberou este dia. Você tem 2 folgas por semana sem perder nenhuma série — o volume total é o mesmo.<br><br>Se quiser se mexer: caminhada ou mobilidade. Nada que gere fadiga."
        }
      },
      {
        key: "qui", kind: "lift", title: "Upper B",
        sub: "Peito, costas, ombro, braços — ênfase inclinada/unilateral",
        exercises: [
          ex("Supino inclinado (halteres)", "Peito", "Composto", "12", "1 RIR",
            "Ângulo diferente do supino de segunda — é assim que o peito recebe 2 estímulos distintos na semana."),
          ex("Remada com apoio no peito", "Costas", "Composto", "12", "1 RIR",
            "O apoio tira a lombar da equação, então você chega mais perto do limite das costas."),
          ex("Puxada unilateral", "Costas", "Composto", "12", "1 RIR",
            "Um lado por vez — expõe e corrige assimetrias."),
          ex("Crucifixo", "Peito", "Isolado", "12", "Falha"),
          ex("Face pull", "Ombro", "Isolado", "12", "Falha",
            "Deltoide posterior. Equilibra todo o volume de empurrar da semana — é saúde de ombro, não estética."),
          ex("Rosca scott", "Bíceps", "Isolado", "12", "Falha"),
          ex("Tríceps coice", "Tríceps", "Isolado", "12", "Falha"),
          ex("Prancha", "Core", "Isolado", "30-45s", "Falha")
        ],
        run: {
          title: "Corrida de qualidade — pós-treino",
          body: "10 min leve · <b>6 × 1 min forte</b> com 2 min leve entre cada · 5 min leve pra fechar.<br><br>Sessão mais intensa da semana. Se conseguir separar <b>3h+</b> da musculação, separe — o intervalado rende bem melhor com o corpo fresco.<br><br>Alternativa pra variar em outras semanas: ritmo médio contínuo, distância média a longa."
        },
        note: null
      },
      {
        key: "sex", kind: "lift", title: "Lower B",
        sub: "Posterior, glúteo, panturrilha, core",
        exercises: [
          ex("Stiff (terra romeno)", "Posterior", "Composto", "10", "1 RIR",
            "Seu treino não tinha nenhum movimento de dobrar o quadril — só agachar e estender. Era a maior lacuna."),
          ex("Afundo / passada", "Glúteo", "Composto", "10 /perna", "1 RIR",
            "Unilateral: pega glúteo e quadríceps e corrige diferença entre as pernas."),
          ex("Cadeira flexora", "Posterior", "Isolado", "12", "Falha",
            "Flexão de joelho — complementa o stiff, que trabalha o posterior pelo quadril."),
          ex("Elevação pélvica (hip thrust)", "Glúteo", "Isolado", "12", "Falha",
            "Melhor isolador de glúteo que existe. Serve pro shape e pra potência na corrida."),
          ex("Panturrilha sentado", "Panturrilha", "Isolado", "15", "Falha",
            "Joelho flexionado → sóleo, que a panturrilha em pé de terça não pega direito."),
          ex("Prancha lateral", "Core", "Isolado", "30-45s /lado", "Falha", "Oblíquos.")
        ],
        run: null, note: null
      },
      {
        key: "sab", kind: "run", title: "Corrida longa",
        sub: "Opcional — só se estiver recuperado",
        exercises: [],
        run: {
          title: "Corrida longa",
          body: "Ritmo leve, distância maior que a de segunda. É a única sessão do plano que dá pra cortar sem prejuízo nenhum."
        },
        note: {
          title: "Opcional de verdade",
          body: "<b>Corte quando:</b> as pernas ainda estiverem doloridas da sexta, o sono estiver ruim, ou as cargas tiverem caído na semana."
        }
      },
      {
        key: "dom", kind: "rest", title: "Descanso",
        sub: "Nada. Nem caminhada longa.",
        exercises: [], run: null,
        note: {
          title: "O dia que faz o resto funcionar",
          body: "Hipertrofia acontece na recuperação, não no treino.<br><br><b>A cada 6-8 semanas:</b> faça uma semana leve — mesmos exercícios, mas pare tudo a 2-3 reps da falha. Você volta mais forte."
        }
      }
    ]
  };
}

export function emptyPlan(name) {
  return {
    id: uid(),
    name: name || "Novo plano",
    createdAt: Date.now(),
    days: DAY_KEYS.map(key => ({
      key, kind: "rest", title: "Descanso", sub: "", exercises: [], run: null, note: null
    }))
  };
}

export function newExercise() {
  return { id: uid(), name: "", group: "Peito", type: "Composto", sets: 3, reps: "12", last: "1 RIR", why: "" };
}
