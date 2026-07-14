document.addEventListener('DOMContentLoaded', () => {
  initDonationProgress();
  initNavbarAutoClose();
  initRevealAnimation();
});

function initDonationProgress() {
  const donationCards = document.querySelectorAll('.donation-card');

  donationCards.forEach((card) => {
    const collected = Number(card.dataset.collected || 0);
    const target = Number(card.dataset.target || 0);
    const remaining = Math.max(target - collected, 0);
    const percent = target > 0 ? Math.min((collected / target) * 100, 100) : 0;

    const progressBar = card.querySelector('.progress-bar');
    const percentLabel = card.querySelector('.percent-label');
    const remainingLabel = card.querySelector('.remaining-amount');
    const progressWrapper = card.querySelector('.donation-progress');

    if (remainingLabel) {
      remainingLabel.textContent = formatCurrency(remaining);
    }

    if (percentLabel) {
      percentLabel.textContent = `${percent.toFixed(1)}%`;
    }

    if (progressWrapper) {
      progressWrapper.setAttribute('aria-valuenow', percent.toFixed(1));
    }

    if (progressBar) {
      requestAnimationFrame(() => {
        progressBar.style.width = `${percent}%`;
      });
    }
  });
}

function initNavbarAutoClose() {
  const navLinks = document.querySelectorAll('.navbar .nav-link, .navbar .dropdown-item');
  const navbarCollapseEl = document.getElementById('mainNavbar');

  if (!navbarCollapseEl) return;

  navLinks.forEach((link) => {
    link.addEventListener('click', () => {
      if (window.innerWidth < 1200 && navbarCollapseEl.classList.contains('show')) {
        const collapse = bootstrap.Collapse.getOrCreateInstance(navbarCollapseEl);
        collapse.hide();
      }
    });
  });
}

function initRevealAnimation() {
  const targets = document.querySelectorAll('.announcement-card, .corp-card, .donation-card, .visit-card, .info-panel, .contact-box, .ad-box');

  const observer = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        entry.target.classList.add('show-element');
      }
    });
  }, { threshold: 0.15 });

  targets.forEach((element, index) => {
    element.style.opacity = '0';
    element.style.transform = 'translateY(24px)';
    element.style.transition = `all 0.7s ease ${index % 4 * 0.08}s`;
    observer.observe(element);
  });

  const style = document.createElement('style');
  style.textContent = `.show-element{opacity:1 !important;transform:translateY(0) !important;}`;
  document.head.appendChild(style);
}

function formatCurrency(value) {
  return new Intl.NumberFormat('tr-TR', {
    style: 'currency',
    currency: 'TRY',
    maximumFractionDigits: 0
  }).format(value).replace('₺', '₺');
}
