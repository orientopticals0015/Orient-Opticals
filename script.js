const menuToggle = document.querySelector('.menu-toggle');
const mainNav = document.querySelector('.main-nav');

if (menuToggle && mainNav) {
  menuToggle.addEventListener('click', () => {
    const isOpen = menuToggle.getAttribute('aria-expanded') === 'true';
    menuToggle.setAttribute('aria-expanded', String(!isOpen));
    menuToggle.setAttribute('aria-label', isOpen ? 'Open navigation' : 'Close navigation');
    mainNav.classList.toggle('is-open', !isOpen);
  });

  mainNav.querySelectorAll('a').forEach((link) => {
    link.addEventListener('click', () => {
      menuToggle.setAttribute('aria-expanded', 'false');
      menuToggle.setAttribute('aria-label', 'Open navigation');
      mainNav.classList.remove('is-open');
    });
  });
}

document.querySelectorAll('.product-photo, .category-photo-link img').forEach((image) => {
  image.addEventListener('error', () => {
    if (image.dataset.fallbackUsed) return;
    image.dataset.fallbackUsed = 'true';
    const alt = image.alt.toLowerCase();
    if (alt.includes('lens-cleaning spray')) {
      image.src = 'optical-care.svg';
      return;
    }
    const fallback = alt.includes('contact lens')
      ? 'https://images.unsplash.com/photo-1576091160399-112ba8d25d1d?auto=format&fit=crop&w=900&q=85'
      : alt.includes('sunglass')
        ? 'https://images.unsplash.com/photo-1511499767150-a48a237f0083?auto=format&fit=crop&w=900&q=85'
        : 'https://images.unsplash.com/photo-1574258495973-f010dfbb5371?auto=format&fit=crop&w=900&q=85';
    image.src = fallback;
  });
});

const year = document.getElementById('year');
if (year) year.textContent = new Date().getFullYear();

const reviewForm = document.getElementById('review-form');
if (reviewForm) {
  const historyKey = 'orientOpticalsReviews';
  const pendingKey = 'orientOpticalsPendingReviews';
  const list = document.getElementById('review-list');
  const notice = document.getElementById('review-notice');
  const readReviews = (key) => {
    try { return JSON.parse(localStorage.getItem(key) || '[]'); }
    catch { return []; }
  };
  const renderReviews = () => {
    const reviews = readReviews(historyKey).slice().reverse();
    if (!reviews.length) return;
    list.replaceChildren(...reviews.map((review) => {
      const item = document.createElement('article');
      item.className = 'review-entry';
      const rating = document.createElement('strong');
      rating.textContent = `${'★'.repeat(review.rating)}${'☆'.repeat(5 - review.rating)}`;
      const text = document.createElement('span');
      text.textContent = review.text;
      item.append(rating, text);
      return item;
    }));
  };
  renderReviews();

  reviewForm.addEventListener('submit', (event) => {
    event.preventDefault();
    const rating = Number(document.getElementById('review-rating').value);
    const text = document.getElementById('review-text').value.trim();
    if (!text) return;
    const entry = { rating, text, date: new Date().toISOString() };
    const history = readReviews(historyKey);
    history.push(entry);
    localStorage.setItem(historyKey, JSON.stringify(history));
    const pending = readReviews(pendingKey);
    pending.push(entry);
    renderReviews();
    reviewForm.reset();

    if (pending.length >= 5) {
      const batch = pending.slice(0, 5);
      localStorage.setItem(pendingKey, JSON.stringify(pending.slice(5)));
      const average = (batch.reduce((sum, review) => sum + review.rating, 0) / batch.length).toFixed(1);
      const excerpts = batch.map((review, index) => `${index + 1}. ${'★'.repeat(review.rating)} — ${review.text}`).join('\n');
      const message = `Orient Opticals: review digest (5 reviews)\nAverage rating: ${average}/5\n${excerpts}`;
      notice.textContent = 'Five reviews reached. A WhatsApp digest is opening; please check it and tap Send to share it with +91 90632 02735.';
      window.open(`https://wa.me/919063202735?text=${encodeURIComponent(message)}`, '_blank', 'noopener,noreferrer');
    } else {
      const remaining = 5 - pending.length;
      notice.textContent = `Thanks for your feedback! ${remaining} more review${remaining === 1 ? '' : 's'} on this device will complete the next WhatsApp digest.`;
    }
  });
}

