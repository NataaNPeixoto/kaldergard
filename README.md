# Kaldergard

Jogo de labirinto para TV LG (webOS), PC e celular. É um projeto de estudo sobre desenvolvimento para televisão: navegação por controle remoto, empacotamento do app e os limites do navegador embutido na TV.

![Menu do jogo, com o castelo e os lugares vencidos acesos](docs/menu.jpg)

## Tecnologias

| Tecnologia | Onde entra |
|---|---|
| HTML e CSS | Menus e layout responsivo, com Grid e Flexbox |
| JavaScript (ES2015) | Toda a lógica do jogo |
| Canvas 2D | Cenários, personagens e a luz da lanterna |
| Web Audio API | Sons gerados por código |
| Pointer Events | Toque no celular e ponteiro do Magic Remote |
| localStorage | Progresso, recordes e partida em andamento |
| webOS CLI | Empacotar o app (`.ipk`) e instalar na TV LG |

Sem framework, sem biblioteca e sem etapa de build.

## O jogo

A chama de Kaldergard sumiu e a fortaleza gelou. Você é aprendiz de acendedor e precisa trazê-la de volta. Na sua lanterna mora a Fagulha, uma chama viva, e cada força de luz ajuda de um jeito e atrai um perigo diferente.

![A galeria das estátuas, as masmorras e o jardim vivo, vistos pela luz da lanterna](docs/escuro.jpg)

| Lugar | Dificuldade | O que tem de especial |
|---|---|---|
| Ala dos aprendizes | Fácil | Corredores curtos, para aprender a usar a luz |
| Galeria das estátuas | Médio | As estátuas só andam quando você não está olhando |
| Masmorras | Difícil | O Carcereiro fareja quem apaga a luz |
| Cripta | Extremo | Corredores que parecem abertos, mas são parede |
| Jardim vivo | Pesadelo | As cercas se fecham atrás de você |

Cada labirinto é gerado na hora. Dá para jogar no escuro ou com tudo aceso:

![A cripta no modo com tudo aceso](docs/cripta.jpg)

## Como jogar

| | PC | Celular | TV |
|---|---|---|---|
| Andar | Setas ou W, A, S, D | Setas na tela, ou arrastar o dedo | Setas do controle |
| Trocar a luz | Enter ou espaço | Toque na Fagulha | OK |
| Usar magia | Segurar Enter ou espaço | Segurar a Fagulha | Segurar OK |
| Pausar | Esc ou P | Botão no canto de cima | Voltar |

O jogo reconhece o aparelho e já mostra as instruções certas. Com o Magic Remote, da LG, aparece um direcional na tela quando você usa o ponteiro.

Nos **Ajustes** dá para mudar a cor da roupa do aprendiz, desligar o som e ver os créditos.

![O jogo no celular: menu, partida e ajustes](docs/celular.jpg)

## Progresso

Lugares vencidos, recordes, ajustes e até a partida em andamento ficam guardados no próprio aparelho, com `localStorage`. Funciona no navegador e na TV. O progresso não passa de um aparelho para outro.

## O que explorei sobre apps de TV

- **O app é uma página web empacotada.** O `appinfo.json` descreve o app, e a ferramenta da LG junta tudo em um arquivo `.ipk`.
- **O controle remoto chega como teclado.** Setas são os códigos 37 a 40, OK é o 13 e o Voltar da LG é o 461. Não existe mouse para clicar, então o jogo cuida de qual botão está em foco.
- **A pessoa está longe da tela.** Na TV, toda a interface cresce junto com a resolução.
- **O navegador da TV não se atualiza.** O código usa só recursos do ES2015, e o CSS tem um layout de reserva para TVs que não conhecem Grid.
- **O app abre por `file://`.** Módulos ES costumam ser bloqueados nesse caso, por isso os arquivos são carregados com `<script>` comum, em ordem.

## Rodar no computador

Baixe o projeto e abra o `index.html` no navegador. Não precisa instalar nada.

## Instalar em uma TV LG

Na TV, instale o app **Developer Mode** pela loja, entre com uma conta LG e ligue o **Dev Mode Status**. Depois que ela reiniciar, abra o app de novo e ligue o **Key Server**.

No computador, na mesma rede e dentro da pasta do projeto, troque `IP_DA_TV` pelo endereço que aparece no Developer Mode:

```shell
npm install -g @webos-tools/cli

ares-setup-device -a tv -i "host=IP_DA_TV" -i "port=9922" -i "username=prisoner"
ares-novacom --device tv --getkey

ares-package --no-minify .
ares-install -d tv com.natan.kaldergard_1.3.1_all.ipk
ares-launch -d tv com.natan.kaldergard
```

O `--getkey` pede a passphrase que aparece na TV. Depois de instalado, o jogo fica na lista de apps e abre sem computador e sem internet.

## Estrutura

| Arquivo | O que tem |
|---|---|
| `js/regras.js` | Lugares, magias, cores da roupa e todos os números de dificuldade |
| `js/estado.js` | Aparelho, preferências, recordes e partida guardada |
| `js/labirinto.js` | Geração do labirinto e distâncias |
| `js/luz.js` | O que a lanterna alcança |
| `js/cenarios.js` | Pintura de cada lugar e dos objetos |
| `js/criaturas.js` | Fagulha, aprendiz, mariposas, estátuas e Carcereiro |
| `js/magias.js` | Giz, sino e fio de luz |
| `js/castelo.js` | Castelo do menu |
| `js/desenho.js` | Montagem de cada quadro |
| `js/som.js` | Sons gerados por código |
| `js/telas.js` | Menus, ajustes, avisos e barra do topo |
| `js/instrucoes.js` | Instruções de cada aparelho |
| `js/controles.js` | Teclado, controle remoto e toque |
| `js/jogo.js` | Regras da partida e laço principal |
| `appinfo.json` | Manifesto que a TV lê |

## Por dentro

- **Labirinto:** busca em profundidade com volta, a partir de uma semente. Alguns becos são abertos para criar mais de um caminho.
- **Caminhos:** busca em largura, usada pelo Carcereiro, pelo fio de luz e para garantir que o jardim nunca prenda o jogador.
- **Luz:** raios lançados até os cantos das paredes próximas formam a área iluminada.
- **Velocidade na TV:** o chip da TV é bem mais fraco que o de um celular. O cenário é pintado uma vez por quadro, a escuridão é feita numa imagem pequena e ampliada por cima, e o canvas usa 1280 pontos de largura. Se ainda faltar velocidade, o jogo diminui a resolução sozinho.
- **Imagens e sons:** o cenário é desenhado em Canvas e os sons saem do Web Audio. O jogo não carrega nenhuma imagem nem áudio pronto.

## Créditos

Criado por [Natan Peixoto](https://github.com/NataaNPeixoto).

## Licença das fontes

Grenze e Grenze Gotisch, sob a SIL Open Font License. O texto está em `css/LICENCA-FONTES.txt`.
