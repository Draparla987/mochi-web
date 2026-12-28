/* Página para colegios: botones de copiar código e imprimir. */
(() => {
  const aviso = document.getElementById('aviso');
  const decir = t => { aviso.textContent = ''; setTimeout(() => { aviso.textContent = t; }, 30); };
  document.querySelectorAll('[data-codigo]').forEach(b => {
    const app = b.textContent.replace('Copiar el de ', '');
    b.addEventListener('click', async () => {
      try {
        await navigator.clipboard.writeText(b.dataset.codigo);
        decir(`Copiado. Ahora pégalo en Mochi ${app}, en «Para las familias», y pulsa «Cargar código».`);
      } catch (e) {
        prompt('Copia este código:', b.dataset.codigo);
      }
    });
  });
  document.getElementById('imprimir').addEventListener('click', () => print());
})();
