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
- O painel lê as informações desse navegador e exporta confirmações CSV. Use dados fictícios. Os presentes são demonstrações sem cobrança. A trilha original está disponível pelo botão **Ouvir trilha** na capa e começa somente ao toque.
- Ative `postWedding` em `js/config.js` para transformar a capa em uma abertura de memorial.

## Evolução para produção com Supabase

`database/schema.sql` fornece um ponto de partida com políticas de leitura restritas ao proprietário do evento e um bucket privado. A página publicada usa IndexedDB. Para conectar o serviço:

1. Crie um projeto de teste, execute o esquema e cadastre o proprietário com Supabase Auth. Restrinja a escrita às funções do servidor e mantenha a chave de serviço somente no servidor.
2. Gere tokens aleatórios de alta entropia por convite. Grave seus hashes, troque o token por uma sessão curta vinculada ao evento e valide autorização a cada chamada. Aplique prazo e limite de convidados no servidor antes de inserir ou atualizar o RSVP. Mantenha o limite configurado por convite e faça a gravação em transação.
3. Implemente endpoints para mídia e recados. Valide conteúdo decodificado e tamanho antes de salvar, limite volume e frequência por sessão, reencode fotos para remover metadados e aplique moderação. Gere URLs temporárias para itens permitidos somente depois de validar a sessão, o evento e a aprovação. Configure consentimento, prazo de retenção e um mecanismo de remoção com os responsáveis pelo evento.
4. Conecte os módulos ao servidor e proteja o painel com Auth. Teste sessão expirada, acesso cruzado entre eventos, tentativas sem autorização e persistência em dois dispositivos. Ative cobrança somente com link de checkout fornecido pelos noivos.

O SQL é uma base de integração. As funções de produção, o painel autenticado, o filme de casamento e a exportação compartilhada do álbum dependem da infraestrutura do evento.

## Experiência cinematográfica 2.0

O prólogo abre o envelope em camadas. A fotografia impressa cresce e assume o enquadramento da capa. A capa usa versões WebP próprias para retrato e paisagem, com um recorte sobre os nomes e luz e textura em primeiro plano. As fotos originais e as imagens do ensaio conceitual permanecem identificadas no álbum.

A rolagem vertical conduz três cenas laterais. O retrato da última cena chega à colagem **Mais um pouquinho**. As lembranças formam um álbum vertical com páginas sobrepostas, e a foto do último quadro reaparece na abertura da cerimônia. Em alturas abaixo de 580 px, com movimento reduzido ou quando a biblioteca de animação está indisponível, a história aparece em uma sequência vertical.

O controle da trilha permanece acessível enquanto a música toca. A confirmação recebe o selo depois da gravação local. A galeria amplia a foto a partir de sua miniatura e aceita setas, Escape e gesto horizontal.

## Personalizar para outro casal

| O que editar | Onde |
| --- | --- |
| Nomes, datas, fuso, local, traje, links e textos da programação | `js/config.js` e dados iniciais e metadados de `index.html` |
| História a três cenas, interlúdio, texto da capa e despedida | Seções correspondentes em `index.html` |
| Lembranças e presentes | `event.timeline` e `gifts` em `js/config.js` |
| Arquivos, legendas e créditos do álbum do casal | `assets/` e a lista `photos` em `js/gallery.js` |
| Foto da carta e da capa | Troque as duas fontes de `.letter-photo` e das duas fotos em `.hero-stage`. Use o mesmo par nos três lugares. |
| Foto desfocada por trás do envelope | Elemento `.intro-photo` em `index.html` |
| Recorte do casal e enquadramento | `.hero-couple` e consultas de mídia em `cinema.css`. Ajuste o polígono à foto de cada formato. |
| Foto do evento e passagem a partir da última lembrança | Escolha o mesmo arquivo na última entrada de `event.timeline` e em `.ceremony-photo`. Faça o mesmo no último quadro da história e em `.memory-print`. |
| Selo, fontes, cores e trilha | `assets/selo.svg`, `assets/fonts/`, variáveis de `style.css` e `cinema.css` e o áudio `#score` |
| Página inicial do aplicativo e modo offline | `manifest.webmanifest` e lista de arquivos em `sw.js`. Incremente a versão do cache e atualize URLs versionadas ao publicar. |
| QR, cartão impresso e prévia de compartilhamento | `print/gerar.py`, `assets/compartilhar.jpg` e metadados Open Graph de `index.html` |

