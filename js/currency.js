/**
 * PAWMADE - Döviz Kuru Dönüştürücü
 * Exchange Rate API kullanarak fiyatları farklı para birimlerinde gösterir
 */

// ============================================
// API Yapılandırması
// ============================================

// API Key - BU DEĞERİ KENDİ API KEY'İNİZLE DEĞİŞTİRİN
const EXCHANGE_RATE_API_KEY = '60536126e5a288eca4a9d32e';
const EXCHANGE_RATE_API_URL = `https://v6.exchangerate-api.com/v6/${EXCHANGE_RATE_API_KEY}/latest/TRY`;

// ============================================
// Para Birimi Ayarları
// ============================================

// Desteklenen para birimleri
const CURRENCIES = {
    TRY: { symbol: '₺', name: 'Türk Lirası', locale: 'tr-TR' },
    USD: { symbol: '$', name: 'ABD Doları', locale: 'en-US' },
    EUR: { symbol: '€', name: 'Euro', locale: 'de-DE' }
};

// Mevcut para birimi (varsayılan TRY)
let currentCurrency = localStorage.getItem('pawmadeCurrency') || 'TRY';

// Döviz kurları cache'i
let exchangeRates = null;
let ratesLastUpdated = null;

// ============================================
// API Fonksiyonları
// ============================================

/**
 * Exchange Rate API'den döviz kurlarını alır
 * @returns {Promise<Object>} Döviz kurları objesi
 */
async function fetchExchangeRates() {
    // Cache kontrolü (1 saat geçerli)
    const cacheTime = 60 * 60 * 1000; // 1 saat
    if (exchangeRates && ratesLastUpdated && (Date.now() - ratesLastUpdated < cacheTime)) {
        return exchangeRates;
    }

    try {
        const response = await fetch(EXCHANGE_RATE_API_URL);

        if (!response.ok) {
            throw new Error('API yanıt vermedi');
        }

        const data = await response.json();

        if (data.result === 'success') {
            // TRY bazlı kurları al
            exchangeRates = data.conversion_rates;
            ratesLastUpdated = Date.now();

            // LocalStorage'a kaydet (offline kullanım için)
            localStorage.setItem('pawmadeExchangeRates', JSON.stringify(exchangeRates));
            localStorage.setItem('pawmadeRatesUpdated', ratesLastUpdated);

            console.log('Döviz kurları güncellendi:', exchangeRates);
            return exchangeRates;
        } else {
            throw new Error(data['error-type'] || 'API hatası');
        }
    } catch (error) {
        console.error('Döviz kuru alınamadı:', error);

        // Offline durumda cache'den yükle
        const cachedRates = localStorage.getItem('pawmadeExchangeRates');
        if (cachedRates) {
            exchangeRates = JSON.parse(cachedRates);
            console.log('Cache\'den döviz kurları yüklendi');
            return exchangeRates;
        }

        // Varsayılan kurlar (fallback)
        console.log('Varsayılan kurlar kullanılıyor');
        return {
            TRY: 1,
            USD: 0.029, // Yaklaşık değer
            EUR: 0.027  // Yaklaşık değer
        };
    }
}

/**
 * TRY fiyatını seçilen para birimine çevirir
 * @param {number} amountTRY - TRY cinsinden fiyat
 * @param {string} currency - Hedef para birimi (USD, EUR, TRY)
 * @returns {Promise<number>} Dönüştürülmüş fiyat
 */
async function convertPrice(amountTRY, currency = currentCurrency) {
    if (currency === 'TRY') {
        return amountTRY;
    }

    const rates = await fetchExchangeRates();
    if (rates && rates[currency]) {
        return amountTRY * rates[currency];
    }

    return amountTRY;
}

/**
 * Fiyatı formatlar ve para birimi sembolü ekler
 * @param {number} amount - Fiyat
 * @param {string} currency - Para birimi
 * @returns {string} Formatlanmış fiyat
 */
function formatPrice(amount, currency = currentCurrency) {
    const currencyInfo = CURRENCIES[currency] || CURRENCIES.TRY;

    // Para birimine göre ondalık basamak sayısı
    const decimals = currency === 'TRY' ? 2 : 2;

    // Fiyatı formatla
    const formattedAmount = amount.toFixed(decimals);

    // Türkçe format için virgül kullan
    const displayAmount = currency === 'TRY'
        ? formattedAmount.replace('.', ',')
        : formattedAmount;

    return `${currencyInfo.symbol}${displayAmount}`;
}

