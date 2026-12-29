/* 客户线索：第一阶段保存在当前浏览器 localStorage；未接后端前不宣称云端持久化。 */
(function (global) {
    'use strict';

    var STORAGE_KEY = 'yongzi_phone_leads_v1';

    function loadLeads() {
        try {
            var raw = global.localStorage.getItem(STORAGE_KEY);
            var list = raw ? JSON.parse(raw) : [];
            return Array.isArray(list) ? list : [];
        } catch (e) {
            return [];
        }
    }

    function saveLeads(list) {
        try {
            global.localStorage.setItem(STORAGE_KEY, JSON.stringify(list));
            return true;
        } catch (e) {
            return false;
        }
    }

    function validateLead(lead) {
        var errors = [];
        if (!/^1[3-9]\d{9}$/.test(lead.phone || '')) errors.push('请填写正确的 11 位手机号码');
        if (lead.name && lead.name.length > 30) errors.push('称呼过长');
        if (lead.model && lead.model.length > 80) errors.push('意向机型过长');
        if (lead.need && lead.need.length > 300) errors.push('需求描述过长');
        return errors;
    }

    function addLead(lead) {
        var errors = validateLead(lead);
        if (errors.length) return { ok: false, errors: errors };
        var list = loadLeads();
        var record = {
            id: Date.now() + '-' + Math.random().toString(36).slice(2, 8),
            createdAt: new Date().toISOString(),
            name: (lead.name || '').trim(),
            phone: lead.phone.trim(),
            model: (lead.model || '').trim(),
            budget: lead.budget || '',
            need: (lead.need || '').trim()
        };
        list.push(record);
        var saved = saveLeads(list);
        return { ok: saved, errors: saved ? [] : ['浏览器本地存储失败，请改用电话或微信联系'], lead: record, total: list.length };
    }

    function csvEscape(value) {
        var text = String(value == null ? '' : value);
        return '"' + text.replace(/"/g, '""') + '"';
    }

    function toCSV(list) {
        var headers = ['提交时间', '称呼', '手机号', '意向机型', '预算', '需求'];
        var rows = list.map(function (lead) {
            return [lead.createdAt, lead.name, lead.phone, lead.model, lead.budget, lead.need].map(csvEscape).join(',');
        });
        return '﻿' + headers.map(csvEscape).join(',') + '\n' + rows.join('\n');
    }

    function exportCSV() {
        var list = loadLeads();
        if (!list.length) return { ok: false, message: '当前浏览器还没有线索记录' };
        var blob = new Blob([toCSV(list)], { type: 'text/csv;charset=utf-8;' });
        var url = URL.createObjectURL(blob);
        var a = document.createElement('a');
        a.href = url;
        a.download = '勇子科技手机线索-' + new Date().toISOString().slice(0, 10) + '.csv';
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
        URL.revokeObjectURL(url);
        return { ok: true, message: '已导出 ' + list.length + ' 条本机线索' };
    }

    var Leads = {
        STORAGE_KEY: STORAGE_KEY,
        loadLeads: loadLeads,
        addLead: addLead,
        exportCSV: exportCSV,
        toCSV: toCSV
    };

    global.YongziLeads = Leads;
    if (typeof module !== 'undefined' && module.exports) module.exports = Leads;

    if (typeof document === 'undefined') return;

    document.addEventListener('DOMContentLoaded', function () {
        var form = document.getElementById('leadForm');
        if (!form) return;

        var nameInput = document.getElementById('leadName');
        var phoneInput = document.getElementById('leadPhone');
        var modelInput = document.getElementById('leadModel');
        var budgetInput = document.getElementById('leadBudget');
        var needInput = document.getElementById('leadNeed');
        var status = document.getElementById('leadStatus');
        var exportBtn = document.getElementById('exportLeadsBtn');

        Leads.prefillModel = function (model) {
            if (modelInput) modelInput.value = model;
        };

        function setStatus(message, ok) {
            status.textContent = message;
            status.className = 'lead-status ' + (ok ? 'success' : 'error');
        }

        form.addEventListener('submit', function (e) {
            e.preventDefault();
            var result = addLead({
                name: nameInput.value,
                phone: phoneInput.value,
                model: modelInput.value,
                budget: budgetInput.value,
                need: needInput.value
            });
            if (!result.ok) {
                setStatus(result.errors.join('；'), false);
                return;
            }
            setStatus('已保存到本机浏览器，共 ' + result.total + ' 条线索；请尽快电话或微信跟进。注意：清理浏览器数据可能删除本机记录。', true);
            form.reset();
        });

        if (exportBtn) {
            exportBtn.addEventListener('click', function () {
                var result = exportCSV();
                setStatus(result.message, result.ok);
            });
        }
    });
})(typeof window !== 'undefined' ? window : globalThis);
