/* Planos prontos.
   Cada um resolve uma situação diferente e traz o porquê junto — o texto
   em `about` é o que aparece antes de você adicionar o plano. */

import { uid } from "./util.js";
import { defaultPlan } from "./data.js";

const ex = (name, group, type, reps, last, why = "", sets = 3) =>
  ({ id: uid(), name, group, type, sets, reps, last, why });

const day = (key, o) => Object.assign({
  key, kind: "rest", title: "Descanso", sub: "", exercises: [], run: null, note: null
}, o);

/* ------------------------------------------------------------------ */

function meiaMaratona() {
  return {
    id: uid(), createdAt: Date.now(),
    name: "Meia maratona — corrida em foco",
    tagline: "4 corridas + 2 forças curtas",
    accent: "#4EA8FF",
    days: [
      day("seg", {
        kind: "run", title: "Fácil", sub: "40-50 min conversáveis",
        run: {
          title: "Corrida fácil",
          body: "Ritmo em que você consegue falar frases inteiras. Se está ofegante, está rápido demais.<br><br>É a corrida mais importante do plano e a que quase todo mundo faz errado: Seiler mostrou que corredor recreativo tende a fazer o dia leve 15-30% rápido demais, e aí não é leve nem forte — é o pior dos dois mundos."
        }
      }),
      day("ter", {
        kind: "lift", title: "Força A", sub: "Pesada e curta — quadril e joelho",
        exercises: [
          ex("Agachamento", "Quadríceps", "Composto", "4-6", "2 RIR",
            "Reps baixas e carga alta. Aqui não se busca hipertrofia: força e taxa de desenvolvimento de força é o que melhora economia de corrida. No estudo norueguês do 4×4 agachamento, a economia melhorou ~5% e o tempo até a exaustão subiu 21%.", 4),
          ex("Stiff (terra romeno)", "Posterior", "Composto", "6", "2 RIR",
            "Posterior de coxa forte é o seguro contra lesão de isquiotibiais em corredor.", 3),
          ex("Panturrilha em pé unilateral", "Panturrilha", "Isolado", "8-10", "1 RIR",
            "Uma perna por vez. A panturrilha absorve muita carga a cada passada e é onde mais aparece assimetria.", 3),
          ex("Prancha", "Core", "Isolado", "40-60s", "Livre",
            "Core aqui é estabilidade, não estética: segura a pelve quando o passo cansa.", 3)
        ]
      }),
      day("qua", {
        kind: "run", title: "Qualidade", sub: "O único dia forte da semana",
        run: {
          title: "Intervalado",
          body: "10 min de aquecimento leve · <b>6 × 3 min forte</b> com 2 min de trote entre cada · 10 min leve pra fechar.<br><br>Forte = ritmo que você aguentaria por uns 20-30 min numa prova, não tiro máximo.<br><br>Alternativa a cada 2-3 semanas: <b>20 min contínuos</b> em ritmo de limiar."
        }
      }),
      day("qui", {
        kind: "lift", title: "Força B", sub: "Unilateral e posterior",
        exercises: [
          ex("Afundo / passada", "Glúteo", "Composto", "6-8 /perna", "2 RIR",
            "Corrida é um exercício unilateral. Treinar uma perna por vez expõe e corrige a diferença entre elas.", 3),
          ex("Elevação pélvica (hip thrust)", "Glúteo", "Isolado", "8-10", "1 RIR",
            "Glúteo é o motor da extensão de quadril — é o que empurra você pra frente.", 3),
          ex("Cadeira flexora", "Posterior", "Isolado", "10", "Falha",
            "Complementa o stiff: aqui o posterior trabalha dobrando o joelho.", 3),
          ex("Panturrilha sentado", "Panturrilha", "Isolado", "12-15", "Falha",
            "Joelho dobrado pega o sóleo, que é o músculo que mais sofre em corrida longa.", 3),
          ex("Prancha lateral", "Core", "Isolado", "30-45s /lado", "Livre", "", 2)
        ]
      }),
      day("sex", {
        kind: "run", title: "Regenerativo", sub: "Curto e leve, ou folga",
        run: {
          title: "Trote regenerativo (opcional)",
          body: "20-30 min bem leves, só pra circular sangue. Se as pernas estiverem pesadas pro longão de amanhã, <b>não corra</b> — descanse."
        },
        note: {
          title: "Sexta é o amortecedor",
          body: "Esse é o dia que você corta primeiro quando a semana apertou. Ele existe pra chegar inteiro no sábado."
        }
      }),
      day("sab", {
        kind: "run", title: "Longão", sub: "O treino que decide a prova",
        run: {
          title: "Corrida longa",
          body: "Ritmo fácil do começo ao fim. Suba a distância no máximo <b>10% por semana</b>.<br><br>Não precisa chegar aos 21 km treinando: <b>16 a 19 km</b> já bastam — algo entre 75% e 90% da distância da prova. O resto a largada te dá."
        }
      }),
      day("dom", {
        title: "Descanso", sub: "Sem corrida, sem academia.",
        note: {
          title: "O longão só vira ganho aqui",
          body: "Adaptação acontece na recuperação. Caminhada e alongamento leve, se quiser — nada que gere fadiga."
        }
      })
    ],
    about: "Quatro corridas por semana em distribuição 80/20: três fáceis e só uma forte (quarta). O longão de sábado é o pilar e sobe no máximo 10% por semana, parando entre 16 e 19 km — não precisa correr 21 km no treino.<br><br>A musculação cai pra duas sessões, pesadas e curtas: duas por semana é a dose mínima que a literatura mostra melhorar economia de corrida, e reps baixas com carga alta rendem mais que séries longas nesse objetivo. Elas ficam em terça e quinta, longe do longão."
  };
}

