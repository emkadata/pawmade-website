/**
 * PAWMADE - Mağaza Sayfası JavaScript
 * Bu dosya shop.html sayfası için arama, filtreleme ve ürün listeleme fonksiyonlarını içerir
 */

// ============================================
// Ürün Veritabanı (Gerçek projede API'den gelecek)
// ============================================

/**
 * Tüm ürünlerin listesi
 * Gerçek bir projede bu veriler backend API'den gelecektir
 */
const allProducts = [
    {
        id: 1,
        name: 'Somonlu Taze Mama',
        category: 'Kedi',
        price: 89.90,
        description: 'Taze somon, sebzeler ve doğal vitaminler',
        image: 'images/kedi-somon-yetiskin.jpeg'
    },
    {
        id: 2,
        name: 'Tavuklu Taze Mama',
        category: 'Köpek',
        price: 94.90,
        description: 'Taze tavuk, pirinç ve doğal mineraller',
        image: 'images/kopek-tavuk-yavru.jpeg'
    },
    {
        id: 3,
        name: 'Ton Balıklı Taze Mama',
        category: 'Kedi',
        price: 99.90,
        description: 'Taze ton balığı ve omega-3 kaynağı',
        image: 'images/kedi-balik-yetiskin.jpeg'
    },
    {
        id: 4,
        name: 'Kuzu Etli Taze Mama',
        category: 'Köpek',
        price: 109.90,
        description: 'Taze kuzu eti, sebzeler ve doğal lifler',
        image: 'images/kedi-kuzu-yavru.jpeg'
    },
    {
        id: 5,
        name: 'Hindi Göğsü Taze Mama',
        category: 'Kedi',
        price: 84.90,
        description: 'Taze hindi göğsü ve doğal antioksidanlar',
        image: 'images/kedi-tavuk-yavru.jpeg'
    },
    {
        id: 6,
        name: 'Sığır Eti Taze Mama',
        category: 'Köpek',
        price: 104.90,
        description: 'Taze sığır eti, tahıllar ve vitaminler',
        image: 'images/kedi-sigir-yetiskin.jpeg'
    },
    {
        id: 7,
        name: 'Karidesli Taze Mama',
        category: 'Kedi',
        price: 114.90,
        description: 'Taze karides ve omega-3 zengin içerik',
        image: 'images/kedi-balik-kisir-yetiskin.jpeg'
    },
    {
        id: 8,
        name: 'Balıklı Taze Mama',
        category: 'Köpek',
        price: 94.90,
        description: 'Taze balık, sebzeler ve doğal mineraller',
        image: 'images/kopek-somon-yetiskin.jpeg'
    }
];

// Filtrelenmiş ürünler
let filteredProducts = [...allProducts];

// ============================================
// DOM Yüklendiğinde Çalışacak Fonksiyonlar
// ============================================

document.addEventListener('DOMContentLoaded', function () {
    initializeShop();
    renderProducts(filteredProducts);
    setupEventListeners();
});

/**
 * Mağaza sayfasını başlatır
 * Ürünleri render eder ve event listener'ları kurar
 */
function initializeShop() {
    renderProducts(allProducts);
    updateProductsCount(allProducts.length);
}

/**
 * Event listener'ları kurar
 * Arama, filtreleme ve sıralama için
 */
function setupEventListeners() {
    // Arama input'u
    const searchInput = document.getElementById('searchInput');
    if (searchInput) {
        searchInput.addEventListener('input', handleSearch);
    }

    // Kategori filtresi
    const categoryFilter = document.getElementById('categoryFilter');
    if (categoryFilter) {
        categoryFilter.addEventListener('change', applyFilters);
    }

    // Fiyat filtresi
    const priceFilter = document.getElementById('priceFilter');
    if (priceFilter) {
        priceFilter.addEventListener('change', applyFilters);
    }

    // Sıralama filtresi
    const sortFilter = document.getElementById('sortFilter');
    if (sortFilter) {
        sortFilter.addEventListener('change', applyFilters);
    }

    // Filtreleri temizle butonu
    const clearFiltersBtn = document.getElementById('clearFilters');
    if (clearFiltersBtn) {
        clearFiltersBtn.addEventListener('click', clearAllFilters);
    }
}

// ============================================
// Ürün Render Fonksiyonları
// ============================================

/**
 * Ürünleri ekrana render eder
 * @param {Array} products - Render edilecek ürün array'i
 */
