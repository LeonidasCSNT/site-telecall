// Regras dos campos, sem nada de tela.
// Cada regra devolve a mensagem de erro, ou "" quando o valor serve.

const Validacao = (() => {
  "use strict";

  const numeros = (texto) => texto.replace(/\D/g, "");

  function mascaraCPF(texto) {
    return numeros(texto).slice(0, 11)
      .replace(/^(\d{3})(\d)/, "$1.$2")
      .replace(/^(\d{3}\.\d{3})(\d)/, "$1.$2")
      .replace(/^(\d{3}\.\d{3}\.\d{3})(\d)/, "$1-$2");
  }

  function mascaraTelefone(texto) {
    return numeros(texto).slice(0, 11)
      .replace(/^(\d{2})(\d)/, "($1) $2")
      .replace(/(\d{4,5})(\d{4})$/, "$1-$2");
  }

  const minimo = (quantos) => (valor) =>
    valor.trim().length >= quantos ? "" : `Digite pelo menos ${quantos} caracteres.`;
  const comNumeros = (minimoDeNumeros) => (valor) =>
    numeros(valor).length >= minimoDeNumeros ? "" : `Digite os ${minimoDeNumeros} números.`;

  const REGRAS = {
    nome: minimo(3),
    mae: minimo(3),
    endereco: minimo(7),
    senha: (valor) => (valor.length >= 6 ? "" : "Use pelo menos 6 caracteres."),
    confirmacao: (valor, { senha }) => (valor && valor === senha ? "" : "As senhas não são iguais."),
    usuario: (valor) => (/^[\p{L}\d._-]{5,20}$/u.test(valor.trim()) ? "" : "Use de 5 a 20 letras, números, ponto ou traço."),
    email: (valor) => (/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(valor.trim()) ? "" : "Digite um e-mail como nome@exemplo.com."),
    cpf: comNumeros(11),
    celular: comNumeros(11),
    telefone: comNumeros(10),
    // Datas no formato AAAA-MM-DD podem ser comparadas como texto.
    nascimento: (valor, { hoje }) => (valor >= "1900-01-01" && valor <= hoje ? "" : "Escolha uma data que já passou.")
  };

  return { REGRAS, mascaraCPF, mascaraTelefone };
})();

if (typeof module !== "undefined") module.exports = Validacao;
