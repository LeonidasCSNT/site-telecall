"use strict";

const test = require("node:test");
const assert = require("node:assert/strict");
const { REGRAS, mascaraCPF, mascaraTelefone } = require("../assets/js/validacao.js");

const HOJE = "2026-12-12";
const valido = (campo, valor, outros = {}) => REGRAS[campo](valor, { hoje: HOJE, ...outros }) === "";

test("máscara de CPF acompanha a digitação", () => {
  assert.equal(mascaraCPF("123"), "123");
  assert.equal(mascaraCPF("1234"), "123.4");
  assert.equal(mascaraCPF("12345678901"), "123.456.789-01");
  assert.equal(mascaraCPF("123.456.789-01999"), "123.456.789-01");
  assert.equal(mascaraCPF("abc"), "");
});

test("máscara de telefone aceita fixo e celular", () => {
  assert.equal(mascaraTelefone("21"), "21");
  assert.equal(mascaraTelefone("2122223333"), "(21) 2222-3333");
  assert.equal(mascaraTelefone("21922223333"), "(21) 92222-3333");
  assert.equal(mascaraTelefone("219222233339"), "(21) 92222-3333");
});

test("textos exigem o tamanho mínimo, sem contar espaços nas pontas", () => {
  assert.ok(valido("nome", "Ana"));
  assert.ok(!valido("nome", "An "));
  assert.ok(!valido("mae", ""));
  assert.ok(valido("endereco", "Rua A, 10"));
  assert.ok(!valido("endereco", "Rua A"));
});

test("usuário tem de 5 a 20 letras, números, ponto ou traço", () => {
  assert.ok(valido("usuario", "ana.souza"));
  for (const v of ["ana", "ana souza", "a".repeat(21), "<b>ana</b>"]) assert.ok(!valido("usuario", v), v);
});

test("e-mail precisa de nome, arroba e domínio", () => {
  assert.ok(valido("email", "ana@exemplo.com"));
  for (const v of ["", "ana", "ana@", "@exemplo.com", "ana@exemplo", "a b@exemplo.com"]) assert.ok(!valido("email", v), v);
});

test("CPF, celular e telefone exigem todos os números", () => {
  assert.ok(valido("cpf", "123.456.789-01"));
  assert.ok(!valido("cpf", "123.456.789-0"));
  assert.ok(valido("celular", "(21) 92222-3333"));
  assert.ok(!valido("celular", "(21) 2222-3333"));
  assert.ok(valido("telefone", "(21) 2222-3333"));
  assert.ok(!valido("telefone", "(21) 3030"));
});

test("nascimento não pode ser vazio, futuro nem anterior a 1900", () => {
  assert.ok(valido("nascimento", "1999-05-20"));
  for (const v of ["", "2026-12-13", "1899-12-31"]) assert.ok(!valido("nascimento", v), v);
});

test("senha tem 6 caracteres e a confirmação precisa ser igual", () => {
  assert.ok(valido("senha", "123456"));
  assert.ok(!valido("senha", "12345"));
  assert.ok(valido("confirmacao", "123456", { senha: "123456" }));
  assert.ok(!valido("confirmacao", "123457", { senha: "123456" }));
  assert.ok(!valido("confirmacao", "", { senha: "" }));
});
