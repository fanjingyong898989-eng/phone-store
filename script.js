// 勇子科技报价商城 —— 1428 款原价展示 + 本店可办国补标注
(function () {
    'use strict';

    const DATA = typeof phoneData !== 'undefined' ? phoneData : [];
    const PAGE_SIZE = 60;
    const PHONE = '13355044662';
    const WECHAT = '271590876';

    const grid = document.getElementById('productsGrid');
    const brandBox = document.getElementById('brandButtons');
    const searchInput = document.getElementById('searchInput');
    const priceRange = document.getElementById('priceRange');
    const sortBy = document.getElementById('sortBy');
    const resultCount = document.getElementById('resultCount');
    const loadMoreBtn = document.getElementById('loadMoreBtn');

    let currentGroup = 'all';
    let shown = 0;
    let filtered = [];

    function esc(s) {
        return String(s).replace(/[&<>"']/g, function (c) {
            return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
        });
    }

    function fmt(n) {
        return '¥' + Number(n).toLocaleString('zh-CN');
    }

    function buildBrandButtons() {
        const counts = {};
        DATA.forEach(function (p) { counts[p.group] = (counts[p.group] || 0) + 1; });
        const order = ['华为', '苹果', '荣耀', 'VIVO', 'OPPO', '小米', '三星', '大疆', '百度'];
        const groups = order.filter(function (g) { return counts[g]; });
        Object.keys(counts).forEach(function (g) { if (groups.indexOf(g) < 0) groups.push(g); });
        const html = ['<button class="filter-btn active" type="button" data-group="all">全部 ' + DATA.length + '</button>']
            .concat(groups.map(function (g) {
                return '<button class="filter-btn" type="button" data-group="' + esc(g) + '">' + esc(g) + ' ' + counts[g] + '</button>';
            })).join('');
        brandBox.innerHTML = html;
        brandBox.addEventListener('click', function (e) {
            const b = e.target.closest('.filter-btn');
            if (!b) return;
            brandBox.querySelectorAll('.filter-btn').forEach(function (x) { x.classList.remove('active'); });
            b.classList.add('active');
            currentGroup = b.getAttribute('data-group');
            applyFilter();
        });
    }

    function applyFilter() {
        const kw = (searchInput.value || '').trim().toLowerCase();
        const terms = kw ? kw.split(/\s+/) : [];
        const range = (priceRange.value || 'all').split('-');
        const lo = range.length === 2 ? Number(range[0]) : 0;
        const hi = range.length === 2 ? Number(range[1]) : Infinity;

        filtered = DATA.filter(function (p) {
            if (currentGroup !== 'all' && p.group !== currentGroup) return false;
            if (p.price < lo || p.price > hi) return false;
            if (terms.length) {
                const hay = (p.name + ' ' + p.brand + ' ' + p.group).toLowerCase();
                for (let i = 0; i < terms.length; i++) {
                    if (hay.indexOf(terms[i]) === -1) return false;
                }
            }
            return true;
        });

        const sort = sortBy.value;
        if (sort === 'asc') filtered.sort(function (a, b) { return a.price - b.price; });
        else if (sort === 'desc') filtered.sort(function (a, b) { return b.price - a.price; });

        shown = 0;
        grid.innerHTML = '';
        resultCount.textContent = '共 ' + filtered.length + ' 款';
        appendPage();
    }

    function appendPage() {
        const end = Math.min(shown + PAGE_SIZE, filtered.length);
        const chunk = filtered.slice(shown, end);
        if (!chunk.length) {
            if (!filtered.length) {
                grid.innerHTML = '<p class="empty-tip">没找到匹配的机型，换个关键词试试，或直接打电话咨询当天价。</p>';
            }
            loadMoreBtn.style.display = 'none';
            return;
        }
        const html = chunk.map(function (p) {
            return [
                '<div class="product-card">',
                '  <div class="product-image">📱</div>',
                '  <div class="product-info">',
                '    <div class="product-name">' + esc(p.name) + '</div>',
                '    <span class="product-type">' + esc(p.brand) + '</span>',
                '    <div class="product-price">' + fmt(p.price) + '</div>',
                '    <div class="product-subsidy">本店可办国补 · 以门店核验为准</div>',
                '    <button class="product-btn" type="button" data-name="' + esc(p.name) + '" data-price="' + esc(fmt(p.price)) + '">询价</button>',
                '  </div>',
                '</div>'
            ].join('');
        }).join('');
        grid.insertAdjacentHTML('beforeend', html);
        shown = end;
        if (shown >= filtered.length) {
            loadMoreBtn.style.display = 'none';
        } else {
            loadMoreBtn.style.display = '';
            loadMoreBtn.disabled = false;
            loadMoreBtn.textContent = '加载更多（已显示 ' + shown + ' / ' + filtered.length + '）';
        }
    }

    function copyWechat() {
        const msg = '已复制微信号 ' + WECHAT + '，加微信问当天价';
        function fallback() {
            const ta = document.createElement('textarea');
            ta.value = WECHAT;
            document.body.appendChild(ta);
            ta.select();
            try { document.execCommand('copy'); } catch (e) {}
            document.body.removeChild(ta);
            alert(msg);
        }
        if (navigator.clipboard && navigator.clipboard.writeText) {
            navigator.clipboard.writeText(WECHAT).then(function () { alert(msg); }).catch(fallback);
        } else fallback();
    }

    searchInput.addEventListener('input', applyFilter);
    priceRange.addEventListener('change', applyFilter);
    sortBy.addEventListener('change', applyFilter);
    loadMoreBtn.addEventListener('click', appendPage);

    grid.addEventListener('click', function (e) {
        const btn = e.target.closest('.product-btn');
        if (!btn) return;
        const name = btn.getAttribute('data-name') || '';
        const price = btn.getAttribute('data-price') || '';
        if (confirm('咨询「' + name + '（' + price + '）」？\n将拨打门店电话 ' + PHONE + '，以当天实价为准。')) {
            location.href = 'tel:' + PHONE;
        }
    });

    ['copyWechat', 'copyWechat2'].forEach(function (id) {
        const el = document.getElementById(id);
        if (el) el.addEventListener('click', copyWechat);
    });

    const totalEl = document.getElementById('totalCount');
    if (totalEl) totalEl.textContent = DATA.length;
    const dateEl = document.getElementById('quoteDate');
    if (dateEl && typeof quoteDate !== 'undefined') dateEl.textContent = quoteDate;

    buildBrandButtons();
    applyFilter();
})();
