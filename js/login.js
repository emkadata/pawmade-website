/**
 * PAWMADE - Giriş Sayfası JavaScript
 * Bu dosya login.html sayfası için giriş işlemlerini ve animasyonları içerir
 * Firebase Google Authentication entegrasyonu
 */

// ============================================
// Sabit Kullanıcı Bilgileri (Demo için)
// ============================================

const DEMO_USER = {
    username: 'pawmade',
    password: '1234',
    name: 'PAWMADE',
    displayName: 'PAWMADE Kullanıcısı'
};

// ============================================
// DOM Yüklendiğinde Çalışacak Fonksiyonlar
// ============================================

document.addEventListener('DOMContentLoaded', function () {
    initializeLogin();
    checkIfAlreadyLoggedIn();
    initializeFirebaseAuthListener();
});

/**
 * Giriş sayfasını başlatır
 * Form event listener'larını kurar
 */
function initializeLogin() {
    const loginForm = document.getElementById('loginForm');
    if (loginForm) {
        loginForm.addEventListener('submit', handleLogin);
    }

    // Google Login Button
    const googleLoginBtn = document.getElementById('googleLoginBtn');
    if (googleLoginBtn) {
        googleLoginBtn.addEventListener('click', handleGoogleLogin);
    }
}

/**
 * Firebase Auth State Listener
 * Kullanıcının oturum durumunu takip eder
 */
function initializeFirebaseAuthListener() {
    if (typeof auth !== 'undefined') {
        auth.onAuthStateChanged((user) => {
            if (user) {
                // Kullanıcı Google ile giriş yapmış
                console.log('User logged in:', user.displayName || user.email);
            }
        });
    }
}

/**
 * Eğer kullanıcı zaten giriş yapmışsa ana sayfaya yönlendir
 */
function checkIfAlreadyLoggedIn() {
    // LocalStorage kontrolü (demo login için)
    const userData = localStorage.getItem('pawmadeUser');
    if (userData) {
        window.location.href = 'index.html';
        return;
    }

    // Firebase kontrolü (Google login için)
    if (typeof auth !== 'undefined') {
        auth.onAuthStateChanged((user) => {
            if (user) {
                window.location.href = 'index.html';
            }
        });
    }
}

// ============================================
// Google Login İşlemleri
// ============================================

/**
 * Google ile giriş işlemi
 */
async function handleGoogleLogin() {
    const googleLoginBtn = document.getElementById('googleLoginBtn');

    // Butonu devre dışı bırak
    if (googleLoginBtn) {
        googleLoginBtn.disabled = true;
        googleLoginBtn.innerHTML = `
            <span class="btn-loader">⏳</span>
            <span>Giriş yapılıyor...</span>
        `;
    }

    try {
        // Firebase ile Google popup aç
        const result = await auth.signInWithPopup(googleProvider);
        const user = result.user;

        // Kullanıcı bilgilerini localStorage'a kaydet
        const userData = {
            uid: user.uid,
            email: user.email,
            displayName: user.displayName || user.email,
            photoURL: user.photoURL,
            provider: 'google',
            loginTime: new Date().toISOString()
        };
        localStorage.setItem('pawmadeUser', JSON.stringify(userData));

        // Başarılı giriş animasyonu
        showSuccessAnimation(() => {
            window.location.href = 'index.html';
        });

    } catch (error) {
        console.error('Google login error:', error);

        // Butonu geri aç
        if (googleLoginBtn) {
            googleLoginBtn.disabled = false;
            googleLoginBtn.innerHTML = `
                <svg class="google-icon" viewBox="0 0 24 24" width="20" height="20">
                    <path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"/>
                    <path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"/>
                    <path fill="#FBBC05" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"/>
                    <path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"/>
                </svg>
                <span>Google ile Giriş Yap</span>
            `;
        }

        // Hata mesajını göster
        showGoogleLoginError(error);
    }
}

/**
 * Google login hata mesajını göster
 */
function showGoogleLoginError(error) {
    const loginError = document.getElementById('loginError');
    if (loginError) {
        let errorMessage = 'Google ile giriş yapılamadı!';

        if (error.code === 'auth/popup-closed-by-user') {
            errorMessage = 'Giriş penceresi kapatıldı.';
        } else if (error.code === 'auth/popup-blocked') {
            errorMessage = 'Pop-up engellendi. Lütfen pop-up izni verin.';
        } else if (error.code === 'auth/cancelled-popup-request') {
            return; // Sessizce geç
        } else if (error.code === 'auth/network-request-failed') {
            errorMessage = 'İnternet bağlantınızı kontrol edin.';
        }

        loginError.querySelector('.error-message').textContent = errorMessage;
        loginError.style.display = 'flex';

        // 5 saniye sonra gizle
        setTimeout(() => {
            loginError.style.display = 'none';
        }, 5000);
    }
}

