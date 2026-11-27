# Clube de Leitura

Site de clubes de leitura desenvolvido para a disciplina de Desenvolvimento Web (IFSP – Campus São Paulo), com o tema **“Do virtual ao presencial”**.

**Site publicado no Render:** _(colar aqui a URL gerada pelo Render, no formato `https://nome-do-servico.onrender.com`)_
**Integrantes:** _(adicionar os nomes do grupo)_

## Objetivo

Reunir em um só lugar a leitura em grupo e o encontro presencial. Cada clube lê um livro dividido em etapas (checkpoints). Cada etapa tem a sua própria conversa online, para que ninguém receba spoilers de partes que ainda não leu, e um encontro marcado na biblioteca do IFSP – Campus São Paulo.

## Clubes

O sistema já vem com quatro clubes. O nome de cada clube é o seu tema, e a descrição diz o tipo de livro que ele lê. O livro exibido é apenas o exemplo atual do clube.

| Clube | Tipo de livro | Livro de exemplo |
|---|---|---|
| Clube Calhamaços | Clássicos grandes | O Conde de Monte Cristo, de Alexandre Dumas |
| Clube de Literatura Nacional | Apenas livros brasileiros | O Avesso da Pele, de Jeferson Tenório |
| Clube Política no Dia a Dia | Livros sobre temas políticos da nossa vida | Como as Democracias Morrem, de Steven Levitsky e Daniel Ziblatt |
| Clube de Contemporâneos | Livros atuais e muito comentados | Pessoas Normais, de Sally Rooney |

Esses clubes são criados automaticamente na primeira vez que o sistema inicia com o banco vazio. Depois disso, o administrador pode editar, excluir ou criar clubes pelo próprio site.

## O que o sistema faz

- Cadastro e login de usuários.
- Lista de clubes na página inicial, com busca por nome do clube, livro ou autor e filtro por gênero.
- Participar de um clube ou sair dele.
- Página de cada clube, com as etapas da leitura, os membros e a data do encontro de cada etapa.
- Comentar em cada etapa, responder comentários, curtir, e editar ou excluir os próprios comentários. Os comentários podem ser ordenados por mais antigos, mais recentes ou mais curtidos.
- Confirmar presença nos encontros (vou, talvez ou não vou) e ver quem confirmou.
- Ver o local do encontro no mapa e baixar o evento em um arquivo `.ics` para a agenda.
- Perfil do usuário, com nome, descrição e foto, e página pública com os clubes e comentários da pessoa.
- Capa de cada clube: na lista de clubes e no perfil, o clube aparece com uma capa de cor sólida e o nome do clube. Na página do clube, aparece a capa do livro lido no momento (imagem enviada pelo administrador); sem imagem, usa a cor com o título e o autor do livro.
- Painel do administrador para criar, editar e excluir clubes, adicionar e excluir etapas, escrever o resumo de cada encontro, moderar comentários e definir quem é administrador.

## Tipos de usuário

| Ação | Visitante | Usuário | Administrador |
|---|---|---|---|
| Ver clubes, etapas, encontros e perfis | Sim | Sim | Sim |
| Comentar, responder e curtir | Não | Sim | Sim |
| Participar de clubes e confirmar presença | Não | Sim | Sim |
| Editar o próprio perfil | Não | Sim | Sim |
| Criar, editar e excluir clubes e etapas | Não | Não | Sim |
| Excluir qualquer comentário e definir administradores | Não | Não | Sim |

## Conta de administrador

A conta de administrador é criada automaticamente quando o sistema inicia. O e-mail e a senha vêm das variáveis de ambiente `ADMIN_EMAIL` e `ADMIN_PASSWORD`. Se elas não forem definidas, valem os valores padrão, que servem apenas para testes locais:

- **E-mail:** `admin@clube.com`
- **Senha:** `admin123`

### Definir a senha do administrador

No Render, abra o serviço, vá em **Environment** e crie as variáveis:

| Variável | Valor |
|---|---|
| `ADMIN_EMAIL` | o e-mail que será usado para entrar como administrador |
| `ADMIN_PASSWORD` | a senha escolhida |

Salve. O Render reinicia o serviço e a conta é criada com esses dados. Para entrar, use a página `/login` do site.

### Trocar a senha do administrador

