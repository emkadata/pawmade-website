/**
 * PAWMADE - Checkout Sayfası JavaScript
 * Bu dosya checkout.html sayfası için sipariş özeti ve form yönetimini içerir
 */

// ============================================
// DOM Yüklendiğinde Çalışacak Fonksiyonlar
// ============================================

document.addEventListener('DOMContentLoaded', function() {
    loadCheckoutData();
    setupCheckoutForm();
    checkCartEmpty();
});

/**
 * Sepet boşsa uyarı göster ve sepet sayfasına yönlendir
 */
function checkCartEmpty() {
    const cart = getCartFromStorage();
    if (cart.length === 0) {
        alert('Sepetiniz boş! Önce ürün ekleyin.');
        window.location.href = 'cart.html';
    }
}

/**
 * Checkout verilerini yükler
 * Sepet ürünlerini ve toplam fiyatı gösterir
 */
function loadCheckoutData() {
    const cart = getCartFromStorage();
    
    if (cart.length === 0) {
        window.location.href = 'cart.html';
        return;
    }

    renderCheckoutItems(cart);
    calculateCheckoutTotals(cart);
}

/**
 * Checkout ürünlerini render eder
 * @param {Array} cart - Sepet ürünleri array'i
 */
function renderCheckoutItems(cart) {
    const checkoutItems = document.getElementById('checkoutItems');
    if (!checkoutItems) return;

    checkoutItems.innerHTML = cart.map(item => `
        <div class="checkout-item">
            <div class="checkout-item-image">
                ${item.image ? `<img src="${item.image}" alt="${item.name}" class="checkout-item-img" onerror="this.style.display='none'; this.nextElementSibling.style.display='flex';"><div class="product-placeholder-small" style="display: none;">${item.name.charAt(0)}</div>` : `<div class="product-placeholder-small">${item.name.charAt(0)}</div>`}
            </div>
            <div class="checkout-item-info">
                <h3 class="checkout-item-name">${item.name}</h3>
                <p class="checkout-item-category">${item.category}</p>
            </div>
            <div class="checkout-item-quantity">
                <span>Adet: ${item.quantity}</span>
            </div>
            <div class="checkout-item-price">
                <span>${formatCurrency(item.price * item.quantity)}</span>
            </div>
        </div>
    `).join('');
}

/**
 * Checkout toplamlarını hesaplar ve gösterir
 * @param {Array} cart - Sepet ürünleri array'i
 */
function calculateCheckoutTotals(cart) {
    // Ara toplam hesapla
    const subtotal = cart.reduce((sum, item) => sum + (item.price * item.quantity), 0);
    
    // Kargo ücreti (₺150 üzeri ücretsiz)
    const shipping = subtotal >= 150 ? 0 : 25;
    
    // Toplam
    const total = subtotal + shipping;

    // Render et
    document.getElementById('checkoutSubtotal').textContent = formatCurrency(subtotal);
    document.getElementById('checkoutShipping').textContent = shipping === 0 ? 'Ücretsiz' : formatCurrency(shipping);
    document.getElementById('checkoutTotal').textContent = formatCurrency(total);
}

/**
 * Checkout form event listener'larını kurar
 */
function setupCheckoutForm() {
    const checkoutForm = document.getElementById('checkoutForm');
    if (checkoutForm) {
        checkoutForm.addEventListener('submit', handleCheckoutSubmit);
    }

    // Kullanıcı bilgilerini doldur (eğer giriş yapılmışsa)
    fillUserInfo();
}

/**
 * Eğer kullanıcı giriş yapmışsa form alanlarını doldur
 */
function fillUserInfo() {
    const userData = localStorage.getItem('pawmadeUser');
    if (userData) {
        const user = JSON.parse(userData);
        // E-posta alanını doldur (eğer varsa)
        const emailInput = document.getElementById('email');
        if (emailInput && user.email) {
            emailInput.value = user.email;
        }
    }
}

/**
 * Checkout form submit handler'ı
 * @param {Event} e - Form submit event'i
 */
function handleCheckoutSubmit(e) {
    e.preventDefault();

    const cart = getCartFromStorage();
    
    if (cart.length === 0) {
        alert('Sepetiniz boş!');
        window.location.href = 'cart.html';
        return;
    }

    // Form verilerini al
    const formData = {
        firstName: document.getElementById('firstName').value,
        lastName: document.getElementById('lastName').value,
        email: document.getElementById('email').value,
        phone: document.getElementById('phone').value,
        address: document.getElementById('address').value,
        city: document.getElementById('city').value,
        postalCode: document.getElementById('postalCode').value,
        paymentMethod: document.getElementById('paymentMethod').value
    };

    // Toplam fiyatı hesapla
    const subtotal = cart.reduce((sum, item) => sum + (item.price * item.quantity), 0);
    const shipping = subtotal >= 150 ? 0 : 25;
    const total = subtotal + shipping;

    // Sipariş özeti
    const orderSummary = {
        items: cart,
        totals: {
            subtotal: subtotal,
            shipping: shipping,
            total: total
        },
        customer: formData,
        orderDate: new Date().toISOString(),
        orderId: 'PAW-' + Date.now()
    };

    // Siparişi localStorage'a kaydet (demo için)
    localStorage.setItem('pawmadeLastOrder', JSON.stringify(orderSummary));

    // Sepeti temizle
    localStorage.removeItem('pawmadeCart');

    // Başarı sayfasına yönlendir (veya başarı mesajı göster)
    showOrderSuccess(orderSummary);
}

/**
 * Sipariş başarı mesajını göster
 * @param {Object} orderSummary - Sipariş özeti
 */
function showOrderSuccess(orderSummary) {
    const checkoutContainer = document.querySelector('.checkout-container');
    const checkoutForm = document.getElementById('checkoutForm');

    // Form'u gizle
    if (checkoutForm) {
        checkoutForm.style.display = 'none';
    }

    // Başarı mesajı oluştur
    const successMessage = document.createElement('div');
    successMessage.className = 'order-success';
    successMessage.innerHTML = `
        <div class="success-icon-large">✓</div>
        <h2 class="success-title">Siparişiniz Alındı!</h2>
        <p class="success-message">Sipariş numaranız: <strong>${orderSummary.orderId}</strong></p>
        <p class="success-info">Siparişiniz en kısa sürede hazırlanacak ve size ulaştırılacaktır.</p>
        <div class="success-actions">
            <a href="index.html" class="btn btn-primary">Ana Sayfaya Dön</a>
            <a href="shop.html" class="btn btn-secondary">Alışverişe Devam Et</a>
        </div>
    `;

    if (checkoutContainer) {
        checkoutContainer.appendChild(successMessage);
        successMessage.style.opacity = '0';
        successMessage.style.transform = 'scale(0.9)';
        
        setTimeout(() => {
            successMessage.style.opacity = '1';
            successMessage.style.transform = 'scale(1)';
            successMessage.style.transition = 'all 0.5s ease';
        }, 100);
    }
}

// ============================================
// Yardımcı Fonksiyonlar
// ============================================

/**
 * Para birimi formatlama
 * @param {number} amount - Formatlanacak tutar
 * @returns {string} Formatlanmış para birimi
 */
function formatCurrency(amount) {
    return `₺${amount.toFixed(2).replace('.', ',')}`;
}

