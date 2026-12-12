// Contas de demonstração, guardadas só no navegador de quem usa.
// Isto não substitui um servidor: serve para mostrar o fluxo de cadastro e login.

const Contas = (() => {
  "use strict";

  const CHAVE_CONTAS = "telecall-contas";
  const CHAVE_SESSAO = "telecall-sessao";
  const REPETICOES = 210000;

  const paraTexto = (bytes) => btoa(String.fromCharCode(...new Uint8Array(bytes)));
  const paraBytes = (texto) => Uint8Array.from(atob(texto), (c) => c.charCodeAt(0));
  const normalizar = (usuario) => usuario.trim().toLowerCase();

  // Guarda-se o resultado desta conta, nunca a senha.
  async function embaralhar(senha, sal) {
    const chave = await crypto.subtle.importKey("raw", new TextEncoder().encode(senha), "PBKDF2", false, ["deriveBits"]);
    const bits = await crypto.subtle.deriveBits({ name: "PBKDF2", hash: "SHA-256", salt: sal, iterations: REPETICOES }, chave, 256);
    return paraTexto(bits);
  }

  const publica = ({ nome, usuario, email }) => ({ nome, usuario, email });
  const contaValida = (c) => c && ["nome", "usuario", "email", "sal", "hash"].every((campo) => typeof c[campo] === "string");

  function abrir(armazenamento) {
    function ler() {
      try {
        const contas = JSON.parse(armazenamento.getItem(CHAVE_CONTAS));
        return Array.isArray(contas) ? contas.filter(contaValida) : [];
      } catch {
        return [];
      }
    }
    const gravar = (contas) => armazenamento.setItem(CHAVE_CONTAS, JSON.stringify(contas));
    const achar = (usuario) => ler().find((c) => c.usuario === normalizar(usuario));

    async function cadastrar({ nome, usuario, email, senha }) {
      if (achar(usuario)) throw new Error("Esse usuário já existe. Escolha outro.");
      const sal = crypto.getRandomValues(new Uint8Array(16));
      const hash = await embaralhar(senha, sal);
      gravar([...ler(), { nome: nome.trim(), usuario: normalizar(usuario), email: email.trim(), sal: paraTexto(sal), hash }]);
    }

    async function entrar(usuario, senha) {
      const conta = achar(usuario);
      if (!conta || (await embaralhar(senha, paraBytes(conta.sal))) !== conta.hash) return null;
      armazenamento.setItem(CHAVE_SESSAO, conta.usuario);
      return publica(conta);
    }

    function sessao() {
      const conta = achar(armazenamento.getItem(CHAVE_SESSAO) || "");
      return conta ? publica(conta) : null;
    }

    const sair = () => armazenamento.removeItem(CHAVE_SESSAO);
    const listar = () => ler().map(publica);

    function alterar(usuario, { nome, email }) {
      gravar(ler().map((c) => (c.usuario === usuario ? { ...c, nome: nome.trim(), email: email.trim() } : c)));
    }

    function excluir(usuario) {
      if (armazenamento.getItem(CHAVE_SESSAO) === usuario) sair();
      gravar(ler().filter((c) => c.usuario !== usuario));
    }

    return { cadastrar, entrar, sessao, sair, listar, alterar, excluir, existe: (usuario) => Boolean(achar(usuario)) };
  }

  return { abrir };
})();

// Os testes rodam no Node.js; no navegador este trecho é ignorado.
if (typeof module !== "undefined") module.exports = Contas;
