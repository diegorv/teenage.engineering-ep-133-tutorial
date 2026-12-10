# Gaps do teenage-ep-133-guidebook — revisão de todo o material

Fontes revisadas: mirror oficial OS 2.6 (todas as 21 páginas), cheatsheet do Joey Harrington, HTML de referência
"KO II botoes e funcoes", PDF do guia antigo (OS 1.1.2, 67 p., lido visualmente), apps web da TE no mirror
(EP Sample Tool, update), assets visuais em `others/` e a saúde do próprio tutorial (brief, inventário, testes).

224 achados → 170 confirmados, 53 parciais (com correção do verificador), 1 sem verificação, 0 refutados.
Dados completos: `research/gaps-review.json` (por achado: citação da fonte, estado atual do tutorial, sugestão e veredito do verificador).
Abaixo, deduplicado por tema. Entre parênteses, quantas fontes independentes apontaram o mesmo gap.

---

## 1. Prioridade alta

### 1.1 Lição de KEYS: baixo e melodia (8 fontes)
Nenhuma das 7 lições usa `KEYS` (grep = 0 em `lessons/*.json`). No guia (get-started 7.1 passos 7–10,
7.2 passos 13–16, how-to 12.2, play-and-record 9.3) isso é o passo seguinte à bateria. A lição `efeitos`
já pressupõe "um baixo no grupo B" que nenhuma lição ensina a gravar.
- Nova lição `baixo-e-melodia` logo depois de `primeiro-beat`:
  - som em B (400–499) → `[KEYS]` → oitava `[KEYS]+[-]/[+]`;
  - praticar com PLAY → gravar ao vivo ou com `[RECORD]`+pad no passo;
  - commit; repetir em C (500–599).
- Incluir o commit em camadas (bateria → commit → baixo → commit → melodia), o fluxo central do guia que
  nenhuma lição pratica.
- Escala (key/scale): reaproveitar o `conflictNote` que já existe (get-started vs how-to 12.2) e citar as
  escalas do OS 2.5 (BLU, H.MI, M.MI). Arpeggio pode ficar opcional.
- Opcional: lição final "Beat completo" (A → B → C → D sample → FX → punch-in), como no get-started 7.2.

### 1.2 Lição de resample prometida e inexistente (3 fontes)
`lessons/samplear.json:757` diz que resample tem "lição própria", mas ela não existe. Base para a lição:
how-to 12.10 ("resample a chord", 10 passos) e functions 10.1:
- fonte `rsp`;
- `[SHIFT]`+pad;
- `-/+` para o número de compassos.

Corrigir também o conceito `resample`: falta o passo de escolher outro grupo de destino.

### 1.3 Backup, restore e update: o tutorial diz que não existe, mas existe (4 fontes)
O tutorial diz três vezes que não há procedimento de backup ("confira se existe"). O EP Sample Tool no
mirror tem:
- backup local completo (`.pak`) e restore;
- restore factory content;
- backup e restore por projeto (`.ppak`, só com os sons usados).

O update utility tem um fluxo claro:
1. conectar o USB-C;
2. abrir `teenage.engineering/apps/update`;
3. ver "version X is available";
4. confirmar no aparelho;
5. não desconectar até o reboot.

O que mudar:
- Atualizar `salvar-backup` (passo `backup-projetos`) e o cenário `backup-projeto`.
- Novos cenários: "restaurar sons de fábrica" e "atualizar o OS".
- Requisitos do navegador: Chrome ou Brave, permitir Web MIDI, uma aba só, "looking for devices…" = não
  achou o aparelho.
- Dar a URL do update e o link de ajuda para Windows 11.
- Avisar "faça backup antes" em FMT, update e restore (marcar `inferred`).
- **Decisão sua:** o schema não tem provenance para "visto no app". Criar `app` ou usar `inferred` com
  nota.

