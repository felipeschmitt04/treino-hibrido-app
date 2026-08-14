# Treino Híbrido — como colocar no celular

Não existe `.apk` aqui porque compilar um app Android exige o Android SDK,
que não está disponível neste ambiente. Este é um **PWA**: instala na tela
inicial com ícone próprio, abre em tela cheia sem barra do navegador e
funciona offline. Na prática você não vai notar diferença de um app nativo.

## Opção 1 — GitHub Pages (recomendado, grátis, 5 min)

1. Crie um repositório novo no GitHub (pode ser público).
2. Suba estes arquivos na raiz do repositório:
   `index.html`, `manifest.json`, `sw.js` e a pasta `icons/`.
3. No repositório: **Settings → Pages → Source: Deploy from a branch →
   Branch: main / (root)** → Save.
4. Aguarde ~1 min. A URL fica `https://SEU-USUARIO.github.io/NOME-DO-REPO/`.
5. Abra essa URL no Chrome do Android → menu ⋮ → **Adicionar à tela inicial**
   (ou toque no botão "Instalar" que aparece no topo do app).

O HTTPS do GitHub Pages é o que libera o service worker, e é ele que faz o
app funcionar sem internet depois da primeira abertura.

## Opção 2 — Netlify Drop (mais rápido, sem conta no começo)

1. Acesse `app.netlify.com/drop`.
2. Arraste a pasta inteira (com `index.html` na raiz dela).
3. Copie a URL gerada e abra no Chrome do Android → Adicionar à tela inicial.

## Opção 3 — só o arquivo, sem hospedar

Salve `index.html` no celular e abra pelo gerenciador de arquivos.
Funciona, mas **sem** service worker: não instala como app de verdade e
depende do arquivo estar lá. Serve pra testar.

## Quer o .apk de verdade depois?

Com a URL da Opção 1 ou 2 em mãos, o **PWABuilder** (pwabuilder.com) empacota
um PWA hospedado num `.apk` assinado, de graça, sem você escrever código.
Cole a URL, ele valida o manifest e gera o pacote Android para download.

## O que o app guarda

- **Séries marcadas** — zeram sozinhas toda segunda-feira.
- **Carga de cada exercício** — essas ficam salvas indefinidamente, pra você
  saber onde parou na semana anterior.

Tudo fica no `localStorage` do próprio celular. Nada sai do aparelho, não tem
servidor nem conta. Limpar os dados do navegador apaga o histórico.
