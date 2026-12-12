// Tela de cadastro: confere cada campo enquanto a pessoa digita.

(() => {
  "use strict";

  const { REGRAS, mascaraCPF, mascaraTelefone } = Validacao;
  const formulario = document.querySelector("#form-cadastro");
  const mensagem = document.querySelector("#mensagem");
  const campo = (nome) => document.getElementById(nome);
  const campos = Object.keys(REGRAS).map(campo);

  const agora = new Date();
  const hoje = [agora.getFullYear(), agora.getMonth() + 1, agora.getDate()]
    .map((n) => String(n).padStart(2, "0")).join("-");
  campo("nascimento").max = hoje;

  function conferir(input) {
    const erro = REGRAS[input.id](input.value, { hoje, senha: campo("senha").value });
    input.classList.toggle("is-invalid", Boolean(erro));
    input.classList.toggle("is-valid", !erro);
    input.setAttribute("aria-invalid", String(Boolean(erro)));
    document.getElementById(`erro-${input.id}`).textContent = erro;
    return !erro;
  }

  // Só reescreve o campo com o cursor no fim, para não atrapalhar correções no meio.
  function aplicarMascara(input, mascara) {
    if (input.selectionStart === input.value.length) input.value = mascara(input.value);
  }
  const MASCARAS = { cpf: mascaraCPF, celular: mascaraTelefone, telefone: mascaraTelefone };

  for (const input of campos) {
    input.addEventListener("input", () => {
      if (MASCARAS[input.id]) aplicarMascara(input, MASCARAS[input.id]);
      conferir(input);
      if (input.id === "senha" && campo("confirmacao").value) conferir(campo("confirmacao"));
    });
    input.addEventListener("change", () => {
      if (MASCARAS[input.id]) input.value = MASCARAS[input.id](input.value);
      conferir(input);
    });
  }

  function mostrarErro(texto) {
    mensagem.textContent = texto;
  }

  formulario.addEventListener("submit", async (evento) => {
    evento.preventDefault();
    const errados = campos.filter((input) => !conferir(input));
    const sexo = formulario.elements.sexo;
    if (!sexo.value) errados.push(sexo[0]);
    document.querySelector("#erro-sexo").hidden = Boolean(sexo.value);
    if (errados.length) {
      mostrarErro("Confira os campos destacados antes de cadastrar.");
      errados[0].focus();
      return;
    }

    const botao = document.querySelector("#cadastrar");
    botao.disabled = true;
    try {
      await contas.cadastrar({
        nome: campo("nome").value,
        usuario: campo("usuario").value,
        email: campo("email").value,
        senha: campo("senha").value
      });
      location.href = "login.html?cadastrado";
    } catch (erro) {
      mostrarErro(erro.message);
      campo("usuario").focus();
      botao.disabled = false;
    }
  });

  document.querySelector("#preencher").addEventListener("click", () => {
    let numero = 1;
    while (contas.existe(`exemplo${numero}`)) numero++;
    const inventados = {
      nome: "Pessoa de Exemplo", email: `exemplo${numero}@exemplo.com`, nascimento: "2000-01-01",
      mae: "Mãe de Exemplo", cpf: "000.000.000-00", endereco: "Rua Inventada, 100",
      celular: "(00) 00000-0000", telefone: "(00) 0000-0000",
      usuario: `exemplo${numero}`, senha: "exemplo123", confirmacao: "exemplo123"
    };
    for (const [nome, valor] of Object.entries(inventados)) campo(nome).value = valor;
    document.querySelector("#sexo-outro").checked = true;
    document.querySelector("#erro-sexo").hidden = true;
    campos.forEach(conferir);
    mostrarErro("");
    document.querySelector("#cadastrar").focus();
  });
})();
