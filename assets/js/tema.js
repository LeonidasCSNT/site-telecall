// Roda antes de a página aparecer, para o modo escuro não piscar em branco.
try {
  if (localStorage.getItem("telecall-tema") === "dark") document.documentElement.dataset.bsTheme = "dark";
} catch { /* armazenamento bloqueado: segue no tema claro */ }