/* ------------------------------------------------------------------ */

function powerbuilding() {
  return {
    id: uid(), createdAt: Date.now(),
    name: "Powerbuilding — força em foco",
    tagline: "4 musculações + 2 corridas leves",
    accent: "#B47CFF",
    days: [
      day("seg", {
        kind: "lift", title: "Lower pesado", sub: "Agachamento e cadeia posterior",
        exercises: [
          ex("Agachamento", "Quadríceps", "Composto", "5", "1 RIR",
            "O dia começa pelo movimento que exige mais técnica, com você inteiro.", 4),
          ex("Stiff (terra romeno)", "Posterior", "Composto", "6-8", "1 RIR", "", 3),
          ex("Leg press", "Quadríceps", "Composto", "10", "1 RIR",
            "Volume de quadríceps sem cobrar mais da lombar, que já levou agachamento e stiff.", 3),
          ex("Panturrilha em pé", "Panturrilha", "Isolado", "12-15", "Falha", "", 4),
          ex("Abdominal na paralela", "Core", "Isolado", "12-15", "Falha", "", 3)
        ]
      }),
      day("ter", {
        kind: "lift", title: "Upper pesado", sub: "Empurrar e puxar horizontal",
        exercises: [
          ex("Supino reto", "Peito", "Composto", "5", "1 RIR", "", 4),
          ex("Remada curvada", "Costas", "Composto", "6-8", "1 RIR",
            "Puxada horizontal pesada. Equilibra o volume de supino da semana.", 4),
          ex("Desenvolvimento militar", "Ombro", "Composto", "6-8", "1 RIR", "", 3),
          ex("Puxada alta / barra fixa", "Costas", "Composto", "8-10", "1 RIR", "", 3),
          ex("Face pull", "Ombro", "Isolado", "15", "Falha",
            "Deltoide posterior e rotadores. Numa semana com 7 séries de empurrar pesado, isso é o que segura o ombro saudável.", 3)
        ]
      }),
      day("qua", {
        kind: "run", title: "Base aeróbica", sub: "Fácil e curta, de propósito",
        run: {
          title: "Corrida leve — 30 a 40 min",
          body: "Ritmo conversável, nada além disso.<br><br>A interferência entre correr e ganhar força é mediada muito mais pelo <b>volume</b> de endurance do que pela intensidade. Então aqui o cardio é curto e fácil: dá base aeróbica e ajuda a recuperar, sem competir com a barra.<br><br>Fica na quarta porque é o dia mais longe das duas sessões de perna."
        }
      }),
      day("qui", {
        kind: "lift", title: "Lower volume", sub: "Glúteo, posterior, unilateral",
        exercises: [
          ex("Elevação pélvica (hip thrust)", "Glúteo", "Isolado", "10-12", "1 RIR", "", 4),
          ex("Afundo / passada", "Glúteo", "Composto", "10 /perna", "1 RIR", "", 3),
          ex("Cadeira flexora", "Posterior", "Isolado", "12", "Falha", "", 3),
          ex("Cadeira extensora", "Quadríceps", "Isolado", "12-15", "Falha", "", 3),
          ex("Panturrilha sentado", "Panturrilha", "Isolado", "15", "Falha", "", 4)
        ]
      }),
      day("sex", {
        kind: "lift", title: "Upper volume", sub: "Ângulos novos e braços",
        exercises: [
          ex("Supino inclinado (halteres)", "Peito", "Composto", "10-12", "1 RIR", "", 4),
          ex("Remada com apoio no peito", "Costas", "Composto", "10-12", "1 RIR", "", 4),
          ex("Elevação lateral", "Ombro", "Isolado", "12-15", "Falha",
            "É o que dá largura de ombro. Isolado e leve: pode ir na falha sem custo.", 4),
          ex("Rosca direta", "Bíceps", "Isolado", "10-12", "Falha", "", 3),
          ex("Tríceps na polia", "Tríceps", "Isolado", "12", "Falha", "", 3),
          ex("Prancha", "Core", "Isolado", "45-60s", "Livre", "", 3)
        ]
      }),
      day("sab", {
        kind: "run", title: "Fácil", sub: "Opcional — 30 a 45 min",
        run: {
          title: "Corrida leve (opcional)",
          body: "Se a semana foi pesada na barra, troque por caminhada ou pule. É a sessão mais descartável do plano."
        }
      }),
      day("dom", {
        title: "Descanso", sub: "Nada.",
        note: {
          title: "Quatro sessões pesadas cobram o preço",
          body: "<b>A cada 4 a 8 semanas</b>, troque uma semana inteira pelo plano <b>Semana leve</b>. Não é opcional quando o volume é esse: é assim que você continua subindo carga em vez de estagnar."
        }
      })
    ],
    about: "Quatro musculações organizadas em pesado/volume: segunda e terça com reps baixas nos compostos, quinta e sexta com mais repetições e ângulos diferentes.<br><br>O cardio existe, mas é deliberadamente curto e fácil. A pesquisa sobre interferência aponta o volume de endurance — não a intensidade — como o principal fator que atrapalha o ganho de força, e o efeito praticamente some quando as sessões ficam em dias ou horários separados. Por isso as duas corridas são leves, de 30 a 45 min, e caem longe dos dias de perna."
  };
}

