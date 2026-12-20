# Lucas & Lúcia · Postais de nós dois

Convite de casamento conceitual de Luciano F. Vital, para [abrir no navegador](https://lucianofvital.github.io/lucaselucia/). O casal e os dados da celebração fazem parte da demonstração. A galeria identifica as fotos originais e o ensaio conceitual.

## A experiência

Ao tocar em **Abrir convite**, a câmera acompanha o envelope até o centro, faz uma pausa no lacre e revela a fotografia e a carta. O visitante entra pela fotografia e pode confirmar presença sem atravessar a narrativa. A capa tem três enquadramentos e a trilha só começa ao toque. Ao abrir a carta, duas abas se afastam com a rolagem. Cada etapa da história vira um postal que o visitante pode virar, personalizar e salvar em JPEG de 1080 × 1350 px. O nome da dedicatória é desenhado no navegador.

A barra de navegação, as setas, as datas e o gesto lateral oferecem caminhos equivalentes. Com movimento reduzido, a história usa os controles sem prender a página. O álbum coletivo, os presentes, o livro de recados, a instalação e o painel continuam disponíveis.

## O convite no celular

Quando alguém sai da história para consultar o horário, a música continua. Ao tocar em Início, a pessoa volta ao mesmo ponto. A história avança na horizontal com a rolagem vertical, inclusive em telas baixas. A contagem encerra a narrativa com uma despedida assinada por Luciano F. Vital. Os atalhos fixos abrem O grande dia, Fotos, Presentes e Recados. A confirmação continua no cabeçalho.

- `js/navigation.js` controla as telas e o histórico. Os endereços `#dia`, `#programacao`, `#duvidas`, `#album`, `#coletivo`, `#enviar`, `#presentes`, `#recados` e `#confirmar` também abrem diretamente. O QR anterior continua válido.
- `app.css` contém a navegação, as telas e as janelas de diálogo. As ilustrações dos presentes estão em `js/gifts.js`. Os favoritos são locais.
- A sugestão de instalação aparece ao chegar à contagem ou após uma pausa na tela do local. O botão de instalação abre a janela a qualquer momento no navegador. A abertura em modo instalado oculta os dois. Depois de dispensar a sugestão, o aviso automático espera uma semana.
- `js/community.js` reúne os exemplos identificados. Em Recados, o controle Balões guarda a preferência no aparelho. Fechar um balão pausa a sequência até recarregar ou reativar a opção. O toque no recado abre o mural. As mensagens somem durante a rolagem.

## Edição

- Sirva a raiz com `python -m http.server 8080` e abra `http://localhost:8080`. Use também o caminho da subpasta ao testar no GitHub Pages.
- Em `js/config.js`, edite os dados da celebração, horários, presentes e os cinco campos de cada postal na lista `timeline` (ano, título, história, foto e verso). Use quebras de linha curtas para a dedicatória.
- A capa, a carta, os símbolos em SVG, a despedida e o texto inicial ficam em `index.html`. Os estilos compartilhados estão em `style.css` e a direção do convite em `cinema.css`.
- Abertura e música em `js/cinema.js`. Postais e download em `js/story.js`. Contagem e dados em `js/app.js`. Fotos e legendas em `js/gallery.js`. Agenda, mapa, rotas e instalação em `js/integrations.js`.
- Ao mudar a versão, atualize as URLs dos módulos e o cache de `sw.js`. O estilo do painel fica em `painel.css`. Mantenha as fotos para exportação na mesma origem. Ao trocar o domínio, revise os metadados e regenere o QR com `python print/gerar.py`, com ReportLab instalado.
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
- Envie uma foto pelo álbum e aprove-a em `admin.html` no mesmo navegador. Modere os recados públicos na aba Mural.
- O painel lê as informações desse navegador e exporta confirmações CSV. Use dados fictícios. Os presentes são demonstrações sem cobrança. A trilha original está disponível pelo botão **Ouvir trilha** na capa e começa somente ao toque.
- Ative `postWedding` em `js/config.js` para transformar a capa em uma abertura de memorial.

## Acesso dos noivos

O endereço direto é `admin.html`. Salve-o nos favoritos em cada aparelho autorizado. O convite público não aponta para o painel. Sem autorização válida a tela mostra apenas o login. A sessão do painel fica na memória e expira ao recarregar ou após no máximo uma hora.

1. Para uma nova instalação, execute `database/mural.sql` e depois `database/painel.sql`. No projeto original as duas migrações já foram aplicadas. Se trocar de projeto, atualize também o domínio permitido em `admin.html`.
2. Em Supabase → Authentication → Users, crie uma conta por responsável ou convide o titular por e-mail com o envio e redirecionamento do Auth já configurados. Verifique a identidade do destinatário. Use senha exclusiva gerada pelo gerenciador de senhas, com pelo menos 14 caracteres. Não salve dados de acesso no repositório.
3. Depois de verificar a conta, copie o **User UID** em Authentication e adicione uma linha com esse UUID na coluna `user_id` de `convite_noivos`, no Table Editor do Supabase. Um cadastro comum não dá acesso ao painel. Para revogar o acesso, remova a autorização correspondente e encerre as sessões no Auth.
4. Na aba **Mural**, aprove ou retire recados públicos. Em **Minha conta**, é possível alterar a senha. Em **Pix**, prefira uma chave aleatória, informe o recebedor e ative a publicação somente após conferir os dados bancários. Para tirar a chave do ar, desmarque a opção e salve. Abra um presente para verificar o resultado. O botão copia apenas a chave. O convidado informa o valor no próprio banco. A página não inicia transferências, não consulta pagamentos e não marca um presente como pago.

As abas Presenças, Fotos e os recados locais ainda são exemplos armazenados em IndexedDB. A proteção do servidor se aplica aos dados remotos. Não use dados reais nos exemplos locais. Não há migração automática do que já estava em cada aparelho.

## Mural compartilhado

O projeto publicado usa o Supabase para os recados públicos. Abra o [editor do mural](https://supabase.com/dashboard/project/kkbfkbnwyxkxyolekvfg/editor) e escolha **convite_recados**. Para ativar o mural em uma nova instalação, aplique `database/mural.sql` uma vez no projeto Supabase do convite com a Data API ativa. Preencha `remote` em `js/community.js` com a URL do projeto e a chave **publicável** `sb_publishable_…`. Nunca inclua uma chave secreta no site. Atualize a versão do cache ao publicar.

Apenas o nome e o recado público seguem para a tabela `convite_recados`. Em Table Editor, o responsável pode marcar `approved` para publicar ou desmarcar para retirar. Quem tem o link pode ler os recados aprovados. Os visitantes não podem aprovar ou alterar registros. O mural consulta os últimos 60 aprovados ao abrir a aba, ao voltar ao app e a cada 30 segundos em primeiro plano. Exemplos saem após a primeira aprovação online. Recados privados, fotos e respostas continuam restritos à demonstração neste navegador. Para uma festa real, limite envios por convidado e configure proteção contra spam antes de divulgar.

## Evolução para produção com Supabase

`database/schema.sql` fornece um ponto de partida com políticas de leitura restritas ao proprietário do evento e um bucket privado. O álbum e as confirmações usam IndexedDB. Para integrar esses recursos em produção, siga os passos abaixo.

1. Crie um projeto de teste, execute o esquema e cadastre o proprietário com Supabase Auth. Restrinja a escrita às funções do servidor e mantenha a chave de serviço somente no servidor.
2. Gere tokens aleatórios de alta entropia por convite. Grave seus hashes, troque o token por uma sessão curta vinculada ao evento e valide autorização a cada chamada. Aplique prazo e limite de convidados no servidor antes de inserir ou atualizar o RSVP. Mantenha o limite configurado por convite e faça a gravação em transação.
3. Implemente endpoints para mídia e recados. Valide conteúdo decodificado e tamanho antes de salvar, limite volume e frequência por sessão, reencode fotos para remover metadados e aplique moderação. Gere URLs temporárias para itens permitidos somente depois de validar a sessão, o evento e a aprovação. Configure consentimento, prazo de retenção e um mecanismo de remoção com os responsáveis pelo evento.
4. Conecte os módulos ao servidor e proteja o painel com Auth. Teste sessão expirada, acesso cruzado entre eventos, tentativas sem autorização e persistência em dois dispositivos. Ative cobrança somente com link de checkout fornecido pelos noivos.

O SQL é uma base de integração. A gestão de convites reais, o filme de casamento e a exportação compartilhada do álbum dependem da infraestrutura do evento.

