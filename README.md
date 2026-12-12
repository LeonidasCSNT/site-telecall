# Site Telecall (projeto acadêmico)

Site de uma empresa de telefonia, feito na faculdade com HTML, CSS, JavaScript e Bootstrap.

**Testar:** https://leonidascsnt.github.io/site-telecall/

Este projeto não tem vínculo com a Telecall. A marca, os banners e as imagens dos serviços pertencem à empresa e aparecem só para fins de estudo.

## O que faz

- Apresenta os serviços em páginas separadas, com banners na entrada.
- Cadastro que confere cada campo enquanto a pessoa digita.
- Login, saída e uma tabela para alterar e excluir usuários.
- Modo escuro em todas as páginas.

Para ver tudo sem digitar nada, abra o login e clique em **Usar conta de demonstração**.

## Sobre as contas

Elas ficam só no navegador de quem usa. A senha não é salva: fica apenas um hash PBKDF2 com sal. CPF, endereço e telefones são conferidos e descartados. Isto é uma demonstração e não substitui um servidor de autenticação.

## O que mudou desde a versão da faculdade

- O login aceitava campos vazios, e a senha ficava salva em texto puro e aparecia na tabela.
- O cadastro ignorava erros em CPF, endereço, data e telefones, e aceitava usuários repetidos.
- O modo escuro parava de funcionar para quem não tinha feito login.
- As páginas não se ajustavam ao celular.
- Arquivos CSS e JavaScript repetidos viraram um só.

## Rodar no computador

Abra o arquivo `index.html`. É preciso internet para carregar o Bootstrap.

## Testes

Precisa do Node.js 22.

```
npm test
```

## Organização

- `assets/js/contas.js`: cadastro, login e sessão
- `assets/js/validacao.js`: regras e máscaras dos campos
- `assets/js/comum.js` e `tema.js`: menu e modo escuro
- `assets/js/login.js`, `cadastro.js` e `gerenciar.js`: cada tela
- `tests`: testes automáticos