/* ------------------------------------------------------------------ */

function hyrox() {
  return {
    id: uid(), createdAt: Date.now(),
    name: "Hyrox — condicionamento",
    tagline: "Correr cansado é a habilidade",
    accent: "#FFC24E",
    days: [
      day("seg", {
        kind: "lift", title: "Força base", sub: "Pesado, o alicerce de tudo",
        exercises: [
          ex("Agachamento", "Quadríceps", "Composto", "5", "2 RIR",
            "Trenó, lunge com peso e wall ball são todos agachamento disfarçado. Quanto mais forte aqui, mais barato sai cada estação.", 4),
          ex("Levantamento terra", "Posterior", "Composto", "5", "2 RIR", "", 3),
          ex("Desenvolvimento", "Ombro", "Composto", "6-8", "1 RIR", "", 3),
          ex("Remada curvada", "Costas", "Composto", "8", "1 RIR", "", 3),
          ex("Farmer's walk", "Corpo todo", "Composto", "40 m", "Livre",
            "Pegada e tronco. Aparece literalmente na prova e é o que segura sua postura quando tudo já dói.", 3)
        ]
      }),
      day("ter", {
        kind: "run", title: "Intervalado", sub: "No ritmo de prova",
        run: {
          title: "Tiros de 800 m",
          body: "10 min de aquecimento · <b>6 × 800 m</b> no ritmo que você quer sustentar na prova, com 90 s de trote entre cada · 10 min leve.<br><br>A prova são 8 km partidos em 8 blocos de 1 km. Treinar exatamente esse pedaço ensina o corpo qual é o ritmo certo — que na Hyrox é quase sempre mais lento do que o ego quer."
        }
      }),
      day("qua", {
        kind: "lift", title: "Corrida comprometida", sub: "A sessão específica da semana",
        exercises: [
          ex("Trenó (empurrar)", "Corpo todo", "Composto", "25 m", "Livre",
            "Comece pesado: é a estação que mais quebra gente na prova.", 4),
          ex("Wall ball", "Corpo todo", "Composto", "20", "Livre", "", 4),
          ex("Afundo com sandbag", "Glúteo", "Composto", "20 m", "Livre", "", 4),
          ex("Burpee salto à frente", "Corpo todo", "Composto", "15", "Livre", "", 4)
        ],
        run: {
          title: "Como montar o circuito",
          body: "<b>4 rounds</b>, sem parar entre eles: <b>400 m de corrida</b> → uma estação da lista acima → próximo round com a estação seguinte.<br><br>Cada série marcada aqui em cima é um round. É o treino que mais se parece com o dia da prova: você aprende a correr com a frequência cardíaca já lá em cima e as pernas ardendo."
        }
      }),
      day("qui", {
        title: "Descanso", sub: "Mobilidade e nada mais.",
        note: {
          title: "Quarta cobra caro",
          body: "Sessão comprometida gera muita fadiga central. Se você emendar, quinta e sexta viram treino ruim."
        }
      }),
      day("sex", {
        kind: "lift", title: "Força-resistência", sub: "Menos carga, mais tempo debaixo dela",
        exercises: [
          ex("Ski erg", "Corpo todo", "Composto", "500 m", "Livre",
            "Primeira estação da prova. Vale treinar o ritmo aqui pra não estourar logo na largada.", 3),
          ex("Remo (remoergômetro)", "Costas", "Composto", "500 m", "Livre", "", 3),
          ex("Trenó (puxar)", "Costas", "Composto", "25 m", "Livre", "", 4),
          ex("Levantamento terra alto / sumô", "Posterior", "Composto", "12-15", "1 RIR", "", 3),
          ex("Prancha", "Core", "Isolado", "60s", "Livre", "", 3)
        ]
      }),
      day("sab", {
        kind: "run", title: "Longa fácil", sub: "60 a 75 min",
        run: {
          title: "Corrida longa",
          body: "Ritmo conversável. Isso é o motor aeróbico que faz você se recuperar entre as estações — a parte que quase todo mundo que vem da academia ignora."
        }
      }),
      day("dom", { title: "Descanso", sub: "Folga completa." })
    ],
    about: "Hyrox são 8 km de corrida partidos em 8 blocos, cada um seguido de uma estação de força. Quem treina as duas coisas separadas chega na prova e descobre que não sabe correr cansado.<br><br>Por isso a semana tem três frentes: força pesada na segunda (trenó, lunge e wall ball são agachamento disfarçado), tiros de 800 m na terça no ritmo real de prova, e na quarta a sessão que junta as duas — corrida comprometida, alternando 400 m com uma estação. Depois de 4 a 6 semanas a força pesada vai cedendo espaço pra força-resistência, que é a de sexta."
  };
}

