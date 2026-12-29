/* 勇子科技 AI 选机顾问：本地规则匹配，不调用外部大模型 API。
   推荐结果只使用 phoneData 中已存在的名称、品牌、分组和价格。 */
(function (global) {
    'use strict';

    var BUDGET_OPTIONS = [
        '1000元以下',
        '1000-1999',
        '2000-2999',
        '3000-3999',
        '4000元以上'
    ];

    var BRAND_OPTIONS = ['苹果', '华为', '荣耀', '小米', 'OPPO', 'VIVO', '三星', '其他安卓'];

    var USE_OPTIONS = ['日常使用', '拍照影像', '游戏性能', '备用/长辈使用', '其他'];

    function getBudgetRange(label) {
        switch (label) {
            case '1000元以下': return { min: 0, max: 1000 };
            case '1000-1999': return { min: 1000, max: 1999 };
            case '2000-2999': return { min: 2000, max: 2999 };
            case '3000-3999': return { min: 3000, max: 3999 };
            case '4000元以上': return { min: 4000, max: Infinity };
            default: return { min: 0, max: Infinity };
        }
    }

    function brandMatches(group, brand) {
        if (!brand || brand === '全部') return true;
        if (brand === '苹果') return group === '苹果';
        if (brand === '其他安卓') return group !== '苹果';
        return group === brand;
    }

    var NON_PHONE_PATTERN = /笔记本|MacBook|iPad|平板|大疆|无人机|相机/i;

    function isPhoneProduct(product) {
        return !NON_PHONE_PATTERN.test(product.name || '');
    }

    function scoreProduct(product, options) {
        var score = 0;
        var name = product.name || '';
        if (options.use === '拍照影像' && /Pro|Ultra|Max|Plus/i.test(name)) score += 2;
        if (options.use === '游戏性能' && /Pro|Turbo|Max|Ultra/i.test(name)) score += 2;
        if (options.use === '备用/长辈使用' && product.price <= 1500) score += 2;
        return score;
    }

    function matchProducts(data, options) {
        var budget = getBudgetRange(options.budget);
        return data
            .filter(function (p) {
                return isPhoneProduct(p) && p.price >= budget.min && p.price <= budget.max && brandMatches(p.group, options.brand);
            })
            .map(function (p) {
                return { product: p, score: scoreProduct(p, options) };
            })
            .sort(function (a, b) {
                if (b.score !== a.score) return b.score - a.score;
                return a.product.price - b.product.price;
            })
            .map(function (item) { return item.product; })
            .slice(0, 6);
    }

    function compareProducts(list) {
        return list.map(function (p) {
            return {
                name: p.name,
                brand: p.brand,
                group: p.group,
                price: p.price,
                note: '报价日期以 data.js 为准；成色、电池、维修记录、库存需人工核实'
            };
        });
    }

    var Advisor = {
        BUDGET_OPTIONS: BUDGET_OPTIONS,
        BRAND_OPTIONS: BRAND_OPTIONS,
        USE_OPTIONS: USE_OPTIONS,
        matchProducts: matchProducts,
        compareProducts: compareProducts,
        getBudgetRange: getBudgetRange,
        isPhoneProduct: isPhoneProduct
    };

    global.YongziAdvisor = Advisor;
    if (typeof module !== 'undefined' && module.exports) module.exports = Advisor;

    if (typeof document === 'undefined') return;

    document.addEventListener('DOMContentLoaded', function () {
        var messages = document.getElementById('advisorMessages');
        var quickActions = document.getElementById('advisorQuickActions');
        var input = document.getElementById('advisorInput');
        var sendBtn = document.getElementById('advisorSendBtn');
        var recommendGrid = document.getElementById('recommendGrid');
        var compareBody = document.getElementById('compareBody');
        var compareList = [];

        if (!messages || !quickActions || !recommendGrid) return;

        var state = { budget: '', brand: '', use: '' };
        var data = typeof phoneData !== 'undefined' ? phoneData : [];

        function escapeHtml(text) {
            return String(text == null ? '' : text)
                .replace(/&/g, '&amp;')
                .replace(/</g, '&lt;')
                .replace(/>/g, '&gt;')
                .replace(/"/g, '&quot;')
                .replace(/'/g, '&#39;');
        }

        function addMessage(text, role) {
            var bubble = document.createElement('div');
            bubble.className = 'advisor-message ' + (role || 'bot');
            bubble.textContent = text;
            messages.appendChild(bubble);
            messages.scrollTop = messages.scrollHeight;
        }

        function currentStep() {
            if (!state.budget) return 'budget';
            if (!state.brand) return 'brand';
            if (!state.use) return 'use';
            return 'done';
        }

        function renderQuickActions() {
            quickActions.innerHTML = '';
            var step = currentStep();
            var options = [];
            if (step === 'budget') options = BUDGET_OPTIONS;
            if (step === 'brand') options = BRAND_OPTIONS;
            if (step === 'use') options = USE_OPTIONS;
            if (step === 'done') options = ['重新选择条件', '查看完整报价单'];

            options.forEach(function (option) {
                var btn = document.createElement('button');
                btn.type = 'button';
                btn.className = 'quick-btn';
                btn.textContent = option;
                btn.addEventListener('click', function () { handleQuick(option); });
                quickActions.appendChild(btn);
            });
        }

        function handleQuick(option) {
            if (option === '重新选择条件') {
                state = { budget: '', brand: '', use: '' };
                compareList = [];
                renderCompare();
                recommendGrid.innerHTML = '';
                addMessage('已清空之前的选择，请先选预算。', 'bot');
                renderQuickActions();
                return;
            }
            if (option === '查看完整报价单') {
                location.href = 'quote.html';
                return;
            }

            var step = currentStep();
            if (step === 'budget') {
                state.budget = option;
                addMessage('预算：' + option, 'user');
                addMessage('好的，请选择品牌偏好。', 'bot');
            } else if (step === 'brand') {
                state.brand = option;
                addMessage('品牌：' + option, 'user');
                addMessage('请选择主要用途。', 'bot');
            } else if (step === 'use') {
                state.use = option;
                addMessage('用途：' + option, 'user');
                showRecommendations();
            }
            renderQuickActions();
        }

        function showRecommendations() {
            var results = matchProducts(data, state);
            if (!results.length) {
                recommendGrid.innerHTML = '<div class="empty-tip">当前条件下没有匹配机型，可放宽预算或品牌后再试；也可电话或微信咨询人工推荐。</div>';
                addMessage('当前条件下未找到匹配机型，建议放宽预算或品牌，或直接联系门店人工核实。', 'bot');
                return;
            }

            addMessage('已从现有报价单中筛选 ' + results.length + ' 款；价格为报价日期行情，库存、成色和维修情况需人工核实。', 'bot');
            renderRecommendations(results);
        }

        function renderRecommendations(results) {
            var advisorContext = {
                budget: state.budget,
                brand: state.brand,
                use: state.use,
                candidates: results.map(function (p) { return p.name; })
            };
            recommendGrid.innerHTML = '';
            results.forEach(function (p) {
                var card = document.createElement('div');
                card.className = 'recommend-card';
                card.innerHTML =
                    '<div class="recommend-brand">' + escapeHtml(p.group) + ' · ' + escapeHtml(p.brand) + '</div>' +
                    '<div class="recommend-name">' + escapeHtml(p.name) + '</div>' +
                    '<div class="recommend-price">¥' + escapeHtml(p.price) + '</div>' +
                    '<div class="recommend-note">报价日期：' + (typeof quoteDate !== 'undefined' ? quoteDate : '以页面标注为准') + '；未标注库存、成色、电池与保修。</div>' +
                    '<div class="recommend-actions">' +
                    '<button type="button" class="mini-btn compare-btn">加入对比</button>' +
                    '<button type="button" class="mini-btn lead-btn">咨询这款</button>' +
                    '</div>';

                card.querySelector('.compare-btn').addEventListener('click', function () { addToCompare(p); });
                card.querySelector('.lead-btn').addEventListener('click', function () {
                    if (global.YongziLeads) {
                        global.YongziLeads.prefillModel(p.name);
                        global.YongziLeads.prefillAdvisorContext(advisorContext);
                    }
                    var leadForm = document.getElementById('lead-form');
                    if (leadForm) leadForm.scrollIntoView({ behavior: 'smooth' });
                });
                recommendGrid.appendChild(card);
            });
        }

        function addToCompare(product) {
            var exists = compareList.some(function (p) { return p.name === product.name && p.price === product.price; });
            if (exists) {
                addMessage('该机型已在对比列表中。', 'bot');
                return;
            }
            if (compareList.length >= 3) {
                addMessage('对比最多保留 3 款机型，请先移除一款。', 'bot');
                return;
            }
            compareList.push(product);
            renderCompare();
        }

        function renderCompare() {
            if (!compareList.length) {
                compareBody.className = 'compare-empty';
                compareBody.textContent = '尚未加入对比机型。';
                return;
            }
            compareBody.className = '';
            var rows = compareProducts(compareList);
            var html = '<table class="compare-table"><thead><tr><th>机型</th><th>品牌</th><th>分组</th><th>报价</th><th>数据备注</th><th>操作</th></tr></thead><tbody>';
            rows.forEach(function (row, index) {
                html += '<tr>' +
                    '<td>' + escapeHtml(row.name) + '</td>' +
                    '<td>' + escapeHtml(row.brand) + '</td>' +
                    '<td>' + escapeHtml(row.group) + '</td>' +
                    '<td>¥' + escapeHtml(row.price) + '</td>' +
                    '<td>' + escapeHtml(row.note) + '</td>' +
                    '<td><button type="button" class="mini-btn remove-compare" data-index="' + index + '">移除</button></td>' +
                    '</tr>';
            });
            html += '</tbody></table>';
            compareBody.innerHTML = html;
            compareBody.querySelectorAll('.remove-compare').forEach(function (btn) {
                btn.addEventListener('click', function () {
                    compareList.splice(Number(btn.getAttribute('data-index')), 1);
                    renderCompare();
                });
            });
        }

        function parseFreeText(text) {
            var lower = text.toLowerCase();
            if (/1000|一千以下|千元以下/.test(text) && !state.budget) state.budget = '1000元以下';
            if (/1000[-–—]1999|一千到两千/.test(text)) state.budget = '1000-1999';
            if (/2000[-–—]2999|两千到三千/.test(text)) state.budget = '2000-2999';
            if (/3000[-–—]3999|三千到四千/.test(text)) state.budget = '3000-3999';
            if (/4000|四千以上/.test(text)) state.budget = '4000元以上';
            BRAND_OPTIONS.forEach(function (brand) {
                if (!state.brand && lower.indexOf(brand.toLowerCase()) >= 0) state.brand = brand;
            });
            USE_OPTIONS.forEach(function (use) {
                if (!state.use && text.indexOf(use) >= 0) state.use = use;
            });
        }

        function handleSend() {
            var text = input.value.trim();
            if (!text) return;
            addMessage(text, 'user');
            input.value = '';
            parseFreeText(text);

            var keywordResults = data.filter(function (p) {
                return isPhoneProduct(p) && (p.name.toLowerCase().indexOf(text.toLowerCase()) >= 0 || p.brand.toLowerCase().indexOf(text.toLowerCase()) >= 0);
            }).slice(0, 6);

            if (currentStep() !== 'done') {
                var step = currentStep();
                addMessage(step === 'budget' ? '请先选择预算区间。' : step === 'brand' ? '请选择品牌偏好。' : '请选择主要用途。', 'bot');
                renderQuickActions();
                return;
            }
            if (keywordResults.length) {
                renderRecommendations(keywordResults);
            } else {
                showRecommendations();
            }
        }

        sendBtn.addEventListener('click', handleSend);
        input.addEventListener('keydown', function (e) {
            if (e.key === 'Enter') handleSend();
        });

        addMessage('您好，我是勇子科技 AI 选机顾问。请先选择预算，我会从现有报价单里筛选真实机型。', 'bot');
        renderQuickActions();
        renderCompare();
        renderRecommendations(data.filter(isPhoneProduct).slice(0, 6));
    });
})(typeof window !== 'undefined' ? window : globalThis);
