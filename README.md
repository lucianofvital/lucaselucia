# Lucas & Lúcia · Postais de nós dois

Convite de casamento conceitual de Luciano F. Vital, para [abrir no navegador](https://lucianofvital.github.io/lucaselucia/). O casal e os dados da celebração fazem parte da demonstração. A galeria identifica as fotos originais e o ensaio conceitual.

## A experiência

O visitante entra pela fotografia e pode confirmar presença sem atravessar a narrativa. A capa tem três enquadramentos e a trilha só começa ao toque. Ao abrir a carta, duas abas se afastam com a rolagem. Cada etapa da história vira um postal que o visitante pode virar, personalizar e salvar em JPEG de 1080 × 1350 px. O nome da dedicatória é desenhado no navegador.

O menu, as setas, as datas e o gesto lateral oferecem caminhos equivalentes. Com movimento reduzido ou pouca altura, a história usa os controles sem prender a página. O álbum coletivo, os presentes, o livro de recados, a instalação e o painel continuam disponíveis.

## Edição

- Sirva a raiz com `python -m http.server 8080` e abra `http://localhost:8080`. Use também o caminho da subpasta ao testar no GitHub Pages.
- Em `js/config.js`, edite os dados da celebração, horários, presentes e os cinco campos de cada postal na lista `timeline` (ano, título, história, foto e verso). Use quebras de linha curtas para a dedicatória.
- A capa, a carta, os símbolos em SVG, a despedida e o texto inicial ficam em `index.html`. Os estilos compartilhados estão em `style.css` e a direção do convite em `cinema.css`.
- Abertura e música em `js/cinema.js`. Postais e download em `js/story.js`. Menu, contagem e dados em `js/app.js`. Fotos e legendas em `js/gallery.js`. Agenda, mapa, rotas e instalação em `js/integrations.js`.
- Ao mudar a versão, atualize as URLs dos módulos e o cache de `sw.js`. Mantenha as fotos para exportação na mesma origem. Ao trocar o domínio, revise os metadados e regenere o QR com `python print/gerar.py`, com ReportLab instalado.
- O Google Agenda abre preenchido e o convidado salva e escolhe o aviso. Maps e Waze abrem a rota. A instalação depende do navegador. Os recursos externos e o mapa exigem internet.

## Referências de direção

- [Awwwards · Storytelling](https://www.awwwards.com/websites/storytelling/) e [critérios de avaliação](https://www.awwwards.com/about-evaluation/) orientaram a passagem por capítulos e a revisão de leitura, navegação, criação e conteúdo.
- [Venice Wedding Suite, DCL Studio](https://www.behance.net/gallery/248167821/Venice-Wedding-Suite) inspirou a unidade de papelaria entre selo, carta e lembrança. O sol gravado e os postais de Recife pertencem à linguagem deste convite.
- [GSAP](https://github.com/greensock/GSAP) e [ScrollTrigger](https://gsap.com/docs/v3/Plugins/ScrollTrigger/) dão movimento às abas e à fotografia. O percurso horizontal é guiado pela rolagem nativa e o verso é uma dobra CSS.

## Publicação

1. Abra **Settings → Pages** no GitHub.
2. Escolha **Deploy from a branch** e aponte para **main / (root)**.
3. Salve. Após a implantação, abra `https://lucianofvital.github.io/lucaselucia/` e teste o QR.

O PDF de 100 × 150 mm está em `print/qr-album.pdf`. A versão com sangria de 3 mm está em `print/qr-album-sangria.pdf`. O JPG de compartilhamento em 1200 × 630 está em `assets/compartilhar.jpg`.

## Uso da demonstração

- RSVP com os códigos `DEMO-L2` (2 acompanhantes), `DEMO-INDIVIDUAL` (0) e `DEMO-FAMILIA` (4). Digitar o mesmo código recupera a resposta local.
- Envie uma foto pelo álbum e um recado pelo convite. No `admin.html`, aprove ou oculte a foto e o recado público. Volte ao álbum e ao convite no mesmo navegador para ver o resultado.
- O painel lê as informações desse navegador e exporta confirmações CSV. Use dados fictícios. Os presentes são demonstrações sem cobrança. A trilha original está disponível pelo botão **Ouvir trilha** na capa e começa somente ao toque.
- Ative `postWedding` em `js/config.js` para transformar a capa em uma abertura de memorial.

## Evolução para produção com Supabase

`database/schema.sql` fornece um ponto de partida com políticas de leitura restritas ao proprietário do evento e um bucket privado. A página publicada usa IndexedDB. Para conectar o serviço:

1. Crie um projeto de teste, execute o esquema e cadastre o proprietário com Supabase Auth. Restrinja a escrita às funções do servidor e mantenha a chave de serviço somente no servidor.
2. Gere tokens aleatórios de alta entropia por convite. Grave seus hashes, troque o token por uma sessão curta vinculada ao evento e valide autorização a cada chamada. Aplique prazo e limite de convidados no servidor antes de inserir ou atualizar o RSVP. Mantenha o limite configurado por convite e faça a gravação em transação.
3. Implemente endpoints para mídia e recados. Valide conteúdo decodificado e tamanho antes de salvar, limite volume e frequência por sessão, reencode fotos para remover metadados e aplique moderação. Gere URLs temporárias para itens permitidos somente depois de validar a sessão, o evento e a aprovação. Configure consentimento, prazo de retenção e um mecanismo de remoção com os responsáveis pelo evento.
4. Conecte os módulos ao servidor e proteja o painel com Auth. Teste sessão expirada, acesso cruzado entre eventos, tentativas sem autorização e persistência em dois dispositivos. Ative cobrança somente com link de checkout fornecido pelos noivos.

O SQL é uma base de integração. As funções de produção, o painel autenticado, o filme de casamento e a exportação compartilhada do álbum dependem da infraestrutura do evento.

