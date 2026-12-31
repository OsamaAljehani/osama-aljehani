(() => {
  const section = document.querySelector('.reading-selection');
  const count = section.querySelector('.reading-dial b');
  const label = section.querySelector('.reading-dial small');
  const caption = section.querySelector('.reading-caption');
  const total = count.textContent;
  const heading = label.textContent;
  const links = [...section.querySelectorAll('.sample-wall a')];
  function show(link) {
    count.textContent = link ? link.querySelector('sup').textContent : total;
    label.textContent = link ? 'رقم الكتاب' : heading;
    caption.textContent = link ? link.dataset.author + '  ·  ' + link.dataset.subject : '';
    section.style.setProperty('--angle', link ? (links.indexOf(link) + 1) * 60 + 'deg' : '0deg');
    section.classList.toggle('tracking', !!link);
  }
  for (const link of links) {
    link.addEventListener('focus', () => show(link));
    link.addEventListener('blur', () => show(null));
    link.addEventListener('pointerenter', e => { if (e.pointerType === 'mouse') show(link); });
    link.addEventListener('pointerleave', () => show(links.find(a => a === document.activeElement)));
  }
})();