1. No Render, abra o serviço e vá em **Environment**.
2. Altere o valor de `ADMIN_PASSWORD` para a nova senha e salve.
3. Aguarde o serviço reiniciar (o Render faz isso sozinho ao salvar). Se preferir, use **Manual Deploy**.
4. Entre no site com a nova senha.

A cada início do sistema, se `ADMIN_PASSWORD` estiver definida, a senha da conta indicada em `ADMIN_EMAIL` passa a ser igual a ela. Por isso, **para trocar a senha, altere sempre a variável**. Se a variável for removida, a senha atual continua valendo.

Rodando no computador, o princípio é o mesmo. Defina a variável antes de iniciar:

```bash
# Linux ou macOS
ADMIN_PASSWORD="nova-senha" npm start

# Windows (PowerShell)
$env:ADMIN_PASSWORD="nova-senha"; npm start
```

### Outros administradores

- Se `ADMIN_EMAIL` for trocado por um e-mail novo, é criada uma nova conta de administrador. A conta antiga continua existindo e continua sendo administradora.
- Qualquer usuário cadastrado pode virar administrador pelo painel (`/admin`, seção de usuários), alterando o papel dele. O administrador não consegue alterar o próprio papel.

## Publicação no Render

O projeto está publicado como um **Web Service** do Render, ligado ao repositório do GitHub. A cada novo envio (`git push`), o Render publica a nova versão.

Configuração do serviço:

| Campo | Valor |
|---|---|
| Runtime | Node |
| Build Command | `npm install` |
| Start Command | `npm start` |

Variáveis de ambiente configuradas:

| Variável | Para que serve |
|---|---|
| `SESSION_SECRET` | Texto longo e aleatório usado para assinar a sessão de login |
| `ADMIN_EMAIL` | E-mail da conta de administrador |
| `ADMIN_PASSWORD` | Senha da conta de administrador |
| `DB_PATH` | Caminho do arquivo SQLite (opcional; padrão: `database.db` na raiz do projeto) |
| `PORT` | Definida automaticamente pelo Render |

**Sobre o banco de dados:** os dados ficam em um arquivo SQLite. No plano gratuito do Render o armazenamento do serviço é temporário, então o arquivo é apagado a cada nova publicação ou reinicialização. Quando isso acontece, o sistema recria o banco do zero, com a conta de administrador e os quatro clubes iniciais, e os usuários, comentários e imagens enviados depois disso se perdem. Para guardar os dados, é preciso usar um plano com **Disk** persistente, montá-lo (por exemplo em `/var/data`) e definir `DB_PATH=/var/data/database.db`.

O Render pode deixar o serviço gratuito em repouso quando não há acessos. Por isso, o primeiro acesso depois de um tempo parado pode demorar alguns segundos.

## Como executar no computador

É necessário ter o Node.js 18 ou superior.

```bash
npm install
npm start
```

Depois, acesse [http://localhost:3000](http://localhost:3000). Na primeira execução são criados o banco `database.db`, a conta de administrador, os quatro clubes, as etapas e alguns comentários de exemplo de leitores fictícios. Essas contas fictícias não têm senha conhecida e servem só para mostrar o conteúdo inicial.

Para recomeçar do zero, pare o servidor e apague os arquivos `database.db`, `database.db-shm` e `database.db-wal`.

## Tecnologias

- **Node.js e Express:** servidor e rotas.
- **EJS:** páginas montadas no servidor.
- **HTML e CSS:** estrutura e aparência.
- **SQLite (`better-sqlite3`):** armazenamento dos dados. As imagens de perfil e de capa ficam no próprio banco.
- **express-session** e **better-sqlite3-session-store:** sessão de login.
- **bcryptjs:** criptografia das senhas.
- **multer:** recebimento das imagens enviadas (JPG, PNG, WEBP ou GIF de até 2 MB).

## Organização dos arquivos

```text
clube-leitura/
├── config.js        gêneros, cores de capa e local padrão dos encontros
├── db.js            conexão e criação das tabelas
├── seed.js          conta de administrador e dados iniciais
├── server.js        rotas da aplicação
├── middlewares/
│   └── authMiddleware.js
├── views/           páginas EJS (início, clube, checkpoint, perfil, painel, login, cadastro)
│   └── partials/    cabeçalho, rodapé, capa, avatar, comentário e formulário de clube
├── public/
│   └── style.css
└── README.md
```
