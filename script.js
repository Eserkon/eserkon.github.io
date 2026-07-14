const donationProjects = [
  {
    title: 'Burs Destek Programı',
    description: 'Başarılı ve ihtiyaç sahibi öğrenciler için düzenli burs desteği sağlayan proje alanı.',
    image: 'assets/hero-group.png',
    collected: 200,
    target: 10000
  },
  {
    title: 'Ulaşım Yardım Fonu',
    description: 'Şehirler arası eğitim ve etkinlik katılımı için ulaşım masraflarına katkı sağlayan fon.',
    image: 'assets/banner-thy.png',
    collected: 200,
    target: 10000
  },
  {
    title: 'Konaklama Destek Paketi',
    description: 'Geçici barınma veya etkinlik dönemlerinde konaklama desteği için oluşturulan kaynak.',
    image: 'assets/banner-ulker.png',
    collected: 200,
    target: 10000
  },
  {
    title: 'Kira Katkı Projesi',
    description: 'Öğrencilerin kira yükünü hafifletmeye yönelik dayanışma ve destek programı.',
    image: 'assets/hero-group.png',
    collected: 200,
    target: 10000
  },
  {
    title: 'Eğitim Materyal Desteği',
    description: 'Kitap, kaynak, kırtasiye ve dijital materyal desteği için bağış alanı.',
    image: 'assets/banner-thy.png',
    collected: 200,
    target: 10000
  },
  {
    title: 'Sosyal Etkinlik Katılımı',
    description: 'Gençlerin kültürel ve sosyal etkinliklere erişimini güçlendirmek için destek bölümü.',
    image: 'assets/banner-ulker.png',
    collected: 200,
    target: 10000
  },
  {
    title: 'Mentorluk ve Rehberlik',
    description: 'Akademik ve kişisel gelişim yolculuğuna rehberlik edecek proje destek havuzu.',
    image: 'assets/hero-group.png',
    collected: 200,
    target: 10000
  },
  {
    title: 'Yaşam Merkezi İyileştirme',
    description: 'Mekânsal iyileştirmeler, donanım ve ortak kullanım alanları için destek bölümü.',
    image: 'assets/logo.png',
    collected: 200,
    target: 10000
  }
];

const donationGrid = document.getElementById('donationGrid');

function formatCurrency(value) {
  return new Intl.NumberFormat('tr-TR', {
    style: 'currency',
    currency: 'TRY',
    maximumFractionDigits: 0
  }).format(value);
}

function renderDonations() {
  if (!donationGrid) return;

  donationGrid.innerHTML = donationProjects.map((project, index) => {
    const remaining = Math.max(project.target - project.collected, 0);
    const percentage = Math.min(Math.round((project.collected / project.target) * 100), 100);

    return `
      <div class="col-md-6 col-xl-3">
        <article class="content-card donation-card h-100 reveal" style="transition-delay:${index * 60}ms">
          <img src="${project.image}" alt="${project.title}" loading="lazy" class="${project.image.includes('logo') ? 'contain-image bg-white' : ''}">
          <h3>${project.title}</h3>
          <p>${project.description}</p>
          <div class="money-grid">
            <div class="money-box">
              <span>Toplanan</span>
              <strong>${formatCurrency(project.collected)}</strong>
            </div>
            <div class="money-box">
              <span>Hedef</span>
              <strong>${formatCurrency(project.target)}</strong>
            </div>
            <div class="money-box">
              <span>Kalan</span>
              <strong>${formatCurrency(remaining)}</strong>
            </div>
          </div>
          <div class="progress-wrapper" aria-label="Bağış ilerleme çubuğu">
            <div class="progress-bar-custom" data-progress="${percentage}"></div>
          </div>
          <div class="progress-label">
            <span>İlerleme</span>
            <strong>%${percentage}</strong>
          </div>
          <a href="#" class="btn-donate">Bağış Yap</a>
        </article>
      </div>
    `;
  }).join('');
}

function activateProgressBars() {
  document.querySelectorAll('.progress-bar-custom').forEach((bar) => {
    const progress = bar.getAttribute('data-progress') || 0;
    requestAnimationFrame(() => {
      bar.style.width = `${progress}%`;
    });
  });
}

function setupRevealAnimations() {
  const revealElements = document.querySelectorAll('.reveal');

  const observer = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        entry.target.classList.add('active');
      }
    });
  }, {
    threshold: 0.12
  });

  revealElements.forEach((el) => observer.observe(el));
}

function closeNavbarOnClick() {
  const navLinks = document.querySelectorAll('.navbar-collapse .nav-link, .navbar-collapse .dropdown-item');
  const navbarCollapse = document.getElementById('navbarContent');

  navLinks.forEach((link) => {
    link.addEventListener('click', () => {
      if (window.innerWidth < 1200 && navbarCollapse.classList.contains('show')) {
        bootstrap.Collapse.getOrCreateInstance(navbarCollapse).hide();
      }
    });
  });
}

document.addEventListener('DOMContentLoaded', () => {
  renderDonations();
  setupRevealAnimations();
  closeNavbarOnClick();

  setTimeout(() => {
    activateProgressBars();
    setupRevealAnimations();
  }, 120);
});
