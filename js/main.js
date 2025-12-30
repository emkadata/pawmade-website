/**
 * PAWMADE - Ana JavaScript Dosyası
 * Bu dosya tüm sayfalarda kullanılan genel fonksiyonları içerir
 * - Navigasyon yönetimi
 * - Sepet yönetimi (LocalStorage)
 * - Kullanıcı durumu yönetimi
 */

// ============================================
// DOM Yüklendiğinde Çalışacak Fonksiyonlar
// ============================================

document.addEventListener('DOMContentLoaded', function () {
    initializeNavigation();
    initializeCart();
    updateCartBadge();
    checkUserAuth();
    initializeProductCards();
});

// ============================================
// Navigasyon Yönetimi
// ============================================

/**
 * Mobil menü toggle fonksiyonu ve navigasyon başlatma
 * Mobil cihazlarda hamburger menüyü açıp kapatır
 */
function initializeNavigation() {
    const navToggle = document.getElementById('navToggle');
    const navMenu = document.getElementById('navMenu');

    if (navToggle && navMenu) {
        navToggle.addEventListener('click', function () {
            navMenu.classList.toggle('active');
            navToggle.classList.toggle('active');
        });

        // Menü dışına tıklandığında menüyü kapat
        document.addEventListener('click', function (event) {
            const isClickInsideNav = navMenu.contains(event.target) || navToggle.contains(event.target);
            if (!isClickInsideNav && navMenu.classList.contains('active')) {
                navMenu.classList.remove('active');
                navToggle.classList.remove('active');
            }
        });
    }
}

// ============================================
// Sepet Yönetimi (LocalStorage)
// ============================================

/**
 * Sepet verilerini LocalStorage'dan yükler
 * Eğer sepet yoksa boş bir array oluşturur
 * @returns {Array} Sepet ürünleri array'i
 */
function getCartFromStorage() {
    const cart = localStorage.getItem('pawmadeCart');
    return cart ? JSON.parse(cart) : [];
}

/**
 * Sepet verilerini LocalStorage'a kaydeder
 * @param {Array} cart - Sepet ürünleri array'i
 */
function saveCartToStorage(cart) {
    localStorage.setItem('pawmadeCart', JSON.stringify(cart));
}

/**
 * Sepet başlatma fonksiyonu
 * Sayfa yüklendiğinde sepet durumunu kontrol eder
 */
function initializeCart() {
    // Sepete ekle butonlarına event listener ekle
    const addToCartButtons = document.querySelectorAll('.btn-add-cart');

    addToCartButtons.forEach(button => {
        button.addEventListener('click', function (e) {
            e.preventDefault();
            const productCard = this.closest('.product-card');
            if (productCard) {
                addToCart(productCard);
            }
        });
    });
}

/**
 * Ürünü sepete ekler
 * @param {HTMLElement} productCard - Ürün kartı DOM elementi
 */
function addToCart(productCard) {
    // Ürün bilgilerini karttan al
    const productName = productCard.querySelector('.product-name')?.textContent || 'Ürün';
    const productPrice = productCard.querySelector('.product-price')?.textContent || '₺0';
    const productCategory = productCard.querySelector('.product-category')?.textContent || '';
    const productDescription = productCard.querySelector('.product-description')?.textContent || '';
    const productImage = productCard.querySelector('.product-img')?.src || '';

    // Fiyatı sayısal değere çevir (₺ işaretini kaldır)
    const priceValue = parseFloat(productPrice.replace('₺', '').replace(',', '.'));

    // Ürün objesi oluştur
    const product = {
        id: Date.now(), // Basit ID oluşturma (gerçek projede backend'den gelir)
        name: productName,
        price: priceValue,
        category: productCategory,
        description: productDescription,
        image: productImage,
        quantity: 1
    };

    // Mevcut sepeti al
    let cart = getCartFromStorage();

    // Aynı ürün sepette var mı kontrol et
    const existingProductIndex = cart.findIndex(item => item.name === product.name);

    if (existingProductIndex > -1) {
        // Ürün varsa miktarını artır
        cart[existingProductIndex].quantity += 1;
    } else {
        // Ürün yoksa sepete ekle
        cart.push(product);
    }

    // Sepeti kaydet
    saveCartToStorage(cart);

    // Sepet badge'ini güncelle
    updateCartBadge();

    // Kullanıcıya bildirim göster (basit alert - daha sonra toast notification yapılabilir)
    showNotification(`${productName} sepete eklendi!`);
}

/**
 * Sepet badge'indeki ürün sayısını günceller
 * Navigasyon barındaki sepet ikonunun yanındaki sayıyı günceller
 */