### 1.4 Notação: sequência (→) e combinação (+) aparecem iguais (4 fontes)
O guia usa `+` para "junto" e `→` para "um depois do outro". O renderer de `Keys` desenha tudo com `+`.
Assim, gravar com count-in (`RECORD → PLAY`) parece um toque simultâneo, igual a gravar sem count-in.
- No modelo `KeyStep`: separar os passos em sequência dos simultâneos.
- No render: seta ou "depois" entre os passos em sequência.
- No `checkAnswer`: aceitar qualquer ordem só nos passos simultâneos.
- Legenda "Como ler as combinações" (guide-conventions):
  - tap, hold, combinação, sequência;
  - sequence-hold, tap-then-hold.

### 1.5 Configurações do sistema nunca praticadas (5 fontes)
Nenhuma lição ou cenário abre o menu de sistema. Necessidades comuns de iniciante:
- velocity: 301 e 302; o visor mostra `lo`, não `low`;
- metrônomo durante o playback: 400;
- o que fazer com um código `E.xx`: E.05/E.10–E.12 = formatar, E.01–E.03 = reparo;
- knob ou fader "pulando": takeover 330/331. O tutorial diz que o guia não explica; o cheatsheet explica
  (scaling vs catch).

---

## 2. Cenários básicos: hoje só há 4 grupos (projetos, gravar, scenes, desfazer)

Quase todas as fontes pedem mais cards. É preciso ampliar `SCENARIO_GROUPS` e adicionar aos passos de
cenário um campo de "o que o visor mostra" (como nas lições). Cards sugeridos:

| Grupo | Cards |
|---|---|
| gravar | beat passo a passo (SHIFT+− até 1.1.1, RECORD+pad, four-on-the-floor/back beat) · baixo/melodia com KEYS · "meu beat é curto demais" (tamanho do pattern) · gravar automação de fader · copiar/colar compasso, pattern e som · "uma nota saiu adiantada" (nudge/offset) · TIMING CORRECT, quantizado vs livre, note repeat |
| som / sample | samplear do celular ou synth · samplear por USB (escolher `ko2` como saída de áudio no computador) · refazer sample · samplear em pad ocupado · time stretch BPM/BAR e reverse · "o som soa demais ou corta" (envelope, oneshot/key/legato) · mute group (hi-hat aberto/fechado) · LOOP |
| efeitos | pôr echo/reverb · "não ouço efeito" · FX na entrada ao vivo · sidechain · compressor master (SHIFT+FX) |
| ajustes | velocity · metrônomo tocando · E.xx · takeover |
| conexões | 2× K.O. II (16) · Pocket Operator (8; como pôr o PO em SY1/SY2) · drum machine vintage (24) · teclado MIDI · sequenciar synth externo · fones/caixa/celular · K.O. Sidekick |
| song | reorganizar song (SHIFT+C corta a entrada, não a scene; SHIFT+D insere) |

---

## 3. Correções factuais e de consistência (rápidas)

- **FIL → FLT**: o desenho de filtro do guia mostra FLT, e o cheatsheet concorda (`screen.json:2124`,
  `system.json:957`). O sidechain é `S.Ch` no cheatsheet e `S.C.h` no tutorial; conferir no desenho.
- **ERASE+pad parado**: o guia descreve dois gestos e o tutorial juntou os dois num combo só, cujo texto
  descreve o destrutivo. O item "Apagar uma nota" aponta para o combo que apaga a pista inteira.
  - toque rápido = apaga a nota no passo atual (9.2);
  - segurar até `TRK` = apaga todas as notas do pad (9.6).
- **1.1.1 = compasso.tempo.passo** está marcado como "dedução nossa", mas o desenho do get-started 7.1
  rotula BAR, BEAT e STEP. Deve ser `guide-image`.
- **SCREEN "ícones na barra superior"**: isso descreve a convenção das ilustrações do guia, não o aparelho.
  No aparelho os ícones ficam em posições fixas à esquerda e à direita do display.
