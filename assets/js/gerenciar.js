// Tabela de usuários: listar, alterar e excluir.

(() => {
  "use strict";

  const { REGRAS } = Validacao;
  const corpo = document.querySelector("#usuarios tbody");
  const formulario = document.querySelector("#form-alterar");
  const situacao = document.querySelector("#situacao");
  let janela; // criada no primeiro uso, quando o Bootstrap já carregou
  let emEdicao = null;

  function criarBotao(classe, texto, descricao, acao) {
    const botao = criarElemento("button", `btn btn-sm ${classe}`, texto);
    botao.type = "button";
    botao.setAttribute("aria-label", descricao);
    botao.addEventListener("click", acao);
    return botao;
  }

  function desenhar() {
    const logado = Boolean(contas.sessao());
    document.querySelector("#sem-login").hidden = logado;
    document.querySelector("#com-login").hidden = !logado;
    if (!logado) return;

    corpo.replaceChildren(...contas.listar().map((conta) => {
      const linha = document.createElement("tr");
      const acoes = document.createElement("td");
      acoes.append(
        criarBotao("btn-azul me-2", "Alterar", `Alterar ${conta.nome}`, () => abrirEdicao(conta)),
        criarBotao("btn-outline-light", "Excluir", `Excluir ${conta.nome}`, () => excluir(conta))
      );
      linha.append(criarElemento("td", "", conta.usuario), criarElemento("td", "", conta.nome), criarElemento("td", "", conta.email), acoes);
      return linha;
    }));
  }

  function abrirEdicao(conta) {
    emEdicao = conta.usuario;
    for (const nome of ["nome", "email"]) {
      formulario.elements[nome].value = conta[nome];
      conferir(formulario.elements[nome]);
    }
    janela ??= new bootstrap.Modal("#janela-alterar");
    janela.show();
  }

  function conferir(input) {
    const erro = REGRAS[input.id](input.value, {});
    input.classList.toggle("is-invalid", Boolean(erro));
    input.setAttribute("aria-invalid", String(Boolean(erro)));
    document.getElementById(`erro-${input.id}`).textContent = erro;
    return !erro;
  }

  function excluir(conta) {
    if (!confirm(`Excluir a conta de ${conta.nome}? Não dá para desfazer.`)) return;
    contas.excluir(conta.usuario);
    desenharMenuDaConta();
    desenhar();
    situacao.textContent = `Conta de ${conta.nome} excluída.`;
    situacao.focus();
  }

  for (const nome of ["nome", "email"]) {
    formulario.elements[nome].addEventListener("input", (evento) => conferir(evento.target));
  }
  formulario.addEventListener("submit", (evento) => {
    evento.preventDefault();
    const { nome, email } = formulario.elements;
    const errados = [nome, email].filter((input) => !conferir(input));
    if (errados.length) {
      errados[0].focus();
      return;
    }
    contas.alterar(emEdicao, { nome: nome.value, email: email.value });
    janela.hide();
    desenharMenuDaConta();
    desenhar();
    situacao.textContent = "Alterações salvas.";
  });
  document.querySelector("#janela-alterar").addEventListener("hidden.bs.modal", () => situacao.focus());

  desenhar();
})();