function updateCartBadge() {
    const cartBadge = document.getElementById('cartBadge');
    if (cartBadge) {
        const cart = getCartFromStorage();
        const totalItems = cart.reduce((sum, item) => sum + item.quantity, 0);
        cartBadge.textContent = totalItems;

        // Eğer sepet boşsa badge'i gizle
        if (totalItems === 0) {
            cartBadge.style.display = 'none';
        } else {
            cartBadge.style.display = 'flex';
        }
    }
}

/**
 * Basit bildirim gösterir
 * @param {string} message - Gösterilecek mesaj
 */
function showNotification(message) {
    // Basit alert (daha sonra modern toast notification ile değiştirilebilir)
    alert(message);

    // Alternatif: Console'a log (geliştirme için)
    console.log('Bildirim:', message);
}

// ============================================
// Kullanıcı Kimlik Doğrulama Yönetimi
// ============================================

/**
 * Kullanıcı giriş durumunu kontrol eder
 * LocalStorage'dan kullanıcı bilgilerini okur ve UI'ı günceller
 */
function checkUserAuth() {
    const userData = localStorage.getItem('pawmadeUser');
    const loginBtn = document.getElementById('loginBtn');
    const userMenu = document.getElementById('userMenu');
    const userGreeting = document.getElementById('userGreeting');

    if (userData) {
        const user = JSON.parse(userData);

        // Giriş yapılmışsa kullanıcı menüsünü göster
        if (loginBtn) loginBtn.style.display = 'none';
        if (userMenu) userMenu.style.display = 'flex';
        if (userGreeting) {
            userGreeting.textContent = `Hoş geldin, ${user.displayName || user.name || 'Kullanıcı'}!`;
        }

        // Çıkış butonuna event listener ekle
        const logoutBtn = document.getElementById('logoutBtn');
        if (logoutBtn) {
            logoutBtn.addEventListener('click', handleLogout);
        }
    } else {
        // Giriş yapılmamışsa giriş butonunu göster
        if (loginBtn) {
            loginBtn.style.display = 'block';
            // Login butonu artık login.html'e yönlendiriyor, event listener gerekmiyor
        }
        if (userMenu) userMenu.style.display = 'none';
    }
}

/**
 * Kullanıcı çıkış işlemini yönetir
 * LocalStorage'dan kullanıcı verilerini temizler
 * Firebase'den de çıkış yapar (Google login için)
 */
async function handleLogout() {
    if (confirm('Çıkış yapmak istediğinize emin misiniz?')) {
        // LocalStorage'dan kullanıcı bilgilerini al
        const userData = localStorage.getItem('pawmadeUser');

        // Firebase'den çıkış yap (Google ile giriş yapıldıysa)
        if (typeof auth !== 'undefined' && auth.currentUser) {
            try {
                await auth.signOut();
                console.log('Firebase logout successful');
            } catch (error) {
                console.error('Firebase logout error:', error);
            }
        }

        // LocalStorage'ı temizle
        localStorage.removeItem('pawmadeUser');

        // Login sayfasına yönlendir
        window.location.href = 'login.html';
    }
}

// ============================================
// Yardımcı Fonksiyonlar
// ============================================

/**
 * Para birimi formatlama fonksiyonu
 * @param {number} amount - Formatlanacak tutar
 * @returns {string} Formatlanmış para birimi string'i
 */
function formatCurrency(amount) {
    return `₺${amount.toFixed(2).replace('.', ',')}`;
}

/**
 * Sayfa yüklendiğinde aktif sayfayı vurgular
 * Navigasyon menüsündeki aktif link'i işaretler
 */
function setActivePage() {
    const currentPage = window.location.pathname.split('/').pop() || 'index.html';
    const navLinks = document.querySelectorAll('.nav-link');

    navLinks.forEach(link => {
        const linkHref = link.getAttribute('href');
        if (linkHref === currentPage || (currentPage === '' && linkHref === 'index.html')) {
            link.classList.add('active');
        } else {
            link.classList.remove('active');
        }
    });
}

// Sayfa yüklendiğinde aktif sayfayı ayarla
document.addEventListener('DOMContentLoaded', setActivePage);

// ============================================
// Ürün Kartı Yönetimi
// ============================================

/**
 * Ürün kartlarına tıklama event'i ekler
 * Ürün detay sayfasına yönlendirme yapar
 */
function initializeProductCards() {
    const productCards = document.querySelectorAll('.product-card[data-product-id]');

    productCards.forEach(card => {
        card.addEventListener('click', function (e) {
            // Eğer sepete ekle butonuna tıklanmadıysa
            if (!e.target.classList.contains('btn-add-cart') &&
                !e.target.closest('.btn-add-cart')) {
                const productId = this.getAttribute('data-product-id');
                if (productId) {
                    window.location.href = `product-detail.html?id=${productId}`;
                }
            }
        });
    });
}

