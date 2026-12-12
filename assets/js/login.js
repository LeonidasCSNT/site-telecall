// Tela de login.

(() => {
  "use strict";

  const formulario = document.querySelector("#form-login");
  const usuario = document.querySelector("#usuario");
  const senha = document.querySelector("#senha");
  const mensagem = document.querySelector("#mensagem");
  const DEMO = { nome: "Visitante", usuario: "visitante", email: "visitante@exemplo.com", senha: "demonstracao" };

  if (new URLSearchParams(location.search).has("cadastrado")) {
    mensagem.className = "mensagem alert alert-success";
    mensagem.textContent = "Cadastro feito. Agora entre com seu usuário e sua senha.";
  }

  formulario.addEventListener("submit", async (evento) => {
    evento.preventDefault();
    if (await contas.entrar(usuario.value, senha.value)) {
      location.href = "index.html";
      return;
    }
    mensagem.className = "mensagem alert alert-danger";
    mensagem.textContent = "Usuário ou senha incorretos.";
    usuario.focus();
  });

  document.querySelector("#demonstracao").addEventListener("click", async () => {
    // Se alguém cadastrou "visitante" com outra senha, a conta é refeita.
    if (!(await contas.entrar(DEMO.usuario, DEMO.senha))) {
      contas.excluir(DEMO.usuario);
      await contas.cadastrar(DEMO);
      await contas.entrar(DEMO.usuario, DEMO.senha);
    }
    location.href = "gerenciar.html";
  });
})();
