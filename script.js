// 勇子科技手机商城 - 前端交互
// 依赖 data.js 中定义的 phoneData 与 funnyJokes

(function () {
    'use strict';

    const productsGrid = document.getElementById('productsGrid');
    const funnyGrid = document.querySelector('.funny-grid');
    const searchInput = document.getElementById('searchInput');
    const filterBtns = document.querySelectorAll('.filter-btn');
    const contactForm = document.getElementById('contactForm');

    let currentFilter = 'all';
    let keyword = '';

    function formatPrice(n) {
        return '¥' + Number(n).toLocaleString('zh-CN');
    }

    function escapeHtml(s) {
        return String(s).replace(/[&<>"']/g, function (c) {
            return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
        });
    }

    function renderProducts() {
        if (!productsGrid) return;
        const list = (typeof phoneData !== 'undefined' ? phoneData : []).filter(function (p) {
            const brandOk = currentFilter === 'all' || p.brand === currentFilter;
            const kw = keyword.trim().toLowerCase();
            const textOk = !kw || [p.name, p.spec, p.type, p.color, p.brand]
                .join(' ').toLowerCase().indexOf(kw) !== -1;
            return brandOk && textOk;
        });

        if (!list.length) {
            productsGrid.innerHTML = '<p style="grid-column:1/-1;text-align:center;color:#888;padding:40px 0;">没有找到匹配的机型，换个关键词试试～</p>';
            return;
        }

        productsGrid.innerHTML = list.map(function (p) {
            return [
                '<div class="product-card" data-id="' + p.id + '">',
                '  <div class="product-image">📱</div>',
                '  <div class="product-info">',
                '    <div class="product-name">' + escapeHtml(p.name) + '</div>',
                '    <div class="product-spec">' + escapeHtml(p.spec) + ' · ' + escapeHtml(p.color) + '</div>',
                '    <span class="product-type">' + escapeHtml(p.type) + '</span>',
                '    <div class="product-price">' + formatPrice(p.price) + '</div>',
                '    <button class="product-btn" type="button" data-name="' + escapeHtml(p.name + ' ' + p.spec) + '">立即咨询</button>',
                '  </div>',
                '</div>'
            ].join('');
        }).join('');
    }

    function renderJokes() {
        if (!funnyGrid) return;
        const jokes = typeof funnyJokes !== 'undefined' ? funnyJokes : [];
        funnyGrid.innerHTML = jokes.map(function (j) {
            return [
                '<div class="funny-card">',
                '  <h3>' + escapeHtml(j.title) + '</h3>',
                '  <p>' + escapeHtml(j.content) + '</p>',
                '</div>'
            ].join('');
        }).join('');
    }

    if (searchInput) {
        searchInput.addEventListener('input', function (e) {
            keyword = e.target.value || '';
            renderProducts();
        });
    }

    filterBtns.forEach(function (btn) {
        btn.addEventListener('click', function () {
            filterBtns.forEach(function (b) { b.classList.remove('active'); });
            btn.classList.add('active');
            currentFilter = btn.getAttribute('data-filter') || 'all';
            renderProducts();
        });
    });

    if (productsGrid) {
        productsGrid.addEventListener('click', function (e) {
            const btn = e.target.closest('.product-btn');
            if (!btn) return;
            const model = btn.getAttribute('data-name') || '';
            const contact = document.getElementById('contact');
            const textarea = contactForm && contactForm.querySelector('textarea');
            if (textarea) {
                textarea.value = '我想咨询：' + model + '，请问当前有货吗？';
            }
            if (contact) contact.scrollIntoView({ behavior: 'smooth' });
        });
    }

    if (contactForm) {
        contactForm.addEventListener('submit', function (e) {
            e.preventDefault();
            alert('咨询已记录！我们会尽快通过您留的电话联系您。');
            contactForm.reset();
        });
    }

    renderProducts();
    renderJokes();
})();