/**
 * TRY fiyatını seçilen para birimine çevirip formatlar
 * @param {number} amountTRY - TRY cinsinden fiyat
 * @param {string} currency - Hedef para birimi
 * @returns {Promise<string>} Formatlanmış fiyat
 */
async function convertAndFormatPrice(amountTRY, currency = currentCurrency) {
    const converted = await convertPrice(amountTRY, currency);
    return formatPrice(converted, currency);
}

// ============================================
// UI Fonksiyonları
// ============================================

/**
 * Para birimi seçiciyi başlatır
 */
function initializeCurrencySelector() {
    const selector = document.getElementById('currencySelector');
    if (selector) {
        selector.value = currentCurrency;
        selector.addEventListener('change', handleCurrencyChange);
    }
}

/**
 * Para birimi değişikliğini yönetir
 * @param {Event} event - Change event
 */
async function handleCurrencyChange(event) {
    const newCurrency = event.target.value;
    currentCurrency = newCurrency;

    // LocalStorage'a kaydet
    localStorage.setItem('pawmadeCurrency', newCurrency);

    // Tüm fiyatları güncelle
    await updateAllPrices();

    console.log('Para birimi değiştirildi:', newCurrency);
}

/**
 * Sayfadaki tüm fiyatları günceller
 */
async function updateAllPrices() {
    // Ürün fiyatlarını güncelle
    const priceElements = document.querySelectorAll('.product-price[data-price-try]');

    for (const element of priceElements) {
        const priceTRY = parseFloat(element.getAttribute('data-price-try'));
        if (!isNaN(priceTRY)) {
            element.textContent = await convertAndFormatPrice(priceTRY);
        }
    }

    // Detay sayfasındaki fiyatı güncelle
    const detailPrice = document.getElementById('detailPrice');
    if (detailPrice && detailPrice.getAttribute('data-price-try')) {
        const priceTRY = parseFloat(detailPrice.getAttribute('data-price-try'));
        if (!isNaN(priceTRY)) {
            detailPrice.textContent = await convertAndFormatPrice(priceTRY);
        }
    }

    // Sepet ve checkout fiyatlarını güncelle (eğer sayfa açıksa)
    if (typeof updateCartDisplay === 'function') {
        updateCartDisplay();
    }
}

/**
 * Para birimi seçici HTML'ini oluşturur
 * @returns {string} HTML string
 */
function createCurrencySelectorHTML() {
    return `
        <div class="currency-selector-container">
            <select id="currencySelector" class="currency-selector" aria-label="Para birimi seçin">
                <option value="TRY" ${currentCurrency === 'TRY' ? 'selected' : ''}>₺ TRY</option>
                <option value="USD" ${currentCurrency === 'USD' ? 'selected' : ''}>$ USD</option>
                <option value="EUR" ${currentCurrency === 'EUR' ? 'selected' : ''}>€ EUR</option>
            </select>
        </div>
    `;
}

/**
 * Navbar'a para birimi seçici ekler
 */
function addCurrencySelectorToNavbar() {
    const navMenu = document.getElementById('navMenu');
    if (!navMenu) return;

    // Zaten eklenmişse tekrar ekleme
    if (document.getElementById('currencySelector')) return;

    // Seçiciyi oluştur
    const selectorLi = document.createElement('li');
    selectorLi.className = 'nav-item currency-nav-item';
    selectorLi.innerHTML = createCurrencySelectorHTML();

    // Sepet ikonundan önce ekle
    const cartItem = navMenu.querySelector('.nav-item:has(.cart-icon)') ||
        navMenu.querySelector('.nav-item:nth-child(3)');

    if (cartItem) {
        navMenu.insertBefore(selectorLi, cartItem);
    } else {
        navMenu.appendChild(selectorLi);
    }

    // Event listener ekle
    initializeCurrencySelector();
}

// ============================================
// Sayfa Yüklendiğinde Çalıştır
// ============================================

document.addEventListener('DOMContentLoaded', async function () {
    // Para birimi seçiciyi navbar'a ekle
    addCurrencySelectorToNavbar();

    // Döviz kurlarını önceden yükle
    await fetchExchangeRates();

    // Eğer TRY değilse fiyatları güncelle
    if (currentCurrency !== 'TRY') {
        await updateAllPrices();
    }
});

// Global fonksiyonlar (diğer JS dosyalarından erişim için)
window.convertPrice = convertPrice;
window.formatPrice = formatPrice;
window.convertAndFormatPrice = convertAndFormatPrice;
window.currentCurrency = currentCurrency;
window.fetchExchangeRates = fetchExchangeRates;
