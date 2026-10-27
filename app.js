const tabButtons = document.querySelectorAll('.tab-btn');
const tabPanels = document.querySelectorAll('.tab-panel');
const globalAlert = document.getElementById('globalAlert');
const supportSelect = document.getElementById('d_destek_turu');
const paymentSelect = document.getElementById('d_odeme');

function showAlert(message, type = 'info') {
  globalAlert.textContent = message;
  globalAlert.className = `alert ${type}`;
  globalAlert.hidden = false;
  window.scrollTo({ top: 0, behavior: 'smooth' });

  clearTimeout(showAlert.timer);
  showAlert.timer = setTimeout(() => {
    globalAlert.hidden = true;
  }, 5000);
}

function setActiveTab(tabName) {
  tabButtons.forEach((button) => {
    const isActive = button.dataset.tab === tabName;
    button.classList.toggle('active', isActive);
    button.setAttribute('aria-selected', String(isActive));
  });

  tabPanels.forEach((panel) => {
    const isActive = panel.id === tabName;
    panel.classList.toggle('active', isActive);
    panel.hidden = !isActive;
  });
}

tabButtons.forEach((button) => {
  button.addEventListener('click', () => setActiveTab(button.dataset.tab));
});

function normalizePhone(value) {
  return value.replace(/\D/g, '').slice(0, 11);
}

function formatPhoneInput(input) {
  const digits = normalizePhone(input.value);
  let formatted = digits;

  if (digits.length > 4 && digits.length <= 7) {
    formatted = `${digits.slice(0, 4)} ${digits.slice(4)}`;
  } else if (digits.length > 7 && digits.length <= 9) {
    formatted = `${digits.slice(0, 4)} ${digits.slice(4, 7)} ${digits.slice(7)}`;
  } else if (digits.length > 9) {
    formatted = `${digits.slice(0, 4)} ${digits.slice(4, 7)} ${digits.slice(7, 9)} ${digits.slice(9, 11)}`;
  }

  input.value = formatted.trim();
}

function validateField(field) {
  const wrapper = field.closest('.field') || field.closest('.check-row');
  const errorBox = field.closest('.field')?.querySelector('.error-text');
  let message = '';

  if (field.type === 'checkbox') {
    if (field.required && !field.checked) {
      message = 'Devam etmek için bu onayı vermelisiniz.';
    }
    return message;
  }

  const value = field.value.trim();

  if (field.required && !value) {
    message = 'Bu alan zorunludur.';
  } else if (field.type === 'email' && value) {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(value)) message = 'Geçerli bir e-posta adresi girin.';
  } else if (field.dataset.type === 'phone' && value) {
    const digits = normalizePhone(value);
    if (digits.length < 10) message = 'Geçerli bir telefon numarası girin.';
  } else if (field.dataset.type === 'tc' && value) {
    const digits = value.replace(/\D/g, '');
    if (digits.length !== 11) message = 'TC Kimlik No 11 haneli olmalıdır.';
  } else if (field.minLength && value && value.length < Number(field.minLength)) {
    message = `En az ${field.minLength} karakter girin.`;
  }

  if (wrapper?.classList && wrapper.classList.contains('field')) {
    wrapper.classList.toggle('is-error', Boolean(message));
  }

  if (errorBox) {
    errorBox.textContent = message;
  }

  return message;
}

function bindValidation(form) {
  const fields = form.querySelectorAll('input, select, textarea');

  fields.forEach((field) => {
    if (field.dataset.type === 'phone') {
      field.addEventListener('input', () => formatPhoneInput(field));
    }

    field.addEventListener('blur', () => validateField(field));
    field.addEventListener('change', () => validateField(field));
  });

  form.addEventListener('submit', async (event) => {
    event.preventDefault();
    const submitButton = form.querySelector('button[type="submit"]');
    const allFields = [...fields];
    const errors = allFields.map(validateField).filter(Boolean);

    if (errors.length) {
      showAlert('Lütfen eksik veya hatalı alanları kontrol edin.', 'error');
      return;
    }

    submitButton.disabled = true;
    const originalText = submitButton.textContent;
    submitButton.textContent = 'Gönderiliyor...';

    try {
      const workerUrl = 'https://tiny-meadow-871e.eserkon-yasam-merkezi.workers.dev';

      // Sizin orijinal FormData yapınızı Cloudflare Worker'ın okuyabileceği JSON nesnesine çevirdik:
      const formData = new FormData(form);
      const jsonData = {};
      formData.forEach((value, key) => { jsonData[key] = value; });

      const response = await fetch(workerUrl, {
        method: 'POST',
        headers: { 
          'Content-Type': 'application/json',
          'Accept': 'application/json' 
        },
        body: JSON.stringify(jsonData)
      });

      if (!response.ok) throw new Error('request_failed');

      form.reset();
      clearFormUI(form);
      updateSupportFields();
      updatePaymentPanel();
      showAlert('✅ Formunuz başarıyla iletildi.', 'success');
    } catch (error) {
      showAlert('Bağlantı veya gönderim hatası oluştu. Lütfen tekrar deneyin.', 'error');
    } finally {
      submitButton.disabled = false;
      submitButton.textContent = originalText;
    }
  });
}

function clearFormUI(form) {
  form.querySelectorAll('.field').forEach((field) => field.classList.remove('is-error'));
  form.querySelectorAll('.error-text').forEach((box) => (box.textContent = ''));
}

function updateSupportFields() {
  const current = supportSelect?.value || '';
  document.querySelectorAll('.dynamic-fields').forEach((block) => {
    const allowed = (block.dataset.support || '').split(' ');
    const isActive = current && allowed.includes(current);
    block.classList.toggle('active', isActive);

    block.querySelectorAll('input, select, textarea').forEach((input) => {
      if (!isActive) {
        input.value = '';
      }
    });
  });
}

function updatePaymentPanel() {
  const current = paymentSelect?.value || '';
  document.querySelectorAll('.payment-panel').forEach((panel) => {
    panel.classList.toggle('active', panel.dataset.payment === current);
  });
}

if (supportSelect) {
  supportSelect.addEventListener('change', updateSupportFields);
  updateSupportFields();
}

if (paymentSelect) {
  paymentSelect.addEventListener('change', updatePaymentPanel);
  updatePaymentPanel();
}

document.querySelectorAll('.smart-form').forEach(bindValidation);
setActiveTab('ogretmen');