- **Âncoras do whats-new**:
  - `everything-else` aparece duas vezes na página e sempre abre o bloco do OS 2.5 (67 referências, várias
    citando o OS 2.0);
  - o primeiro `2.0.2` abre as notas do 2.0.5;
  - a configuração 127 deveria citar `2.0.1`.
- **`mid chn off` (127)**: a linha da tabela diz "envia e recebe" e o tópico `midi-settings` diz "só
  envia".
- **Notas "o guia escreve khz errado"**: 26,250 / 32,000 / 46,875 kHz estão certos com vírgula decimal.
  Remover essas notas.
- **Coluna "visor" na aba Sistema**: na verdade é o caminho no menu (`high`, `ch.11` não cabem em 3
  caracteres). Alinhar `hi` vs `high` e remover a frase solta "(o texto entre aspas…)".
- **`cs-fx-off`**: diz que o guia não menciona OFF, mas o desenho mostra "FX OFF". Passar para
  `guide-image`.
- **KEYS "cromático" vs "na escala"**: 9.3 diz cromático, how-to 12.2 (OS 2.5+) diz escala. Falta
  `conflictNote`.
- **Filtro**: o diagrama rotula X/Y ao contrário do texto. Falta `conflictNote`; o tutorial segue o texto,
  corretamente.
- **Tempo match** (`SAMPLE+TEMPO`): não avisa que também muda o andamento do projeto.
- **Fader**: a convenção MAX/MID/MIN (3 posições) foi citada como fonte dos 4 ícones de nível do fader.
- **Commit**: o glossário de conceitos diverge do `CONTENT.md`, e velocity aparece escrito de 3 jeitos.
- **Cosmético**: `Ln.1`/`ln.1`, `LOK`/`lok`, `low`/`lo`.

---

## 4. Conteúdo pontual faltando

**Comportamento (guide / cheatsheet):**
- `-/+` para navegar sons preserva os ajustes do pad; digitar o número no numpad carrega do zero
  (OS 2.0.2).
- Samples novos não herdam pitch e pan antigos.
- Samplear em pad ocupado: a atribuição é substituída, as notas já gravadas tocam o som novo e o sample
  antigo fica na biblioteca. Em SAMPLE, só os pads vazios piscam.
- Indicador do projeto atual: com MAIN segurado, pisca o LED acima do pad 1–9 (cheatsheet).
- Troca de projeto tocando espera o fim do compasso.
- TRIM IN mono pula para zero crossing.
- Song:
  - LOOP pausa a progressão;
  - sair do song mantém a scene ativa;
  - uma scene pode ocupar várias posições;
  - posições podem ter tamanhos diferentes.
- Auto-chop usa quantos pads o sample precisar. A lição diz que "o guia não dá máximo".
- Refinar fatia no próprio CHOP: knobs X/Y, SHIFT para ajuste fino.
- Fontes IN, L.IN e R.IN só aparecem com algo plugado. O mic é mono, então vale o limite de 40 s.
- Lista completa de escalas do KEYS.

**Visor (`screen.json`):**
- SAV vs CRP: é a única forma de saber qual dos dois o SHIFT+SOUND fez.
- Leituras de posição e páginas: `T.C.`, `MIC`, `OUT`, `L.01` (posição de song), `S.01`/`A.01`.
- Página MIDI: `Ch.` e nota `C 4`.
- Durante a gravação: 0.0 piscando no hands-free; ícone de sample durante o tempo match.
- Intervalos: `8T`/`16T`.
- Swing aparece como número (50).

**Sistema e hardware:**
- Tabela MIDI do 14.1: canal 1–16 memorizado, Mode 1, program change + bank select para 1–999, mod
  wheel, identity, clock e SPP. Conferir o alinhamento das células no HTML.
- Adaptador MIDI tipo A.
- Bloco "números principais": 128 MB, 999 samples, 20 s estéreo / 40 s mono, 16 vozes mono / 12 estéreo,
  46,875 kHz.