/* ------------------------------------------------------------------ */

function tresDias() {
  return {
    id: uid(), createdAt: Date.now(),
    name: "Semana curta — 3 dias",
    tagline: "Pra semana cheia ou viagem",
    accent: "#3DDC97",
    days: [
      day("seg", {
        kind: "lift", title: "Corpo inteiro A", sub: "Agachar, empurrar, puxar",
        exercises: [
          ex("Agachamento", "Quadríceps", "Composto", "8", "1 RIR", "", 3),
          ex("Supino reto", "Peito", "Composto", "8-10", "1 RIR", "", 3),
          ex("Remada curvada", "Costas", "Composto", "10", "1 RIR", "", 3),
          ex("Elevação lateral", "Ombro", "Isolado", "12-15", "Falha", "", 3),
          ex("Prancha", "Core", "Isolado", "45s", "Livre", "", 3)
        ]
      }),
      day("ter", {
        kind: "run", title: "Fácil", sub: "30 min — opcional",
        run: {
          title: "Corrida leve (opcional)",
          body: "Se o dia apertou, uma caminhada rápida de 20 min já mantém o hábito de pé."
        }
      }),
      day("qua", {
        kind: "lift", title: "Corpo inteiro B", sub: "Dobrar o quadril, vertical",
        exercises: [
          ex("Stiff (terra romeno)", "Posterior", "Composto", "8", "1 RIR", "", 3),
          ex("Desenvolvimento", "Ombro", "Composto", "8-10", "1 RIR", "", 3),
          ex("Puxada alta / graviton", "Costas", "Composto", "10", "1 RIR", "", 3),
          ex("Afundo / passada", "Glúteo", "Composto", "10 /perna", "1 RIR", "", 3),
          ex("Rosca direta", "Bíceps", "Isolado", "12", "Falha", "", 2)
        ]
      }),
      day("qui", { title: "Descanso", sub: "Folga." }),
      day("sex", {
        kind: "lift", title: "Corpo inteiro C", sub: "Máquinas e o que faltou",
        exercises: [
          ex("Leg press", "Quadríceps", "Composto", "12", "1 RIR", "", 3),
          ex("Supino inclinado (halteres)", "Peito", "Composto", "10-12", "1 RIR", "", 3),
          ex("Remada baixa", "Costas", "Composto", "12", "1 RIR", "", 3),
          ex("Panturrilha em pé", "Panturrilha", "Isolado", "15", "Falha", "", 3),
          ex("Tríceps na polia", "Tríceps", "Isolado", "12", "Falha", "", 2)
        ]
      }),
      day("sab", {
        kind: "run", title: "Longa fácil", sub: "40 a 60 min — opcional",
        run: {
          title: "Corrida longa (opcional)",
          body: "A única corrida que vale proteger se a semana só permitir uma."
        }
      }),
      day("dom", { title: "Descanso", sub: "Folga completa." })
    ],
    about: "Três idas à academia, corpo inteiro em cada uma. Quando o volume semanal total é o mesmo, meta-análises não acham diferença relevante de hipertrofia entre treinar dividido ou corpo inteiro — o que manda é o volume, não o formato.<br><br>Ou seja: numa semana de viagem, prova ou trabalho pesado, isso aqui não é \"treino pela metade\". É o mesmo estímulo reorganizado pra caber em três dias, com cada grupo pegando 2 a 3 estímulos por semana."
  };
}