function renderProducts(products) {
    const productsGrid = document.getElementById('productsGrid');
    const noProducts = document.getElementById('noProducts');

    if (!productsGrid) return;

    // Ürün yoksa mesaj göster
    if (products.length === 0) {
        productsGrid.innerHTML = '';
        if (noProducts) noProducts.style.display = 'block';
        return;
    }

    if (noProducts) noProducts.style.display = 'none';

    // Ürün kartlarını oluştur
    productsGrid.innerHTML = products.map(product => `
        <div class="product-card" data-product-id="${product.id}">
            <div class="product-image">
                <img src="${product.image}" alt="${product.name}" class="product-img" onerror="this.style.display='none'; this.nextElementSibling.style.display='flex';">
                <div class="product-placeholder" style="display: none;">${product.name}</div>
            </div>
            <div class="product-info">
                <span class="product-category">${product.category}</span>
                <h3 class="product-name">${product.name}</h3>
                <p class="product-description">${product.description}</p>
                <div class="product-footer">
                    <span class="product-price" data-price-try="${product.price}">${formatCurrency(product.price)}</span>
                    <button class="btn-add-cart" onclick="addProductToCart(${product.id})">Sepete Ekle</button>
                </div>
            </div>
        </div>
    `).join('');

    // Ürün kartlarına tıklama event'i ekle (detay sayfasına yönlendirme)
    productsGrid.querySelectorAll('.product-card').forEach(card => {
        card.addEventListener('click', function (e) {
            // Eğer sepete ekle butonuna tıklanmadıysa
            if (!e.target.classList.contains('btn-add-cart')) {
                const productId = this.getAttribute('data-product-id');
                window.location.href = `product-detail.html?id=${productId}`;
            }
        });
    });
}

/**
 * Ürün sayısını günceller
 * @param {number} count - Ürün sayısı
 */
function updateProductsCount(count) {
    const productsCount = document.getElementById('productsCount');
    if (productsCount) {
        productsCount.textContent = `${count} ürün bulundu`;
    }
}

// ============================================
// Arama ve Filtreleme Fonksiyonları
// ============================================

/**
 * Arama input'u için handler
 * Kullanıcı yazdıkça filtreleme yapar
 */
function handleSearch() {
    applyFilters();
}

/**
 * Tüm filtreleri uygular
 * Arama, kategori, fiyat ve sıralama filtrelerini birleştirir
 */
function applyFilters() {
    const searchTerm = document.getElementById('searchInput')?.value.toLowerCase() || '';
    const category = document.getElementById('categoryFilter')?.value || 'all';
    const priceRange = document.getElementById('priceFilter')?.value || 'all';
    const sortBy = document.getElementById('sortFilter')?.value || 'default';

    // Filtreleme
    let filtered = allProducts.filter(product => {
        // Arama filtresi
        const matchesSearch = product.name.toLowerCase().includes(searchTerm) ||
            product.description.toLowerCase().includes(searchTerm);

        // Kategori filtresi
        const matchesCategory = category === 'all' || product.category === category;

        // Fiyat filtresi
        let matchesPrice = true;
        if (priceRange !== 'all') {
            const [min, max] = parsePriceRange(priceRange);
            matchesPrice = product.price >= min && (max === null || product.price <= max);
        }

        return matchesSearch && matchesCategory && matchesPrice;
    });

    // Sıralama
    filtered = sortProducts(filtered, sortBy);

    // Güncelle
    filteredProducts = filtered;
    renderProducts(filtered);
    updateProductsCount(filtered.length);
}

/**
 * Fiyat aralığını parse eder
 * @param {string} range - Fiyat aralığı string'i (örn: "50-100")
 * @returns {Array} [min, max] array'i
 */
function parsePriceRange(range) {
    if (range === '150+') {
        return [150, null];
    }
    const [min, max] = range.split('-').map(Number);
    return [min, max];
}

/**
 * Ürünleri sıralar
 * @param {Array} products - Sıralanacak ürün array'i
 * @param {string} sortBy - Sıralama tipi
 * @returns {Array} Sıralanmış ürün array'i
 */
function sortProducts(products, sortBy) {
    const sorted = [...products];

    switch (sortBy) {
        case 'price-low':
            return sorted.sort((a, b) => a.price - b.price);
        case 'price-high':
            return sorted.sort((a, b) => b.price - a.price);
        case 'name-asc':
            return sorted.sort((a, b) => a.name.localeCompare(b.name, 'tr'));
        case 'name-desc':
            return sorted.sort((a, b) => b.name.localeCompare(a.name, 'tr'));
        default:
            return sorted;
    }
}

/**
 * Tüm filtreleri temizler
 * Varsayılan duruma döner
 */
function clearAllFilters() {
    document.getElementById('searchInput').value = '';
    document.getElementById('categoryFilter').value = 'all';
    document.getElementById('priceFilter').value = 'all';
    document.getElementById('sortFilter').value = 'default';

    filteredProducts = [...allProducts];
    renderProducts(allProducts);
    updateProductsCount(allProducts.length);
}

// ============================================
// Sepete Ekleme Fonksiyonu
// ============================================

/**
 * Ürünü sepete ekler
 * @param {number} productId - Eklenecek ürün ID'si
 */
function addProductToCart(productId) {
    const product = allProducts.find(p => p.id === productId);
    if (!product) return;

    // main.js'deki addToCart fonksiyonunu kullan
    // Burada manuel olarak sepet işlemi yapıyoruz
    let cart = getCartFromStorage();

    const existingProductIndex = cart.findIndex(item => item.id === product.id);

    if (existingProductIndex > -1) {
        cart[existingProductIndex].quantity += 1;
    } else {
        cart.push({
            id: product.id,
            name: product.name,
            price: product.price,
            category: product.category,
            description: product.description,
            image: product.image,
            quantity: 1
        });
    }

    saveCartToStorage(cart);
    updateCartBadge();
    showNotification(`${product.name} sepete eklendi!`);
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