// ============================================
// Demo Login İşlemleri (Mevcut)
// ============================================

/**
 * Giriş formu submit handler'ı
 * @param {Event} e - Form submit event'i
 */
function handleLogin(e) {
    e.preventDefault();

    const username = document.getElementById('username').value.trim();
    const password = document.getElementById('password').value;
    const loginError = document.getElementById('loginError');
    const loginSubmitBtn = document.getElementById('loginSubmitBtn');
    const btnText = loginSubmitBtn.querySelector('.btn-text');
    const btnLoader = loginSubmitBtn.querySelector('.btn-loader');

    // Hata mesajını gizle
    if (loginError) {
        loginError.style.display = 'none';
    }

    // Giriş butonunu devre dışı bırak ve loading göster
    loginSubmitBtn.disabled = true;
    btnText.style.display = 'none';
    btnLoader.style.display = 'inline-block';

    // Animasyon için kısa bir gecikme
    setTimeout(() => {
        // Kullanıcı adı ve şifre kontrolü
        if (username === DEMO_USER.username && password === DEMO_USER.password) {
            // Başarılı giriş animasyonu
            showSuccessAnimation(() => {
                // Kullanıcı bilgilerini localStorage'a kaydet
                const userData = {
                    username: DEMO_USER.username,
                    name: DEMO_USER.name,
                    displayName: DEMO_USER.displayName,
                    provider: 'demo',
                    loginTime: new Date().toISOString()
                };
                localStorage.setItem('pawmadeUser', JSON.stringify(userData));

                // Ana sayfaya yönlendir
                window.location.href = 'index.html';
            });
        } else {
            // Hatalı giriş
            showErrorAnimation(() => {
                // Hata mesajını göster
                if (loginError) {
                    loginError.querySelector('.error-message').textContent = 'Kullanıcı adı veya şifre hatalı!';
                    loginError.style.display = 'flex';
                }

                // Form'u sıfırla
                loginSubmitBtn.disabled = false;
                btnText.style.display = 'inline-block';
                btnLoader.style.display = 'none';

                // Şifre alanını temizle
                document.getElementById('password').value = '';
                document.getElementById('password').focus();
            });
        }
    }, 1000); // 1 saniye loading animasyonu
}

// ============================================
// Animasyon Fonksiyonları
// ============================================

/**
 * Başarılı giriş animasyonu
 * @param {Function} callback - Animasyon sonrası çalışacak fonksiyon
 */
function showSuccessAnimation(callback) {
    const loginContainer = document.querySelector('.login-container');
    const loginForm = document.getElementById('loginForm');
    const loginInfo = document.querySelector('.login-info');

    // Form ve info'yu fade out yap
    if (loginForm) {
        loginForm.style.opacity = '0';
        loginForm.style.transform = 'translateY(-20px)';
        loginForm.style.transition = 'all 0.5s ease';
    }
    if (loginInfo) {
        loginInfo.style.opacity = '0';
        loginInfo.style.transition = 'all 0.3s ease';
    }

    // Başarı mesajı göster
    setTimeout(() => {
        const successMessage = document.createElement('div');
        successMessage.className = 'login-success';
        successMessage.innerHTML = `
            <div class="success-icon">✓</div>
            <h2 class="success-title">Giriş Başarılı!</h2>
            <p class="success-message">Yönlendiriliyorsunuz...</p>
        `;

        if (loginContainer) {
            // Formu gizle
            if (loginForm) loginForm.style.display = 'none';
            if (loginInfo) loginInfo.style.display = 'none';

            loginContainer.appendChild(successMessage);
            successMessage.style.opacity = '0';
            successMessage.style.transform = 'scale(0.8)';

            // Animasyonu başlat
            setTimeout(() => {
                successMessage.style.opacity = '1';
                successMessage.style.transform = 'scale(1)';
                successMessage.style.transition = 'all 0.5s ease';
            }, 100);

            // Callback'i çağır
            setTimeout(callback, 1500);
        } else {
            callback();
        }
    }, 500);
}

/**
 * Hatalı giriş animasyonu
 * @param {Function} callback - Animasyon sonrası çalışacak fonksiyon
 */
function showErrorAnimation(callback) {
    const loginForm = document.getElementById('loginForm');

    // Form'u sallama animasyonu
    if (loginForm) {
        loginForm.style.animation = 'shake 0.5s ease';

        setTimeout(() => {
            loginForm.style.animation = '';
            callback();
        }, 500);
    } else {
        callback();
    }
}
