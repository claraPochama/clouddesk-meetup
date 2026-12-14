// The way each block arrives as you scroll.
// Without this script, or with reduced motion switched on, everything is simply visible.
(function () {
  var fill = document.querySelector('.fill');
  var words = [];
  var motion = !window.matchMedia('(prefers-reduced-motion: reduce)').matches && 'IntersectionObserver' in window;

  if (motion) {
    document.documentElement.classList.add('motion');

    var observer = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (!entry.isIntersecting) return;
        entry.target.classList.add('in');
        observer.unobserve(entry.target);
      });
    }, { rootMargin: '0px 0px -8% 0px' });
    document.querySelectorAll('.wipe, .drop').forEach(function (el) { observer.observe(el); });

    // Wrap each word of the big statement so it can light up as you scroll.
    var walker = document.createTreeWalker(fill, NodeFilter.SHOW_TEXT);
    var texts = [];
    while (walker.nextNode()) texts.push(walker.currentNode);
    texts.forEach(function (text) {
      var pieces = document.createDocumentFragment();
      text.data.split(/(\s+)/).forEach(function (piece) {
        if (!piece.trim()) { pieces.append(piece); return; }
        var span = document.createElement('span');
        span.className = 'word';
        span.textContent = piece;
        pieces.append(span);
        words.push(span);
      });
      text.replaceWith(pieces);
    });
  }

  if (!words.length) return;
  var waiting = false;
  function update() {
    waiting = false;
    // Starts as the statement enters; finished by the time all of it is on screen.
    var box = fill.getBoundingClientRect();
    var done = (window.innerHeight * 0.95 - box.top) / Math.max(box.height, 1);
    words.forEach(function (word, n) { word.classList.toggle('on', done >= (n + 1) / words.length); });
  }
  function ask() {
    if (waiting) return;
    waiting = true;
    requestAnimationFrame(update);
  }
  window.addEventListener('scroll', ask, { passive: true });
  window.addEventListener('resize', ask);
  update();
})();
