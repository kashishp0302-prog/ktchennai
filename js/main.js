document.addEventListener('DOMContentLoaded', () => {
    const WA_NUMBER = '918056273648';

    // ==================== 1. STICKY HEADER & BACK TO TOP ====================
    const header = document.querySelector('header');
    const backBtn = document.getElementById('backToTop');

    window.addEventListener('scroll', () => {
        if (header) header.classList.toggle('scrolled', window.scrollY > 30);
        if (backBtn) backBtn.classList.toggle('show', window.scrollY > 400);
    });

    if (backBtn) {
        backBtn.addEventListener('click', () => window.scrollTo({ top: 0, behavior: 'smooth' }));
    }

    // ==================== 2. MOBILE NAV & ACTIVE LINK ====================
    const menuToggle = document.getElementById('menuToggle');
    const nav = document.querySelector('header nav');

    if (menuToggle && nav) {
        menuToggle.addEventListener('click', () => {
            nav.classList.toggle('open');
            menuToggle.textContent = nav.classList.contains('open') ? '✕' : '☰';
        });
        nav.querySelectorAll('a').forEach(a => a.addEventListener('click', () => {
            nav.classList.remove('open');
            menuToggle.textContent = '☰';
        }));
    }

    const currentPage = window.location.pathname.split('/').pop() || 'index.html';
    document.querySelectorAll('header nav a').forEach(link => {
        if (link.getAttribute('href') === currentPage) link.classList.add('active');
    });

    // ==================== 3. SCROLL REVEAL ====================
    const reveals = document.querySelectorAll('.reveal');
    if (reveals.length && 'IntersectionObserver' in window) {
        const obs = new IntersectionObserver(entries => {
            entries.forEach(entry => {
                if (entry.isIntersecting) {
                    entry.target.classList.add('visible');
                    obs.unobserve(entry.target);
                }
            });
        }, { threshold: 0.1 });
        reveals.forEach(el => obs.observe(el));
    } else {
        reveals.forEach(el => el.classList.add('visible'));
    }

    // ==================== 4. ON-PAGE 3D CURSOR TILT & SPECULAR SHEEN ====================
    const supportsHover = window.matchMedia('(hover: hover)').matches;
    if (supportsHover) {
        document.querySelectorAll('[data-tilt]').forEach(el => {
            const maxTilt = parseFloat(el.dataset.tiltMax) || 10;
            const glare = el.querySelector('.card-glare');

            el.addEventListener('mousemove', e => {
                const rect = el.getBoundingClientRect();
                const x = (e.clientX - rect.left) / rect.width;
                const y = (e.clientY - rect.top) / rect.height;
                const rotateY = (x - 0.5) * maxTilt * 2;
                const rotateX = (0.5 - y) * maxTilt * 2;

                el.style.transform = `perspective(1000px) rotateX(${rotateX.toFixed(2)}deg) rotateY(${rotateY.toFixed(2)}deg) scale3d(1.015, 1.015, 1.015)`;
                if (glare) {
                    glare.style.background = `radial-gradient(circle at ${(x * 100).toFixed(1)}% ${(y * 100).toFixed(1)}%, rgba(255, 240, 194, 0.2), transparent 62%)`;
                }
            });

            el.addEventListener('mouseleave', () => {
                el.style.transform = 'perspective(1000px) rotateX(0deg) rotateY(0deg) scale3d(1, 1, 1)';
            });
        });
    }

    // ==================== 5. PERSISTENT QUOTE BASKET DRAWER ====================
    const STORAGE_KEY = 'kt_quote_basket';
    const getBasket = () => {
        try { return JSON.parse(localStorage.getItem(STORAGE_KEY) || '[]'); }
        catch { return []; }
    };
    const saveBasket = items => localStorage.setItem(STORAGE_KEY, JSON.stringify(items));

    // Inject Drawer + Toast into DOM once per page
    const drawerHTML = `
        <div class="basket-backdrop" id="basketBackdrop"></div>
        <aside class="basket-drawer" id="basketDrawer" aria-label="Quote Basket">
            <div class="basket-head">
                <h3>Quote Basket</h3>
                <button class="lightbox-close" style="position:static;" id="basketClose" aria-label="Close">✕</button>
            </div>
            <div class="basket-body" id="basketList"></div>
            <div class="basket-foot">
                <button class="btn" id="basketWhatsApp">Send List via WhatsApp</button>
                <a href="enquiry.html?fromBasket=1" class="btn-outline" id="basketEnquiryLink">Transfer to Enquiry Form</a>
                <button class="btn-outline btn-sm" id="basketClear" style="border-color:rgba(255,123,123,0.35);color:#e09a9a;">Clear Basket</button>
            </div>
        </aside>
        <div class="toast" id="toast"></div>
    `;
    document.body.insertAdjacentHTML('beforeend', drawerHTML);

    const backdrop = document.getElementById('basketBackdrop');
    const drawer = document.getElementById('basketDrawer');
    const basketList = document.getElementById('basketList');
    const toast = document.getElementById('toast');

    let toastTimer;
    function showToast(msg) {
        toast.textContent = msg;
        toast.classList.add('show');
        clearTimeout(toastTimer);
        toastTimer = setTimeout(() => toast.classList.remove('show'), 2400);
    }

    function renderBasket() {
        const items = getBasket();
        document.querySelectorAll('.basket-count').forEach(el => el.textContent = items.length);

        if (!items.length) {
            basketList.innerHTML = `<p style="color:var(--muted);text-align:center;margin-top:40px;">Your quote basket is empty.<br>Add any spice, dry fruit, or seed to request a combined quote.</p>`;
            return;
        }

        basketList.innerHTML = items.map((item, idx) => `
            <div class="basket-item">
                <div>
                    <strong>${item.name}</strong>
                    <small>${item.mode || 'Wholesale / Retail'}</small>
                </div>
                <button class="basket-remove" data-remove="${idx}" aria-label="Remove">✕</button>
            </div>
        `).join('');

        basketList.querySelectorAll('[data-remove]').forEach(btn => {
            btn.addEventListener('click', () => {
                const updated = getBasket();
                updated.splice(Number(btn.dataset.remove), 1);
                saveBasket(updated);
                renderBasket();
            });
        });
    }

    const openBasket = () => { renderBasket(); backdrop.classList.add('open'); drawer.classList.add('open'); };
    const closeBasket = () => { backdrop.classList.remove('open'); drawer.classList.remove('open'); };

    document.querySelectorAll('.basket-trigger').forEach(btn => btn.addEventListener('click', openBasket));
    document.getElementById('basketClose').addEventListener('click', closeBasket);
    backdrop.addEventListener('click', closeBasket);

    document.getElementById('basketClear').addEventListener('click', () => {
        saveBasket([]);
        renderBasket();
        showToast('Quote basket cleared');
    });

    document.getElementById('basketWhatsApp').addEventListener('click', () => {
        const items = getBasket();
        if (!items.length) return showToast('Add at least one product first');
        const listText = items.map((i, n) => `${n + 1}. ${i.name} (${i.mode || 'Standard'})`).join('\n');
        const msg = `Hello Khushboo Traders,\nI would like a quote for the following items:\n${listText}`;
        window.open(`https://wa.me/${WA_NUMBER}?text=${encodeURIComponent(msg)}`, '_blank');
    });

    let currentPackMode = 'Retail Packs';
    document.querySelectorAll('[data-add-basket]').forEach(btn => {
        btn.addEventListener('click', () => {
            const name = btn.dataset.addBasket;
            const items = getBasket();
            if (!items.some(i => i.name === name && i.mode === currentPackMode)) {
                items.push({ name, mode: currentPackMode });
                saveBasket(items);
                renderBasket();
                showToast(`✦ Added "${name}" to Quote Basket`);
            } else {
                showToast(`"${name}" is already in your basket`);
            }
        });
    });

    renderBasket();

    // ==================== 6. RETAIL / WHOLESALE TOGGLE ====================
    const modeBtns = document.querySelectorAll('.mode-btn');
    if (modeBtns.length) {
        modeBtns.forEach(btn => {
            btn.addEventListener('click', () => {
                modeBtns.forEach(b => b.classList.remove('active'));
                btn.classList.add('active');
                const mode = btn.dataset.mode;
                currentPackMode = mode === 'wholesale' ? 'Bulk Wholesale' : 'Retail Packs';

                document.querySelectorAll('.pack-note').forEach(note => {
                    note.textContent = mode === 'wholesale' ? note.dataset.wholesale : note.dataset.retail;
                });
            });
        });
    }

    // ==================== 7. GALLERY FILTER, SEARCH & LIGHTBOX ====================
    const galleryItems = document.querySelectorAll('.gallery-item');
    const filterBtns = document.querySelectorAll('.filter-btn');
    const searchInput = document.getElementById('gallerySearch');
    let activeCategory = 'all';

    function applyGalleryFilters() {
        const query = searchInput ? searchInput.value.trim().toLowerCase() : '';
        galleryItems.forEach(item => {
            const matchesCat = activeCategory === 'all' || item.classList.contains(activeCategory);
            const title = (item.querySelector('h3')?.textContent || '').toLowerCase();
            item.style.display = (matchesCat && title.includes(query)) ? 'flex' : 'none';
        });
    }

    filterBtns.forEach(btn => {
        btn.addEventListener('click', () => {
            filterBtns.forEach(b => b.classList.remove('active'));
            btn.classList.add('active');
            activeCategory = btn.dataset.category || 'all';
            applyGalleryFilters();
        });
    });

    if (searchInput) searchInput.addEventListener('input', applyGalleryFilters);

    const lightbox = document.getElementById('lightbox');
    if (lightbox) {
        const lbImg = document.getElementById('lightboxImg');
        const lbTitle = document.getElementById('lightboxTitle');
        const lbWa = document.getElementById('lightboxWa');
        const lbEnq = document.getElementById('lightboxEnq');
        const lbClose = document.getElementById('lightboxClose');

        document.querySelectorAll('.gallery-item .product-3d-stage').forEach(stage => {
            stage.addEventListener('click', () => {
                const card = stage.closest('.gallery-item');
                const img = stage.querySelector('img');
                const title = card.querySelector('h3').textContent;
                lbImg.src = img.src;
                lbImg.alt = title;
                lbTitle.textContent = title;
                lbWa.href = `https://wa.me/${WA_NUMBER}?text=${encodeURIComponent('Hello Khushboo Traders, I would like to enquire about ' + title)}`;
                lbEnq.href = `enquiry.html?product=${encodeURIComponent(title)}`;
                lightbox.classList.add('open');
            });
        });

        const closeLb = () => lightbox.classList.remove('open');
        if (lbClose) lbClose.addEventListener('click', closeLb);
        lightbox.addEventListener('click', e => { if (e.target === lightbox) closeLb(); });
        document.addEventListener('keydown', e => { if (e.key === 'Escape') { closeLb(); closeBasket(); } });
    }

    // ==================== 8. ENQUIRY AUTO-FILL & WHATSAPP SUBMIT ====================
    const productField = document.getElementById('productInput');
    if (productField) {
        const params = new URLSearchParams(window.location.search);
        if (params.get('fromBasket') === '1') {
            const items = getBasket();
            if (items.length) {
                productField.value = items.map(i => `${i.name} (${i.mode})`).join(', ');
            }
        } else if (params.get('product')) {
            productField.value = params.get('product');
        }
    }

    const waSubmitBtn = document.getElementById('sendViaWhatsApp');
    if (waSubmitBtn) {
        waSubmitBtn.addEventListener('click', () => {
            const name = document.querySelector('[name="Name"]')?.value.trim() || 'Customer';
            const mobile = document.querySelector('[name="Mobile"]')?.value.trim() || '-';
            const product = document.querySelector('[name="Product"]')?.value.trim() || 'General Enquiry';
            const qty = document.querySelector('[name="Quantity"]')?.value.trim() || 'Not specified';
            const msg = document.querySelector('[name="Message"]')?.value.trim() || '-';

            const text = `Hello Khushboo Traders,\n*New Product Enquiry*\n• Name: ${name}\n• Mobile: ${mobile}\n• Product: ${product}\n• Quantity: ${qty}\n• Message: ${msg}`;
            window.open(`https://wa.me/${WA_NUMBER}?text=${encodeURIComponent(text)}`, '_blank');
        });
    }
});