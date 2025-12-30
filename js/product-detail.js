/**
 * PAWMADE - Ürün Detay Sayfası JavaScript
 * Bu dosya product-detail.html sayfası için ürün detay gösterimi ve sepete ekleme fonksiyonlarını içerir
 */

// ============================================
// Ürün Veritabanı (shop.js ile aynı)
// ============================================

/**
 * Tüm ürünlerin listesi
 * Gerçek bir projede bu veriler backend API'den gelecektir
 */
const productsDatabase = [
    {
        id: 1,
        name: 'Somonlu Taze Mama',
        category: 'Kedi',
        price: 89.90,
        description: 'Taze somon, sebzeler ve doğal vitaminler ile hazırlanmış premium kedi maması. Omega-3 ve omega-6 yağ asitleri açısından zengin içeriği ile kedinizin sağlıklı gelişimini destekler.',
        image: 'images/kedi-somon-yetiskin.jpeg',
        ingredients: ['Taze Somon (%40)', 'Sebze Karışımı (%30)', 'Pirinç (%20)', 'Vitamin ve Mineraller (%10)'],
        nutrition: {
            energy: '120 kcal',
            protein: '15g',
            fat: '5g',
            carbs: '8g',
            fiber: '2g',
            moisture: '70%'
        }
    },
    {
        id: 2,
        name: 'Tavuklu Taze Mama',
        category: 'Köpek',
        price: 94.90,
        description: 'Taze tavuk, pirinç ve doğal mineraller ile hazırlanmış dengeli köpek maması. Yüksek protein içeriği ile köpeğinizin kas gelişimini destekler.',
        image: 'images/kopek-tavuk-yavru.jpeg',
        ingredients: ['Taze Tavuk (%45)', 'Pirinç (%25)', 'Sebze Karışımı (%20)', 'Vitamin ve Mineraller (%10)'],
        nutrition: {
            energy: '135 kcal',
            protein: '18g',
            fat: '6g',
            carbs: '10g',
            fiber: '2.5g',
            moisture: '68%'
        }
    },
    {
        id: 3,
        name: 'Ton Balıklı Taze Mama',
        category: 'Kedi',
        price: 99.90,
        description: 'Taze ton balığı ve omega-3 kaynağı ile hazırlanmış premium kedi maması. Kedilerin sevdiği lezzet ve sağlıklı içerik bir arada.',
        image: 'images/kedi-balik-yetiskin.jpeg',
        ingredients: ['Taze Ton Balığı (%42)', 'Sebze Karışımı (%28)', 'Pirinç (%20)', 'Omega-3 Kaynağı (%10)'],
        nutrition: {
            energy: '125 kcal',
            protein: '16g',
            fat: '5.5g',
            carbs: '8.5g',
            fiber: '2g',
            moisture: '71%'
        }
    },
    {
        id: 4,
        name: 'Kuzu Etli Taze Mama',
        category: 'Köpek',
        price: 109.90,
        description: 'Taze kuzu eti, sebzeler ve doğal lifler ile hazırlanmış premium köpek maması. Hassas mideler için ideal.',
        image: 'images/kedi-kuzu-yavru.jpeg',
        ingredients: ['Taze Kuzu Eti (%43)', 'Sebze Karışımı (%27)', 'Pirinç (%20)', 'Doğal Lifler (%10)'],
        nutrition: {
            energy: '140 kcal',
            protein: '19g',
            fat: '7g',
            carbs: '9g',
            fiber: '3g',
            moisture: '67%'
        }
    },
    {
        id: 5,
        name: 'Hindi Göğsü Taze Mama',
        category: 'Kedi',
        price: 84.90,
        description: 'Taze hindi göğsü ve doğal antioksidanlar ile hazırlanmış hafif kedi maması. Düşük yağ içeriği ile kilo yönetimine yardımcı.',
        image: 'images/kedi-tavuk-yavru.jpeg',
        ingredients: ['Taze Hindi Göğsü (%44)', 'Sebze Karışımı (%26)', 'Pirinç (%20)', 'Antioksidanlar (%10)'],
        nutrition: {
            energy: '115 kcal',
            protein: '17g',
            fat: '4g',
            carbs: '7g',
            fiber: '2g',
            moisture: '72%'
        }
    },
    {
        id: 6,
        name: 'Sığır Eti Taze Mama',
        category: 'Köpek',
        price: 104.90,
        description: 'Taze sığır eti, tahıllar ve vitaminler ile hazırlanmış güçlü köpek maması. Aktif köpekler için ideal.',
        image: 'images/kedi-sigir-yetiskin.jpeg',
        ingredients: ['Taze Sığır Eti (%41)', 'Tahıl Karışımı (%29)', 'Sebze Karışımı (%20)', 'Vitaminler (%10)'],
        nutrition: {
            energy: '145 kcal',
            protein: '20g',
            fat: '7.5g',
            carbs: '11g',
            fiber: '2.5g',
            moisture: '66%'
        }
    },
    {
        id: 7,
        name: 'Karidesli Taze Mama',
        category: 'Kedi',
        price: 114.90,
        description: 'Taze karides ve omega-3 zengin içerik ile hazırlanmış lüks kedi maması. Özel günler için ideal.',
        image: 'images/kedi-balik-kisir-yetiskin.jpeg',
        ingredients: ['Taze Karides (%40)', 'Sebze Karışımı (%30)', 'Pirinç (%20)', 'Omega-3 Zengin İçerik (%10)'],
        nutrition: {
            energy: '130 kcal',
            protein: '16.5g',
            fat: '6g',
            carbs: '9g',
            fiber: '2.2g',
            moisture: '69%'
        }
    },
    {
        id: 8,
        name: 'Balıklı Taze Mama',
        category: 'Köpek',
        price: 94.90,
        description: 'Taze balık, sebzeler ve doğal mineraller ile hazırlanmış dengeli köpek maması. Cilt ve tüy sağlığı için ideal.',
        image: 'images/kopek-somon-yetiskin.jpeg',
        ingredients: ['Taze Balık (%42)', 'Sebze Karışımı (%28)', 'Pirinç (%20)', 'Doğal Mineraller (%10)'],
        nutrition: {
            energy: '138 kcal',
            protein: '18.5g',
            fat: '6.5g',
            carbs: '9.5g',
            fiber: '2.3g',
            moisture: '68%'
        }
    }
];

