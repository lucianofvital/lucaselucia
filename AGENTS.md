# Direção e desenvolvimento de experiências imersivas

Aplique este fluxo a novas experiências e redesenhos substanciais. Em correções pontuais, limite a mudança ao pedido e teste a cena afetada. Respeite o briefing, as convenções do repositório e a autoria de quem já trabalhou nele.

## 1. Descobrir o gesto

- Percorra a versão atual antes de editar. Identifique o conteúdo mais forte, a ação essencial, o que preservar e a maior fricção. Se não houver versão, comece pelo material real disponível.
- Resuma a proposta em uma frase. “Quando a pessoa ___, algo ___ e ela percebe ___.” Use verbos concretos. Troque adjetivos vagos como “premium” por decisões observáveis de composição, resposta e ritmo.
- Pesquise antes de escolher a biblioteca. Abra referências pertinentes no Awwwards, no Behance e no GitHub. Quando possível, percorra o site publicado e rode a demonstração em ambiente adequado. Diferencie uma imagem de conceito de uma interação que você testou.
- Cruze um princípio visual, uma possibilidade técnica e uma referência de outra linguagem, como a montagem de um filme, a dobra de um impresso ou a pausa antes de um refrão. Registre brevemente os links e o que mudou no projeto por causa deles. Respeite licenças de código, fontes, imagens e áudio, inclusive atribuições.
- Compare duas ideias que mudem o papel do visitante. Decida pela relação com o conteúdo, pelo prazer de usar no celular e pelo custo de execução. Avance sem esperar aprovação estética, exceto se o pedido exigir alternativas para escolha.

## 2. Provar a ideia em uma cena

Implemente uma cena funcional com conteúdo representativo antes de multiplicar componentes. O primeiro quadro precisa funcionar parado. Teste o que a pessoa entende, como descobre o gesto e o que ganha ao fazê-lo.

Exemplo para um álbum em vinil. Ao puxar o disco da capa, a pessoa descobre as faixas do lado A. Virar o disco muda a seleção e revela outra camada da história. Um botão oferece o mesmo acesso. A compra continua disponível e a música começa só após uma ação intencional. Derive o gesto do objeto de cada novo projeto, sem repetir esse exemplo por padrão.

Para cada passagem, defina o que fica, o que muda e o que conduz o olhar. Planeje o quadro de entrada, um estado intermediário e o final. Faça a transição funcionar ao voltar e ao avançar rapidamente. Se remover o efeito preservar toda a experiência, simplifique ou dê a ele uma função narrativa.

## 3. Compor e orientar

- Faça a primeira dobra comunicar a identidade e indicar como prosseguir. Mantenha a ação essencial alcançável sem assistir à narrativa inteira. Em experiências contemplativas, preserve o tempo de descoberta.
- Estabeleça escalas de texto e espaço, limites de largura, cores por função, estados e camadas. Ajuste quebras de linha e recortes em cada formato. Trabalhe o vazio como pausa. Em colagens, separe fundo, plano intermediário, assunto e tipografia. Confira as bordas e a leitura durante as sobreposições.
- Use o texto final sempre que disponível. Preserve oralidade, quebras e autoria dos versos. Ao animar letras, mantenha uma leitura contínua para tecnologias assistivas e esconda apenas cópias decorativas.
- Use elementos nativos, nomes acessíveis, ordem de foco lógica e foco visível. Evite controles só por hover, cor, som ou arrasto. Dê alternativas por toque e teclado. Mire áreas de toque de 44 × 44 px CSS nos controles principais. Para texto comum, busque contraste mínimo de 4,5:1 e, para texto grande, 3:1, inclusive sobre imagens em movimento.
- Em formulários, preveja espera, validação, falha, nova tentativa e confirmação. Preserve o que foi digitado. Não simule sucesso em integrações incompletas.

## 4. Programar ritmo e profundidade

- Entregue primeiro uma sequência linear legível. Adicione a coreografia sobre essa base. Preserve links diretos, foco, histórico, âncoras e posição de retorno.
- Use a rolagem para controlar progresso quando o gesto tiver relação com a cena. Reserve animações temporizadas para respostas que precisam de duração própria. Evite prender o visitante, exigir precisão ou atrasar a entrada com contadores artificiais.
- Em trechos fixos ou horizontais, sinalize continuidade e saída. Ajuste distâncias por conteúdo e tamanho da janela. Recalcule após fontes, imagens e mudança de orientação. Em telas curtas, permita fluxo vertical.
- Use máscaras para revelar relações, paralaxe para separar profundidades e pausas para sustentar leitura. Uma mudança dominante por vez ajuda a manter o foco. Teste a cena sem áudio.
- Em movimento reduzido, retire inércia, paralaxe intensa, deslocamentos amplos e fixações dispensáveis. Mostre todas as informações em ordem, com controles equivalentes. Ofereça pausa para movimento contínuo e controle de som.
- Prefira recursos nativos quando suficientes. Se combinar Lenis e GSAP, sincronize a atualização e evite ciclos duplicados. Remova eventos, animações e recursos gráficos ao desmontar a cena. Use 3D, shaders e áudio interativo quando acrescentarem uma relação espacial, tátil ou sonora perceptível.

## 5. Verificar e refinar

- Dimensione imagens, reserve espaço para mídias, carregue primeiro o quadro inicial e adie recursos secundários. Suspenda trabalho fora de cena. Ofereça uma alternativa leve se WebGL, vídeo ou uma biblioteca falhar.
- Rode os testes e a compilação disponíveis. No navegador, confira larguras de referência de 360, 390, 768 e 1440 px e pelo menos uma tela baixa. Teste toque, teclado, rolagem rápida e reversa, recarregamento no meio, redimensionamento, movimento reduzido, falha de mídia e ação final. Use dados de teste sem enviar pedidos reais.
- Inspecione capturas da abertura, da virada e do desfecho. Confira também o movimento em execução ou gravado. Procure texto sobreposto, saltos, cortes, atrasos e perda de orientação. Diferencie emulação de teste físico.
- Quando houver dados de campo, busque LCP ≤ 2,5 s, INP ≤ 200 ms e CLS ≤ 0,1 no percentil 75, separados por celular e desktop. Em laboratório, informe apenas o que mediu e em quais condições.
- Faça uma revisão inspirada no Awwwards. O olhar encontra o essencial? A ação funciona sem instruções extras? Qual interação pertence a este projeto? O conteúdo sustenta a experiência sem os efeitos? Corrija o problema de maior impacto e repita o teste.
- Entregue uma prévia, as principais escolhas criativas, as referências usadas e o resultado dos testes. Informe como rodar e editar, o que depende de acesso externo e o que ficou sem verificação.