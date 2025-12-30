/**
 * PAWMADE - Sepet Sayfası JavaScript
 * Bu dosya cart.html sayfası için sepet yönetimi, fiyat hesaplama ve miktar güncelleme fonksiyonlarını içerir
 */

// ============================================
// DOM Yüklendiğinde Çalışacak Fonksiyonlar
// ============================================

document.addEventListener('DOMContentLoaded', function() {
    loadCart();
    setupEventListeners();
});

/**
 * Event listener'ları kurar
 */
function setupEventListeners() {
    // Siparişi tamamla butonu
    const checkoutBtn = document.getElementById('checkoutBtn');
    if (checkoutBtn) {
        checkoutBtn.addEventListener('click', handleCheckout);
    }
}

// ============================================
// Sepet Yükleme ve Render Fonksiyonları
// ============================================

/**
 * Sepeti LocalStorage'dan yükler ve ekrana render eder
 */
function loadCart() {
    const cart = getCartFromStorage();

    if (cart.length === 0) {
        showEmptyCart();
    } else {
        renderCartItems(cart);
        renderCartSummary(cart);
    }
}

/**
 * Boş sepet mesajını gösterir
 */
function showEmptyCart() {
    const cartItems = document.getElementById('cartItems');
    const emptyCart = document.getElementById('emptyCart');
    const cartSummary = document.getElementById('cartSummary');

    if (cartItems) cartItems.innerHTML = '';
    if (emptyCart) emptyCart.style.display = 'block';
    if (cartSummary) cartSummary.style.display = 'none';
}

/**
 * Sepet ürünlerini ekrana render eder
 * @param {Array} cart - Sepet ürünleri array'i
 */
function renderCartItems(cart) {
    const cartItems = document.getElementById('cartItems');
    const emptyCart = document.getElementById('emptyCart');

    if (!cartItems) return;

    if (cart.length === 0) {
        showEmptyCart();
        return;
    }

    // Boş sepet mesajını gizle
    if (emptyCart) emptyCart.style.display = 'none';

    // Sepet ürünlerini render et
    cartItems.innerHTML = cart.map((item, index) => `
        <div class="cart-item" data-item-index="${index}">
            <div class="cart-item-image">
                ${item.image ? `<img src="${item.image}" alt="${item.name}" class="cart-item-img" onerror="this.style.display='none'; this.nextElementSibling.style.display='flex';"><div class="product-placeholder-small" style="display: none;">${item.name.charAt(0)}</div>` : `<div class="product-placeholder-small">${item.name.charAt(0)}</div>`}
            </div>
            <div class="cart-item-info">
                <h3 class="cart-item-name">${item.name}</h3>
                <p class="cart-item-category">${item.category}</p>
                <p class="cart-item-description">${item.description}</p>
            </div>
            <div class="cart-item-price">
                <span class="item-unit-price">${formatCurrency(item.price)}</span>
            </div>
            <div class="cart-item-quantity">
                <button class="quantity-btn-cart" onclick="updateQuantity(${index}, -1)">-</button>
                <input type="number" class="quantity-input-cart" value="${item.quantity}" min="1" max="10" 
                       onchange="updateQuantityInput(${index}, this.value)">
                <button class="quantity-btn-cart" onclick="updateQuantity(${index}, 1)">+</button>
            </div>
            <div class="cart-item-total">
                <span class="item-total-price">${formatCurrency(item.price * item.quantity)}</span>
            </div>
            <div class="cart-item-remove">
                <button class="btn-remove-item" onclick="removeFromCart(${index})" title="Kaldır">×</button>
            </div>
        </div>
    `).join('');
}

/**
 * Sepet özetini render eder
 * Ara toplam, kargo ve toplam fiyatı hesaplar
 * @param {Array} cart - Sepet ürünleri array'i
 */
function renderCartSummary(cart) {
    const cartSummary = document.getElementById('cartSummary');
    if (!cartSummary) return;

    // Ara toplam hesapla
    const subtotal = cart.reduce((sum, item) => sum + (item.price * item.quantity), 0);
    
    // Kargo ücreti (₺150 üzeri ücretsiz)
    const shipping = subtotal >= 150 ? 0 : 25;
    
    // Toplam
    const total = subtotal + shipping;

    // Render et
    document.getElementById('subtotal').textContent = formatCurrency(subtotal);
    document.getElementById('shipping').textContent = shipping === 0 ? 'Ücretsiz' : formatCurrency(shipping);
    document.getElementById('totalPrice').textContent = formatCurrency(total);

    // Özeti göster
    cartSummary.style.display = 'block';
}

// ============================================
// Sepet Güncelleme Fonksiyonları
// ============================================

/**
 * Ürün miktarını günceller
 * @param {number} index - Sepetteki ürün index'i
 * @param {number} change - Miktar değişimi (+1 veya -1)
 */
function updateQuantity(index, change) {
    let cart = getCartFromStorage();
    
    if (index >= 0 && index < cart.length) {
        const newQuantity = cart[index].quantity + change;
        
        if (newQuantity < 1) {
            // Miktar 0'dan küçük olamaz, ürünü kaldır
            removeFromCart(index);
            return;
        }
        
        if (newQuantity > 10) {
            // Maksimum 10 adet
            alert('Maksimum 10 adet ekleyebilirsiniz.');
            return;
        }

        cart[index].quantity = newQuantity;
        saveCartToStorage(cart);
        loadCart(); // Sepeti yeniden yükle
        updateCartBadge(); // Badge'i güncelle
    }
}

/**
 * Input'tan miktar güncelleme
 * @param {number} index - Sepetteki ürün index'i
 * @param {string} value - Yeni miktar değeri
 */
function updateQuantityInput(index, value) {
    const quantity = parseInt(value);
    
    if (isNaN(quantity) || quantity < 1) {
        // Geçersiz değer, sepeti yeniden yükle
        loadCart();
        return;
    }
    
    if (quantity > 10) {
        alert('Maksimum 10 adet ekleyebilirsiniz.');
        loadCart();
        return;
    }

    let cart = getCartFromStorage();
    if (index >= 0 && index < cart.length) {
        cart[index].quantity = quantity;
        saveCartToStorage(cart);
        loadCart();
        updateCartBadge();
    }
}

/**
 * Ürünü sepetten kaldırır
 * @param {number} index - Kaldırılacak ürün index'i
 */
function removeFromCart(index) {
    if (!confirm('Bu ürünü sepetten kaldırmak istediğinize emin misiniz?')) {
        return;
    }

    let cart = getCartFromStorage();
    
    if (index >= 0 && index < cart.length) {
        const removedItem = cart[index];
        cart.splice(index, 1);
        saveCartToStorage(cart);
        loadCart();
        updateCartBadge();
        showNotification(`${removedItem.name} sepetten kaldırıldı.`);
    }
}

// ============================================
// Sipariş İşlemleri
// ============================================

/**
 * Siparişi tamamla butonu handler'ı
 * Kullanıcıyı checkout sayfasına yönlendirir
 */
function handleCheckout() {
    const cart = getCartFromStorage();
    
    if (cart.length === 0) {
        alert('Sepetiniz boş!');
        return;
    }

    // Checkout sayfasına yönlendir
    window.location.href = 'checkout.html';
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