- Regras de pilha (novas, mesmo tipo, não misturar) e qual peça é a tampa.
- Sons de fábrica: podem ser usados em música própria, mas não redistribuídos como estão.
- Conteúdo da caixa.
- Nota neutra sobre "64 MB" na página Supreme.

---

## 5. UX

**Rastreabilidade (decisão sua):** o brief exige link para a fonte em cada item. O commit `b1c1f5a`
removeu os links da UI de propósito; as fontes continuam no JSON. Reativar, talvez como ícone discreto?

**Lições:**
- 25 passos que apertam ou giram controles não têm `expect`, 12 deles em `primeiro-beat`. Esse achado
  não passou pela verificação.
- Clique errado não dá feedback. A referência nomeia o controle clicado, escurece o resto e diz "Isso."
  ao completar.
- As lições são longas (36/32/30 passos); a referência usa 6–9. Dá para quebrar as maiores.
- Um tour "Conhecer o painel" antes do primeiro beat.

**Treino:**
- Ao errar, dizer o que a combinação apertada faz e quantos botões a resposta tem.
- Ordem aleatória.
- Hoje o quiz cobre 60 de 216 combos e nenhum `cs-`. Faltam perguntas sobre:
  - sistema e power-on (SHIFT+ERASE ligando vs ligado é crítico);
  - sound edit;
  - KEYS;
  - LOOP;
  - timing;
  - SHIFT para ajuste fino;
  - FX master e sidechain.
- Opcional: um tipo de pergunta de múltipla escolha para conceitos.

**Modos:**
- Mapa rápido por modo: o que X, Y, −/+, fader e pads fazem.
- Acender o painel nos itens.
- Campo de display por item.
- Card MAIN com links para undo, copiar/colar, fader e song.

**Visor:**
- Presets "o visor em cada situação" (tocando, armado, sampleando…).
- Ícones clicáveis no painel desenhado; hoje a tela inteira é um único controle.
- Agrupar os 66 ícones em famílias.

**Sistema:** a aba ignora os `comboIds` dos tópicos (sem chips e sem painel aceso) e não tem busca por
código ("301", "metrônomo").

**Outros:**
- Badges de OS: o campo `os` já existe em 36 combos e não é exibido. Uma visão "Novidades" por versão.
- Diagramas simples em SVG:
  - hierarquia projeto > grupo > pattern > scene > song, com o commit;
  - grade de note interval;
  - fluxo de sinal (grupos → send → FX master → compressor → saída; line-in → FX);
  - delay, reverb, filtro e sidechain;
  - LOOP (LENGTH/SLIDE) e chop (IN/OUT);
  - grade de notas MIDI por grupo.
- Atalhos: clicar abre o Explorar com o modificador pré-selecionado; layout de impressão; filtro
  parado/tocando.
- Explorar:
  - fileira "Segurar um botão";
  - tecla Shift do teclado = SHIFT;
  - escurecer o que não combina;
  - link "Ficha completa" para o modo.
- Painel: marcas I/O nos jacks SYNC e MIDI.
- Progresso: lembrar a aba e o controle selecionados e o placar do quiz.

**Testes:**
- O `check` headless não abre cenários nem responde o quiz clicando.
- O teste de cobertura só cobre combos. Visor, conceitos e procedimentos ficam fora, e os itens do visor
  não mantêm os ids do inventário.

---

## 6. Descartar
- Arte Figma (alpha), `teste-133.html` e o SVG: o painel atual já bate com o oficial, e a arte tem a
  legenda "64 MB", desatualizada.
- Os `.stl` e o PDF das *cheeks*: acessório de impressão 3D, sem valor para o tutorial.
- Guia antigo (OS 1.1.2): sem fatos novos válidos. Serviu só para ideias de diagramas e para confirmar
  que o tutorial segue o 2.6, por exemplo autosave e 64 MB.