A abertura fica em `js/prologue.js`, a história lateral em `js/story.js`, os movimentos de rolagem em `js/cinema.js` e a galeria em `js/gallery.js`. Para outro evento, confirme horários e localização e use fotos e áudio autorizados antes de publicar. O modo memorial usa `event.postWedding`.

## Verificações da versão 2.0

- Chromium em 320, 360, 390, 430, 768, 1024 e 1440 px, sem transbordamento horizontal. A abertura, a volta às cenas com teclas, a mudança de orientação, a alternativa vertical e a capa sem GSAP foram verificadas. Em WebKit com perfil de iPhone 13, foram verificados abertura, história lateral e lightbox.
- Confirmação com código inválido, limite de acompanhantes e gravação local. Foram verificados presentes e seus filtros, galeria por teclado e gesto, trilha, modo memorial, recados públicos e privados, envio de foto, moderação, reação, solicitação de remoção, exportação CSV, compartilhamento e acesso direto por âncora.
- O manifesto, os arquivos de cache, a volta da carta ao recarregar e a leitura offline após a primeira visita foram verificados. Os QR Codes dos dois PDFs foram decodificados e apontam para o álbum publicado. As URLs geradas para Google Agenda, Maps e Waze foram conferidas. Os diálogos nativos de instalação, calendário e rota dependem do dispositivo e de conexão com os serviços.
- Em três execuções de laboratório no Chromium, viewport 390 × 844, cache frio, CPU 4× mais lenta, latência de 150 ms, download de 1,5 Mb/s e mapa excluído da medição, o LCP mediano foi **1,14 s** (intervalo de 1,08 a 1,32 s) e o CLS foi **0,002**. A maior duração registrada nas interações amostradas foi **56 ms**. O INP de visitantes exige medição em produção.
- As capturas desta versão estão em [desktop](preview/convite-1440.jpg) e [celular](preview/convite-390.jpg).

## Referências de criação

- [Susie & Jay](https://www.cssdesignawards.com/sites/susie-jay-a-journey-of-love/49520/) e [A Love Story in Motion](https://www.yassineamraoui.com/work/a-love-story-in-motion) orientaram o prólogo imersivo e a passagem em atos.
- [Tonami & Ayano](https://cssdesignawards.com/sites/tonami-ayanos-wedding-invitation/50372/) orientou o uso da linha desenhada que atravessa os quadros.
- [Adovasio](https://www.behance.net/gallery/239977801/Adovasio-Website) orientou o ritmo editorial dos enquadramentos.
- [The Boat](https://distil.im/projects/the-boat) orientou as diferenças de velocidade entre as camadas e as pausas da narrativa.
- O [portfólio de Luciano](https://lucianofvital.com.br/) e a [documentação do ScrollTrigger](https://gsap.com/docs/v3/Plugins/ScrollTrigger/) serviram de base à rolagem lateral e às transições reversíveis.

### Agenda, rotas e instalação

O convite abre um evento pré-preenchido no Google Agenda. O convidado salva o evento e escolhe o lembrete no calendário. O site não dispara um despertador do sistema. As rotas do Google Maps e do Waze levam ao Ballroom Recife, na Rua Sant’Anna, 65, em Casa Forte. A data continua sendo a data demonstrativa do convite. A ação **Instalar convite** usa o prompt do navegador quando disponível e mostra o caminho do Safari no iPhone. Após o primeiro acesso com conexão, a PWA guarda a interface e seus arquivos principais localmente. O calendário e o mapa dependem de internet.

- [Add to Calendar Button](https://github.com/add2cal/add-to-calendar-button) — referência de interoperabilidade de calendários.
- [Ballroom Recife](https://www.ballroom.com.br/recife) — endereço do espaço.
