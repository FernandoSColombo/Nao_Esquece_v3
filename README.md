# Não Esquece v3

Aplicação web de organização pessoal, tarefas e calendário desenvolvida para centralizar o acompanhamento diário de atividades com autenticação de usuários e persistência em banco de dados relacional. O projeto reúne telas dedicadas a cadastro, login, visão do dia, tarefas e calendário integradas a rotas em PHP e scripts SQL.

## Funcionalidades

* **Autenticação e sessão:** Cadastro e login de usuários com controle de sessão e encerramento de acesso no servidor.
* **Gestão de tarefas e calendário:** Visualização e organização de tarefas em telas específicas do dia, lista geral e calendário, com criação, edição, exclusão e manipulação de datas.
* **Persistência em banco de dados:** Endpoints em PHP para conexão, consulta e gravação de dados, acompanhados de script SQL para estruturação do banco.

## Tecnologias e Estrutura

* **Linguagens e ferramentas:** HTML, CSS, JavaScript, PHP e SQL, com tipografia em fonte local (`Inter-latin.woff2`) e ícones vetoriais/imagens.
* **Organização dos arquivos:** O diretório `nao-esquece-v3` separa `Banco de Dados/` (`naoesquece.sql`), `Cadastro/`, `Login/`, `Pagina_Inicial/` (páginas `Hoje`, `Tarefas` e `Calendario` com seus respectivos estilos e scripts), `Php/` (arquivos de conexão, sessão, login, cadastro, datas, usuário e tarefas), `Fontes/`, `Imagens/` e `requisicoes.js`.

## Como Executar

1. Clone ou baixe este repositório para a sua máquina local.
2. Prepare o ambiente conforme o tipo do projeto:
   * Inicie um servidor local com suporte a PHP e banco SQL (como XAMPP ou WAMP).
   * Crie o banco de dados e importe o arquivo `nao-esquece-v3/Banco de Dados/naoesquece.sql` no gerenciador SQL.
   * Coloque a pasta do projeto dentro do diretório público do servidor local e abra a aplicação no navegador pelo endereço `http://localhost/...`.
3. Teste os fluxos principais cadastrando um usuário, realizando o login e criando ou gerenciando tarefas nas abas disponíveis.

## Aprendizados

Este projeto consolidou na prática a integração entre interface front-end, requisições assíncronas em JavaScript, regras de sessão e manipulação de dados no back-end em PHP e modelagem de tabelas em SQL.