// Seçili ürün
let currentProduct = null;

// ============================================
// DOM Yüklendiğinde Çalışacak Fonksiyonlar
// ============================================

document.addEventListener('DOMContentLoaded', function () {
    loadProductFromURL();
    setupEventListeners();
    setupTabs();
});

/**
 * URL'den ürün ID'sini alır ve ürünü yükler
 */
function loadProductFromURL() {
    const urlParams = new URLSearchParams(window.location.search);
    const productId = parseInt(urlParams.get('id'));

    if (productId) {
        currentProduct = productsDatabase.find(p => p.id === productId);
        if (currentProduct) {
            renderProductDetail(currentProduct);
        } else {
            showProductNotFound();
        }
    } else {
        // ID yoksa varsayılan ürün göster (ilk ürün)
        currentProduct = productsDatabase[0];
        renderProductDetail(currentProduct);
    }
}

/**
 * Event listener'ları kurar
 */
function setupEventListeners() {
    // Miktar artırma/azaltma butonları
    const increaseQty = document.getElementById('increaseQty');
    const decreaseQty = document.getElementById('decreaseQty');
    const quantityInput = document.getElementById('productQuantity');

    if (increaseQty) {
        increaseQty.addEventListener('click', () => {
            const currentValue = parseInt(quantityInput.value) || 1;
            if (currentValue < 10) {
                quantityInput.value = currentValue + 1;
            }
        });
    }

    if (decreaseQty) {
        decreaseQty.addEventListener('click', () => {
            const currentValue = parseInt(quantityInput.value) || 1;
            if (currentValue > 1) {
                quantityInput.value = currentValue - 1;
            }
        });
    }

    // Sepete ekle butonu
    const addToCartBtn = document.getElementById('addToCartDetail');
    if (addToCartBtn) {
        addToCartBtn.addEventListener('click', handleAddToCart);
    }
}

/**
 * Tab (sekme) yönetimini kurar
 */
