// ESERKON - Cloudflare Worker + Brevo Merkezi Form Gönderim Modülü

document.addEventListener('DOMContentLoaded', function () {
    // Sitedeki tüm iletişim ve başvuru formlarını yakalar
    const contactForms = document.querySelectorAll('form');

    contactForms.forEach(form => {
        form.addEventListener('submit', async function (e) {
            e.preventDefault(); // Sayfanın yeniden yüklenmesini engeller

            const submitButton = form.querySelector('button[type="submit"]') || form.querySelector('button');
            const originalButtonText = submitButton ? submitButton.innerText : 'Gönder';

            // Buton durumunu güncelle
            if (submitButton) {
                submitButton.disabled = true;
                submitButton.innerText = 'Gönderiliyor...';
            }

            // Form verilerini topla
            const formData = new FormData(form);
            const formProps = Object.fromEntries(formData);

            try {
                // Cloudflare Worker end-point adresimiz (POST isteği)
                const response = await fetch('https://tiny-meadow-871e.eserkon-yasam-merkezi.workers.dev', {
                    method: 'POST',
                    headers: {
                        'Content-Type': 'application/json'
                    },
                    body: JSON.stringify(formProps)
                });

                if (response.ok) {
                    alert('Mesajınız başarıyla iletilmiştir. Teşekkür ederiz.');
                    form.reset();
                } else {
                    alert('Mesaj gönderilirken bir sunucu hatası oluştu. Lütfen tekrar deneyin.');
                }
            } catch (error) {
                console.error('Gönderim hatası:', error);
                alert('Bağlantı hatası oluştu. Lütfen internet bağlantınızı kontrol edin.');
            } finally {
                if (submitButton) {
                    submitButton.disabled = false;
                    submitButton.innerText = originalButtonText;
                }
            }
        });
    });
});