/* ------------------------------------------------------------------ */

function deload() {
  return {
    id: uid(), createdAt: Date.now(),
    name: "Semana leve — deload",
    tagline: "A cada 4 a 8 semanas",
    accent: "#8A94A6",
    days: [
      day("seg", {
        kind: "lift", title: "Upper leve", sub: "Metade das séries, longe da falha",
        exercises: [
          ex("Supino reto (máquina)", "Peito", "Composto", "10", "2 RIR",
            "Mesma carga de sempre, metade das séries, e você para quando ainda sobram 3 repetições. A ideia é manter o padrão de movimento, não cansar.", 2),
          ex("Puxada alta / graviton", "Costas", "Composto", "10", "2 RIR", "", 2),
          ex("Desenvolvimento", "Ombro", "Composto", "10", "2 RIR", "", 2),
          ex("Elevação lateral", "Ombro", "Isolado", "12", "2 RIR", "", 2)
        ]
      }),
      day("ter", {
        kind: "lift", title: "Lower leve", sub: "Sem chegar perto do limite",
        exercises: [
          ex("Agachamento", "Quadríceps", "Composto", "8", "2 RIR", "", 2),
          ex("Cadeira flexora", "Posterior", "Isolado", "12", "2 RIR", "", 2),
          ex("Panturrilha em pé", "Panturrilha", "Isolado", "15", "2 RIR", "", 2)
        ]
      }),
      day("qua", { title: "Descanso", sub: "Folga." }),
      day("qui", {
        kind: "lift", title: "Upper leve", sub: "Igual segunda, sem heroísmo",
        exercises: [
          ex("Supino inclinado (halteres)", "Peito", "Composto", "10", "2 RIR", "", 2),
          ex("Remada baixa", "Costas", "Composto", "10", "2 RIR", "", 2),
          ex("Face pull", "Ombro", "Isolado", "15", "2 RIR", "", 2),
          ex("Rosca direta", "Bíceps", "Isolado", "12", "2 RIR", "", 2)
        ]
      }),
      day("sex", {
        title: "Descanso", sub: "Caminhada, se quiser.",
        note: {
          title: "Resistir à vontade de treinar",
          body: "Se no meio da semana bater a sensação de que está fácil demais, é sinal de que está funcionando."
        }
      }),
      day("sab", {
        kind: "run", title: "Fácil", sub: "20 a 30 min bem leves",
        run: {
          title: "Trote leve",
          body: "Curto e conversável. Nada de tiro, nada de longão."
        }
      }),
      day("dom", {
        title: "Descanso", sub: "Folga completa.",
        note: {
          title: "Semana que vem",
          body: "Volte ao seu plano normal com a <b>mesma carga</b> de antes do deload — não recomece mais leve. É comum bater recorde na primeira semana de volta."
        }
      })
    ],
    about: "Mesmos movimentos, metade das séries, sempre com 2 a 3 repetições sobrando. Corrida só leve e curta.<br><br>Deload é prescrito tipicamente a cada 4 a 6 semanas, por 5 a 7 dias, reduzindo volume ou intensidade. Serve pra dissipar a fadiga acumulada e chegar pronto pro bloco seguinte — em vez de estacionar carga por dois meses sem entender por quê.<br><br>Use quando: as cargas caírem duas semanas seguidas, o sono piorar, ou alguma articulação começar a reclamar."
  };
}

