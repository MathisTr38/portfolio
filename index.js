/* 1) Bouton « retour en haut » : visible après 700 px de défilement.
   Le script est chargé avec `defer` sur toutes les pages et ne plante pas
   si le bouton est absent. */
(() => {
  const button = document.querySelector('.back-to-top');
  if (!button) return;

  const update = () => button.classList.toggle('is-visible', window.scrollY > 700);

  window.addEventListener('scroll', update, { passive: true });
  update();
})();

/* 2) Visionneuse d'images : un clic sur une image d'une galerie l'ouvre en grand
   sur la page (flèches ← → et Échap). Sans JavaScript, le lien ouvre l'image dans un
   nouvel onglet. Les liens vers des PDF (plans d'usinage) ne sont pas concernés. */
(() => {
  const links = [...document.querySelectorAll('.gallery__link')]
    .filter((a) => /\.(png|jpe?g|webp|gif)$/i.test(a.getAttribute('href')));
  if (!links.length || typeof HTMLDialogElement === 'undefined') return;

  const en = document.documentElement.lang === 'en';
  const dialog = document.createElement('dialog');
  dialog.className = 'lightbox';
  dialog.setAttribute('aria-label', en ? 'Enlarged image' : 'Image agrandie');
  dialog.innerHTML =
    `<button type="button" class="lightbox__btn lightbox__close" data-act="close" aria-label="${en ? 'Close' : 'Fermer'}">&times;</button>` +
    `<button type="button" class="lightbox__btn lightbox__prev" data-act="prev" aria-label="${en ? 'Previous image' : 'Image précédente'}">&#8249;</button>` +
    `<img class="lightbox__img" alt="" />` +
    `<p class="lightbox__caption"></p>` +
    `<button type="button" class="lightbox__btn lightbox__next" data-act="next" aria-label="${en ? 'Next image' : 'Image suivante'}">&#8250;</button>`;
  document.body.appendChild(dialog);

  const img = dialog.querySelector('.lightbox__img');
  const caption = dialog.querySelector('.lightbox__caption');
  let current = 0;

  const show = (n) => {
    current = (n + links.length) % links.length;
    const link = links[current];
    const thumb = link.querySelector('img');
    const figcaption = link.parentElement.querySelector('figcaption');
    img.src = link.getAttribute('href');
    img.alt = thumb ? thumb.alt : '';
    caption.textContent = figcaption ? figcaption.textContent : '';
  };

  links.forEach((link, n) => {
    link.classList.add('is-zoomable');
    link.addEventListener('click', (e) => { e.preventDefault(); show(n); dialog.showModal(); });
  });

  if (links.length < 2) dialog.querySelectorAll('.lightbox__prev, .lightbox__next').forEach((b) => b.remove());

  dialog.addEventListener('click', (e) => {
    const act = e.target.closest('[data-act]')?.dataset.act;
    if (act === 'close' || e.target === dialog) dialog.close();
    else if (act === 'prev') show(current - 1);
    else if (act === 'next') show(current + 1);
  });
  dialog.addEventListener('keydown', (e) => {
    if (links.length < 2) return;
    if (e.key === 'ArrowLeft') show(current - 1);
    if (e.key === 'ArrowRight') show(current + 1);
  });
})();
