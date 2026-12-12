// Presente em todas as páginas: modo escuro e situação do login no menu.

const armazenamento = (() => {
  try {
    localStorage.setItem("telecall-teste", "1");
    localStorage.removeItem("telecall-teste");
    return localStorage;
  } catch {
    // O navegador bloqueou o armazenamento: vale só até trocar de página.
    const dados = new Map();
    return {
      getItem: (chave) => dados.get(chave) ?? null,
      setItem: (chave, valor) => dados.set(chave, valor),
      removeItem: (chave) => dados.delete(chave)
    };
  }
})();

const contas = Contas.abrir(armazenamento);

function criarElemento(tag, classe, texto) {
  const el = document.createElement(tag);
  el.className = classe;
  el.textContent = texto;
  return el;
}

function desenharMenuDaConta() {
  const menu = document.querySelector("#conta-menu");
  const conta = contas.sessao();
  if (!conta) {
    const entrar = criarElemento("a", "btn btn-azul", "Login");
    entrar.href = "login.html";
    menu.replaceChildren(entrar);
    return;
  }
  const gerenciar = criarElemento("a", "btn btn-azul", "Gerenciar");
  gerenciar.href = "gerenciar.html";
  const sair = criarElemento("button", "btn btn-outline-light", "Sair");
  sair.type = "button";
  sair.addEventListener("click", () => {
    contas.sair();
    location.href = "index.html";
  });
  menu.replaceChildren(criarElemento("span", "", `Olá, ${conta.nome}`), gerenciar, sair);
}
desenharMenuDaConta();

const chaveDoTema = document.querySelector("#tema");
chaveDoTema.checked = document.documentElement.dataset.bsTheme === "dark";
chaveDoTema.addEventListener("change", () => {
  const tema = chaveDoTema.checked ? "dark" : "light";
  document.documentElement.dataset.bsTheme = tema;
  armazenamento.setItem("telecall-tema", tema);
});

// Quem pede menos movimento no sistema troca os banners só pelos botões.
if (matchMedia("(prefers-reduced-motion: reduce)").matches) {
  document.querySelector(".carousel")?.removeAttribute("data-bs-ride");
}

// Botões "Mostrar" ao lado dos campos de senha.
for (const botao of document.querySelectorAll("[data-mostrar]")) {
  const campo = document.getElementById(botao.dataset.mostrar);
  botao.addEventListener("click", () => {
    const mostrar = campo.type === "password";
    campo.type = mostrar ? "text" : "password";
    botao.textContent = mostrar ? "Ocultar" : "Mostrar";
  });
}