/* ------------------------------------------------------------------ */

function hibridoBase() {
  const p = defaultPlan();
  p.tagline = "Hipertrofia 2×/sem + 2 corridas";
  p.accent = "#FF5B2E";
  p.about = "O plano que veio no app: quatro dias de musculação em upper/lower, cada grupo muscular estimulado duas vezes por semana, e as corridas encaixadas depois do treino de membro superior — assim as pernas chegam descansadas nelas.<br><br>É o meio-termo: dá pra ganhar músculo e manter corrida ao mesmo tempo, sem que nenhum dos dois domine a semana.";
  return p;
}

/* ------------------------------------------------------------------ */

export const TEMPLATES = [
  { key: "hibrido", build: hibridoBase, level: "Equilibrado" },
  { key: "meia", build: meiaMaratona, level: "Corrida" },
  { key: "power", build: powerbuilding, level: "Força" },
  { key: "hyrox", build: hyrox, level: "Condicionamento" },
  { key: "tres", build: tresDias, level: "Tempo curto" },
  { key: "deload", build: deload, level: "Recuperação" }
].map(t => {
  const preview = t.build();
  return {
    ...t,
    name: preview.name,
    tagline: preview.tagline,
    accent: preview.accent,
    about: preview.about,
    days: planSummary(preview),
    week: preview.days.map(d => ({
      key: d.key, kind: d.kind, title: d.title,
      count: d.exercises.length, hasRun: !!d.run
    }))
  };
});

/** "4 força · 3 corridas" — contado do plano, nunca escrito à mão */
export function planSummary(plan) {
  const lift = plan.days.filter(d => d.kind === "lift").length;
  const run = plan.days.filter(d => d.run || d.kind === "run").length;
  const p = (n, s, pl) => n + " " + (n === 1 ? s : pl);
  return [lift ? p(lift, "força", "força") : "", run ? p(run, "corrida", "corridas") : ""]
    .filter(Boolean).join(" · ") || "sem treinos";
}
