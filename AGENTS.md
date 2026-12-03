# Cozinha Fofinha — instruções para o Codex

Jogo infantil de cozinha (3 a 7 anos), em HTML, CSS e JavaScript puros: sem build, sem dependências e sem framework.
Responda e escreva os textos do jogo em português do Brasil.

## Como rodar

Abra `index.html` com qualquer servidor estático (ex.: `python -m http.server`).
O site é publicado pelo GitHub Pages a partir da branch `main`, na raiz.

## Arquivos

- `index.html`: as 7 camadas 2D, de trás para a frente: `ceu`, `parede`, `cliente`, `moveis`, `objetos`, `efeitos` e `interface`.
- `arte.js`: toda a arte em SVG (cenário, ingredientes, recipientes, pratos e clientes). Cada figura é um pedaço separado que pode se mexer.
- `receitas.js`: as receitas (3 ou 4 ingredientes + recipiente + prato), as `FASES` (pratos de cada fase, quantos clientes e quantos ingredientes de enfeite na despensa) e a lista de clientes.
- `img/`: a arte em WebP, gerada no PC do Ranieri com `arte_ia/gerar.py` (ComfyUI + Flux Schnell na placa de vídeo, fundo recortado com rembg). Para uma peça nova, acrescente o prompt em `PECAS` e rode o script.
- `android/`: casca Android (WebView, sem internet e sem anúncios). `gradlew assembleDebug` copia o jogo para dentro do app.
- `jogo.js`: a lógica. `CENA`, no topo, tem a posição de cada objeto numa tela de 360 x 640: `[x, y, largura, altura]`.
- `estilo.css`: o visual e as animações (piscar, balançar, respirar, entrar, sair, vapor, brilhos, corações, confete).
- `vozes/`: as falas com voz de criança em MP3. Para mudar ou criar falas, edite `vozes/gerar.py` e rode `python vozes/gerar.py` (precisa de `pip install edge-tts`).

## Como o jogo funciona

O estado vai de `ingredientes` para `mexer`, `servir` e `comendo`:
1. O bichinho pede um prato (balão com os 3 ingredientes).
2. A criança arrasta ou toca nos ingredientes da despensa. O errado volta para o lugar.
3. Esfrega ou toca no recipiente para mexer, até encher o anel.
4. Arrasta o prato pronto até o bichinho, que come, solta corações e vai embora. Aí chega o próximo.
5. Quando atende todos os clientes da fase, ganha de 1 a 3 estrelas (3 sem nenhum erro) e passa para a próxima. A fase atual fica guardada no `localStorage` (`cozinha-fase`). A última fase se repete como modo festa.

## Regras

- Público infantil: nada de anúncios, compras, moedas, links externos, chat ou coleta de dados.
- Pouco texto: a criança entende pelas figuras e pela voz.
- Não use personagens ou marcas de terceiros (por exemplo Snoopy, Hello Kitty ou marcas de eletrodomésticos).
- Alvos de toque grandes. Tudo deve funcionar tocando (sem arrastar) e pelo teclado.
- Respeite `prefers-reduced-motion`.
- Ao adicionar um objeto: desenhe o SVG em `arte.js`, ponha a posição em `CENA` e crie com `criar('<camada>', 'classe', html, CENA.objeto)`.

## Área dos pais
Botão 👪 Pais na abertura, atrás de uma conta de multiplicar. Lá ficam música, sons, limite de tempo por dia (tela 'Hora de descansar') e recomeçar da fase 1. Compras, links externos e configurações sempre atrás dessa porta.


## Lavar a louça
No fim de cada fase (`lavarLouca` em jogo.js): ligar a torneira, esfregar com a esponja, levar o prato na água, fechar a torneira (ensina a economizar água) e pôr no escorredor. Posições em `PIA`.

## Ingredientes e panela
Cada ingrediente pode ir várias vezes até `CHEIO` porções (receitas.js). `QUEDA` diz como cai: derrama (leite, farinha: a caixa vira e escorre), quebra (ovo), picado (pedacinhos coloridos) ou inteiro. O bichinho pede o que falta pelo nome (vozes `pega-*` e `agora-*`). A colher segue o dedo dentro da boca da panela (`moverColher`).

## Compra única
`GRATIS` = 4 fases livres. O resto libera com o produto `cozinha_completa` da Google Play (android/.../Loja.java, Billing 9.1.0), sempre atrás da porta dos pais. O jogo recebe `lojaEstado(true|false)`. No site não há compra.

## Álbum de figurinhas
`FIGURINHAS` em jogo.js (pratos, ingredientes e amigos). Cada fase dá 1 pacotinho (2 com 3 estrelas); o pacote traz 3 figurinhas e prefere as que faltam (`sortearFigurinhas`). Botão 📒 Álbum na abertura. Pacotes só se ganham jogando, nunca se vendem (ECA Digital proíbe caixa de recompensa paga). Salvo em `cozinha-album` e `cozinha-pacotes`.
