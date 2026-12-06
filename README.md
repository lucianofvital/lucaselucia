# Lucas & Lucia · Uma história a dois

Convite de casamento conceitual criado por Luciano F. Vital. As datas, a história e o local são fictícios. As fotos originais convivem com um ensaio conceitual gerado a partir das referências. Identidade em marfim, café, bordô, oliva e terracota, com Bodoni Moda, Cormorant Garamond e DM Sans.

## Abrir e editar

Sirva a raiz com `python -m http.server 8080` e abra `http://localhost:8080`. O site usa HTML, CSS, módulos JavaScript e GSAP 3.13.0. A demo funciona sem conta externa. Edite dados, datas, endereço, presentes e modo memorial em `js/config.js`. Os textos narrativos estão no HTML e as imagens estão em `assets/`. Ao alterar o domínio, revise os metadados em `index.html` e regenere o QR com `python print/gerar.py` a partir da raiz, com ReportLab instalado.

## Publicação

1. Abra **Settings → Pages** no GitHub.
2. Escolha **Deploy from a branch** e aponte para **main / (root)**.
3. Salve. Após a implantação, abra `https://lucianofvital.github.io/lucaselucia/` e teste o QR.

O PDF de 100 × 150 mm está em `print/qr-album.pdf`. A versão com sangria de 3 mm está em `print/qr-album-sangria.pdf`. O JPG de compartilhamento em 1200 × 630 está em `assets/compartilhar.jpg`.

## Uso da demonstração

- RSVP com os códigos `DEMO-L2` (2 acompanhantes), `DEMO-INDIVIDUAL` (0) e `DEMO-FAMILIA` (4). Digitar o mesmo código recupera a resposta local.
- Envie uma foto pelo álbum e um recado pelo convite. No `admin.html`, aprove ou oculte a foto e o recado público. Volte ao álbum e ao convite no mesmo navegador para ver o resultado.
- O painel lê as informações desse navegador e exporta confirmações CSV. Use dados fictícios. Os presentes são demonstrações sem cobrança. O módulo de áudio está desativado.
- Ative `postWedding` em `js/config.js` para transformar a capa em uma abertura de memorial.

## Evolução para produção com Supabase

`database/schema.sql` fornece um ponto de partida com políticas de leitura restritas ao proprietário do evento e um bucket privado. A página publicada usa IndexedDB. Para conectar o serviço:

1. Crie um projeto de teste, execute o esquema e cadastre o proprietário com Supabase Auth. Restrinja a escrita às funções do servidor e mantenha a chave de serviço somente no servidor.
2. Gere tokens aleatórios de alta entropia por convite. Grave seus hashes, troque o token por uma sessão curta vinculada ao evento e valide autorização a cada chamada. Aplique prazo e limite de convidados no servidor antes de inserir ou atualizar o RSVP. Mantenha o limite configurado por convite e faça a gravação em transação.
3. Implemente endpoints para mídia e recados. Valide conteúdo decodificado e tamanho antes de salvar, limite volume e frequência por sessão, reencode fotos para remover metadados e aplique moderação. Gere URLs temporárias para itens permitidos somente depois de validar a sessão, o evento e a aprovação. Configure consentimento, prazo de retenção e um mecanismo de remoção com os responsáveis pelo evento.
4. Conecte os módulos ao servidor e proteja o painel com Auth. Teste sessão expirada, acesso cruzado entre eventos, tentativas sem autorização e persistência em dois dispositivos. Ative cobrança somente com link de checkout fornecido pelos noivos.

O SQL é uma base de integração. As funções de produção, o painel autenticado, o filme de casamento e a exportação compartilhada do álbum dependem da infraestrutura do evento.

## Verificações locais

- Chromium em 360, 390, 768, 1024 e 1440 px. Foram verificados envelope, navegação, largura da página, linha do tempo, contagem, download de calendário e lightbox via teclado.
- RSVP com limite de acompanhantes, filtros e detalhes de presentes, recado público, envio de imagem, aprovação no painel, exportação em CSV, ampliação de foto, reação e solicitação de remoção.
- Capa mobile verificada em conexão simulada de 720 kbps, com latência de 180 ms. QR decodificado a partir do PDF de 100 × 150 mm.
- As capturas estão em `preview/`. A captura direta pela câmera depende do seletor do celular. Testes entre dispositivos e políticas de acesso dependem da ativação do ambiente Supabase.

## Referências de criação

- [Experimental Wedding Invitation](https://www.behance.net/gallery/196647071/Experimental-Wedding-Invitation) — construção do convite em planos.
- [Wedding Visual Identity & Editorial Design System](https://www.behance.net/gallery/244974989/Wedding-Visual-Identity-Editorial-Design-System) — contraste de escala e composição editorial.
- [Susie & Jay](https://www.cssdesignawards.com/sites/susie-jay-a-journey-of-love/49520/) e [Tonami & Ayano](https://cssdesignawards.com/sites/tonami-ayanos-wedding-invitation/50372/) — abertura imersiva e narrativa guiada pela rolagem.

## Direção de arte e movimento

O refinamento aplica os capítulos de composição, grid, tipografia e motion do Manual do Profissional Criativo. O convite abre com tipografia mascarada, seguido de uma colagem com planos independentes, uma cena de pausa à beira-mar, uma sequência de capítulos na rolagem e uma galeria que revela as fotos por máscaras. Em telas menores, a linha do tempo usa gesto horizontal nativo. A preferência de movimento reduzido desativa o pinning e o paralaxe.

A trilha instrumental **Uma história a dois** foi composta e sintetizada para este projeto. Ela é hospedada no repositório e toca a partir do botão na capa.

- [CodePen do GreenSock](https://codepen.io/GreenSock/pen/WNjaxKp) — referência de rolagem vertical com sequência horizontal.
- [GSAP no GitHub](https://github.com/greensock/GSAP) — biblioteca de animação já usada no projeto.
- [Adovasio](https://www.awwwards.com/sites/adovasio) — referência visual de ritmo e fotografia editorial.

### Montagem afetiva

A sequência **Mais um pouquinho** usa a montagem em atos de [Afrologia](https://github.com/lucianofvital/afrologia/blob/main/script.js) como referência para montar e assentar a frase pela rolagem. O uso de máscaras e planos com velocidades diferentes dialoga com [o portfólio de Luciano](https://github.com/lucianofvital/lucianofvital/blob/main/js/motion.js). O retrato central vem das fotos originais do casal. A praia e o detalhe das mãos fazem parte do ensaio conceitual.

### Agenda, rotas e instalação

O convite abre um evento pré-preenchido no Google Agenda. O convidado salva o evento e escolhe o lembrete no calendário. O site não dispara um despertador do sistema. As rotas do Google Maps e do Waze levam ao Ballroom Recife, na Rua Sant’Anna, 65, em Casa Forte. A data continua sendo a data demonstrativa do convite. A ação **Instalar convite** usa o prompt do navegador quando disponível e mostra o caminho do Safari no iPhone. Após o primeiro acesso com conexão, a PWA guarda a interface e seus arquivos principais localmente. O calendário e o mapa dependem de internet.

- [Add to Calendar Button](https://github.com/add2cal/add-to-calendar-button) — referência de interoperabilidade de calendários.
- [Ballroom Recife](https://www.ballroom.com.br/recife) — endereço do espaço.