function setupTabs() {
    const tabButtons = document.querySelectorAll('.tab-btn');
    const tabContents = document.querySelectorAll('.tab-content');

    tabButtons.forEach(button => {
        button.addEventListener('click', function () {
            const targetTab = this.getAttribute('data-tab');

            // Tüm butonlardan active class'ını kaldır
            tabButtons.forEach(btn => btn.classList.remove('active'));
            // Tıklanan butona active class'ı ekle
            this.classList.add('active');

            // Tüm içerikleri gizle
            tabContents.forEach(content => content.classList.remove('active'));
            // Hedef içeriği göster
            const targetContent = document.getElementById(targetTab + 'Tab');
            if (targetContent) {
                targetContent.classList.add('active');
            }
        });
    });
}

// ============================================
// Ürün Detay Render Fonksiyonları
// ============================================

/**
 * Ürün detaylarını ekrana render eder
 * @param {Object} product - Render edilecek ürün objesi
 */
function renderProductDetail(product) {
    // Ürün görseli
    const productImage = document.getElementById('productDetailImage');
    if (productImage && product.image) {
        productImage.src = product.image;
        productImage.alt = product.name;
        productImage.style.display = 'block';
    }

    // Temel bilgiler
    document.getElementById('detailCategory').textContent = product.category;
    document.getElementById('detailName').textContent = product.name;
    document.getElementById('detailDescription').textContent = product.description;

    // Fiyat - data-price-try attribute'u ekle (currency.js için)
    const priceElement = document.getElementById('detailPrice');
    if (priceElement) {
        priceElement.textContent = formatCurrency(product.price);
        priceElement.setAttribute('data-price-try', product.price);
    }

    document.getElementById('breadcrumbProduct').textContent = product.name;

    // İçerik listesi
    const ingredientsList = document.getElementById('ingredientsList');
    if (ingredientsList) {
        ingredientsList.innerHTML = product.ingredients.map(ing => `<li>${ing}</li>`).join('');
    }

    // Besin değerleri
    if (product.nutrition) {
        document.getElementById('nutritionEnergy').textContent = product.nutrition.energy;
        document.getElementById('nutritionProtein').textContent = product.nutrition.protein;
        document.getElementById('nutritionFat').textContent = product.nutrition.fat;
        document.getElementById('nutritionCarbs').textContent = product.nutrition.carbs;
        document.getElementById('nutritionFiber').textContent = product.nutrition.fiber;
        document.getElementById('nutritionMoisture').textContent = product.nutrition.moisture;
    }
}

/**
 * Ürün bulunamadı mesajını gösterir
 */
function showProductNotFound() {
    const container = document.getElementById('productDetailContainer');
    if (container) {
        container.innerHTML = `
            <div class="product-not-found">
                <h2>Ürün Bulunamadı</h2>
                <p>Aradığınız ürün bulunamadı.</p>
                <a href="shop.html" class="btn btn-primary">Mağazaya Dön</a>
            </div>
        `;
    }
}

// ============================================
// Sepete Ekleme Fonksiyonu
// ============================================

/**
 * Ürünü sepete ekler
 * Miktar bilgisini de dikkate alır
 */
function handleAddToCart() {
    if (!currentProduct) return;

    const quantity = parseInt(document.getElementById('productQuantity').value) || 1;

    // Sepeti al
    let cart = getCartFromStorage();

    // Ürün sepette var mı kontrol et
    const existingProductIndex = cart.findIndex(item => item.id === currentProduct.id);

    if (existingProductIndex > -1) {
        // Ürün varsa miktarını artır
        cart[existingProductIndex].quantity += quantity;
    } else {
        // Ürün yoksa sepete ekle
        cart.push({
            id: currentProduct.id,
            name: currentProduct.name,
            price: currentProduct.price,
            category: currentProduct.category,
            description: currentProduct.description,
            image: currentProduct.image,
            quantity: quantity
        });
    }

    // Sepeti kaydet
    saveCartToStorage(cart);

    // Sepet badge'ini güncelle
    updateCartBadge();

    // Bildirim göster
    showNotification(`${currentProduct.name} (${quantity} adet) sepete eklendi!`);

    // Buton animasyonu
    const addBtn = document.getElementById('addToCartDetail');
    if (addBtn) {
        addBtn.textContent = 'Sepete Eklendi!';
        addBtn.style.backgroundColor = '#4CAF50';
        setTimeout(() => {
            addBtn.textContent = 'Sepete Ekle';
            addBtn.style.backgroundColor = '';
        }, 2000);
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

