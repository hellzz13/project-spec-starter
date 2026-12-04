# Direção visual do site

O site apresenta uma CLI que transforma respostas em documentos editáveis. A
interface deve mostrar o mecanismo real da ferramenta: entrevista, prévia do
plano, geração segura e refinamento posterior por pessoas ou agentes. A CLI não
executa um modelo de IA; não sugerir que ela escreve código ou toma decisões
autonomamente.

## Linguagem visual

- Manter o contraste entre papel claro, tinta verde-escura e acento lima já
  definido em `website/styles.css`. Usar o acento para ações e estados reais.
- Preferir tipografia editorial, linhas finas e blocos alinhados. Evitar cartões
  inclinados ou flutuantes, brilhos, gradientes, sombras decorativas e símbolos
  de “magia”.
- Mostrar nomes de arquivos, perguntas e estados que correspondam à CLI. Marcar
  qualquer composição demonstrativa como exemplo; não inventar número de etapas,
  resultados, métricas ou capacidades.
- Usar números somente quando indicarem uma sequência ou uma seção útil.

## Texto e interação

- Explicar o que a pessoa informa, o que a CLI gera e o que continua editável.
  Preferir um exemplo concreto a promessas como “serve para tudo”.
- Descrever agentes como consumidores da documentação gerada, não como parte de
  uma integração com IA já entregue.
- Manter português e inglês equivalentes em conteúdo e comandos. Revisar as
  duas páginas quando uma pergunta, recurso ou mensagem pública mudar.
- Dar a links e botões nomes que indiquem o destino ou a ação. Manter foco
  visível, contraste legível e fluxo de teclado para o drawer.
- Em telas estreitas, deixar arquivos e comandos legíveis sem corte horizontal;
  informação essencial não depende de cor, ornamento ou animação.

## Revisão antes de publicar

Conferir a página nos dois idiomas em desktop e mobile. Comparar perguntas e
nomes de arquivos com os perfis versionados, testar o switch de idioma, a cópia
do comando, a navegação do drawer e o foco por teclado. Revisar qualquer alegação
de capacidade contra a versão efetivamente publicada no npm.
