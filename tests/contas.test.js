"use strict";

const test = require("node:test");
const assert = require("node:assert/strict");
const Contas = require("../assets/js/contas.js");

function memoria() {
  const dados = new Map();
  return {
    getItem: (k) => (dados.has(k) ? dados.get(k) : null),
    setItem: (k, v) => dados.set(k, String(v)),
    removeItem: (k) => dados.delete(k),
    tudo: () => [...dados.values()].join(" ")
  };
}

const ANA = { nome: "Ana Souza", usuario: "anasouza", email: "ana@exemplo.com", senha: "segredo123" };

test("cadastrar e entrar", async () => {
  const contas = Contas.abrir(memoria());
  await contas.cadastrar(ANA);
  assert.equal(contas.sessao(), null);
  assert.deepEqual(await contas.entrar("anasouza", "segredo123"), { nome: "Ana Souza", usuario: "anasouza", email: "ana@exemplo.com" });
  assert.equal(contas.sessao().nome, "Ana Souza");
  contas.sair();
  assert.equal(contas.sessao(), null);
});

test("a senha nunca é salva nem devolvida", async () => {
  const armazenamento = memoria();
  const contas = Contas.abrir(armazenamento);
  await contas.cadastrar(ANA);
  await contas.entrar("anasouza", "segredo123");
  assert.ok(!armazenamento.tudo().includes("segredo123"));
  assert.deepEqual(Object.keys(contas.listar()[0]), ["nome", "usuario", "email"]);
});

test("entrar recusa senha errada, usuário inexistente e campos vazios", async () => {
  const contas = Contas.abrir(memoria());
  assert.equal(await contas.entrar("", ""), null);
  await contas.cadastrar(ANA);
  assert.equal(await contas.entrar("anasouza", "errada"), null);
  assert.equal(await contas.entrar("outra", "segredo123"), null);
  assert.equal(await contas.entrar("", ""), null);
  assert.equal(contas.sessao(), null);
});

test("usuário repetido é recusado, mesmo com maiúsculas ou espaços", async () => {
  const contas = Contas.abrir(memoria());
  await contas.cadastrar(ANA);
  await assert.rejects(contas.cadastrar({ ...ANA, usuario: " AnaSouza " }), /já existe/);
  assert.equal(contas.listar().length, 1);
});

test("alterar muda nome e e-mail sem perder a senha", async () => {
  const contas = Contas.abrir(memoria());
  await contas.cadastrar(ANA);
  contas.alterar("anasouza", { nome: "Ana Lima", email: "lima@exemplo.com" });
  assert.deepEqual(contas.listar(), [{ nome: "Ana Lima", usuario: "anasouza", email: "lima@exemplo.com" }]);
  assert.ok(await contas.entrar("anasouza", "segredo123"));
});

test("excluir a conta em uso encerra a sessão", async () => {
  const contas = Contas.abrir(memoria());
  await contas.cadastrar(ANA);
  await contas.entrar("anasouza", "segredo123");
  contas.excluir("anasouza");
  assert.deepEqual(contas.listar(), []);
  assert.equal(contas.sessao(), null);
});

test("dados corrompidos não derrubam a página", () => {
  for (const texto of ["{", "null", "7", '{"a":1}', "[null, 3, {}]"]) {
    const armazenamento = memoria();
    armazenamento.setItem("telecall-contas", texto);
    armazenamento.setItem("telecall-sessao", "alguem");
    const contas = Contas.abrir(armazenamento);
    assert.deepEqual(contas.listar(), [], texto);
    assert.equal(contas.sessao(), null);
  }
});
