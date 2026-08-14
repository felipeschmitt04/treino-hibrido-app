# Treino Híbrido

App de treino que roda no celular: plano editável, registro de treinos e
corridas, histórico e gráficos. Tudo offline, sem conta e sem servidor.

## O que tem

- **Hoje** — o treino do dia. Marca série, digita carga, cronômetro de
  descanso começa sozinho. No fim, "Finalizar treino" grava tudo no histórico.
- **Histórico** — calendário das últimas 52 semanas (quanto mais forte a cor,
  mais pesado foi o dia) e a lista de tudo que já foi registrado.
- **Progresso** — volume por semana, evolução de carga por exercício,
  distância e pace das corridas, séries por grupo muscular.
- **Planos** — vários planos independentes. Dá pra criar, duplicar, editar
  cada dia e cada exercício (nome, grupo, séries, reps, esforço da última série).

Corridas são registradas na mão: distância + tempo, e o pace sai calculado.

## Planos prontos

Seis, cada um pra uma situação. Antes de adicionar, o app mostra o raciocínio
por trás — por que a semana tem aquele formato.

| Plano | Pra quando |
|---|---|
| **Híbrido — hipertrofia 2×/sem** | O equilíbrio: ganhar músculo sem largar a corrida |
| **Meia maratona — corrida em foco** | Prova marcada; a musculação vira suporte |
| **Powerbuilding — força em foco** | A barra manda; cardio só como base aeróbica |
| **Hyrox — condicionamento** | Prova de corrida + estações; treina correr cansado |
| **Semana curta — 3 dias** | Viagem ou semana cheia, sem perder o estímulo |
| **Semana leve — deload** | A cada 4-8 semanas, pra dissipar fadiga |

Eles foram montados em cima de coisas bem estabelecidas: distribuição 80/20 de
intensidade na corrida, duas sessões de força por semana como dose mínima pra
melhorar economia de corrida, volume (não intensidade) de endurance como
principal mediador da interferência com ganho de força, equivalência entre
treino dividido e corpo inteiro quando o volume semanal é igual, e deload a
cada 4 a 8 semanas.

## Onde ficam os dados

No `localStorage` do próprio aparelho. Nada sai dele. Isso também significa que
**limpar os dados do app apaga tudo** — em Ajustes (engrenagem) tem
*Exportar*, que salva um `.json` com planos, histórico e cargas. Vale fazer de
vez em quando; *Importar* devolve tudo.

As cargas da versão anterior do app são migradas sozinhas na primeira abertura.

## Rodar no computador

Precisa de um servidor local — os arquivos usam módulos ES, que não funcionam
abrindo o `index.html` direto pelo `file://`.

```bash
python3 -m http.server 4173
```

Depois abra `http://localhost:4173`.

## Gerar o APK de novo

1. Suba os arquivos atualizados para o GitHub Pages:

```bash
git add -A && git commit -m "atualiza app" && git push
```

2. Em `pwabuilder.com`, cole a URL
   `https://felipeschmitt04.github.io/treino-hibrido-app/`, escolha
   **Google Play → Generate Package** e baixe o zip. O `Treino.apk` de dentro
   dele instala direto no Android (é preciso permitir "fontes desconhecidas").

O `signing.keystore` e a senha vieram no primeiro pacote e estão em
`apk-android/`. Só importam se um dia você quiser publicar na Play Store com a
mesma identidade — para uso pessoal, pode ignorar.

## Arquivos

```
index.html        casca da página
styles.css        design system (tema escuro e claro)
sw.js             service worker — é o que faz funcionar offline
js/app.js         boot, roteador e barra superior
js/store.js       estado, persistência, migração e estatísticas
js/data.js        plano padrão
js/plan-library.js os seis planos prontos e a fundamentação de cada um
js/voice.js       os textos do app num lugar só, fácil de afinar
js/util.js        datas, formatação
js/ui.js          ícones, bottom sheet, toast
js/charts.js      gráficos em SVG, sem biblioteca
js/timer.js       cronômetro de descanso
js/screen-*.js    uma tela cada
```

Os ícones em `icons/` saem de `tools-make-icons.py` — Python puro, sem nenhuma
dependência. Rode `python3 tools-make-icons.py` se quiser mexer na marca; ele
grava os PNGs em `out/`, é só copiar pra `icons/`.
