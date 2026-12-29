/* 客户线索：第一阶段保存在当前浏览器 localStorage；未接后端前不宣称云端持久化。
   前台只要求称呼和联系方式；预算、品牌、用途、候选机型等顾问上下文自动带入记录。 */
(function (global) {
    'use strict';

    var STORAGE_KEY = 'yongzi_phone_leads_v1';
    var PHONE_PATTERN = /^1[3-9]\d{9}$/;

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

    function normalizeContact(lead) {
        return String((lead.contact || lead.phone || '') || '').trim();
    }

    function getContactType(contact) {
        return PHONE_PATTERN.test(contact) ? '电话' : '微信/其他';
    }

    function validateLead(lead) {
        var errors = [];
        var contact = normalizeContact(lead);
        var name = String(lead.name || '').trim();
        var model = String(lead.model || '').trim();
        var need = String(lead.need || '').trim();
        var brand = String(lead.brand || '').trim();
        var use = String(lead.use || '').trim();
        var candidates = String(lead.candidates || '').trim();

        if (!contact) errors.push('请填写手机号或微信号');
        if (/^\d{11}$/.test(contact) && !PHONE_PATTERN.test(contact)) errors.push('手机号格式不正确');
        if (contact.length > 60) errors.push('联系方式过长');
        if (name.length > 30) errors.push('称呼过长');
        if (model.length > 80) errors.push('意向机型过长');
        if (need.length > 300) errors.push('需求描述过长');
        if (brand.length > 30) errors.push('品牌偏好过长');
        if (use.length > 30) errors.push('用途描述过长');
        if (candidates.length > 500) errors.push('候选机型记录过长');
        return errors;
    }

    function addLead(lead) {
        var errors = validateLead(lead);
        if (errors.length) return { ok: false, errors: errors };

        var contact = normalizeContact(lead);
        var record = {
            id: Date.now() + '-' + Math.random().toString(36).slice(2, 8),
            createdAt: new Date().toISOString(),
            name: String(lead.name || '').trim(),
            contact: contact,
            contactType: getContactType(contact),
            model: String(lead.model || '').trim(),
            budget: String(lead.budget || '').trim(),
            brand: String(lead.brand || '').trim(),
            use: String(lead.use || '').trim(),
            candidates: String(lead.candidates || '').trim(),
            need: String(lead.need || '').trim(),
            quoteDate: typeof global.quoteDate !== 'undefined' ? global.quoteDate : ''
        };

        var list = loadLeads();
        list.push(record);
        var saved = saveLeads(list);
        return { ok: saved, errors: saved ? [] : ['浏览器本地存储失败，请改用电话或微信联系'], lead: record, total: list.length };
    }

    function csvEscape(value) {
        var text = String(value == null ? '' : value);
        return '"' + text.replace(/"/g, '""') + '"';
    }

    function toCSV(list) {
        var headers = ['提交时间', '称呼', '联系方式', '联系类型', '意向机型', '预算', '品牌偏好', '使用用途', '候选机型', '需求备注', '报价日期'];
        var rows = list.map(function (lead) {
            return [
                lead.createdAt,
                lead.name,
                lead.contact,
                lead.contactType,
                lead.model,
                lead.budget,
                lead.brand,
                lead.use,
                lead.candidates,
                lead.need,
                lead.quoteDate
            ].map(csvEscape).join(',');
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
        PHONE_PATTERN: PHONE_PATTERN,
        loadLeads: loadLeads,
        addLead: addLead,
        exportCSV: exportCSV,
        toCSV: toCSV,
        getContactType: getContactType,
        normalizeContact: normalizeContact
    };

    global.YongziLeads = Leads;
    if (typeof module !== 'undefined' && module.exports) module.exports = Leads;

    if (typeof document === 'undefined') return;

    document.addEventListener('DOMContentLoaded', function () {
        var form = document.getElementById('leadForm');
        if (!form) return;

        var nameInput = document.getElementById('leadName');
        var contactInput = document.getElementById('leadPhone');
        var modelInput = document.getElementById('leadModel');
        var budgetInput = document.getElementById('leadBudget');
        var brandInput = document.getElementById('leadBrand');
        var useInput = document.getElementById('leadUse');
        var candidatesInput = document.getElementById('leadCandidates');
        var needInput = document.getElementById('leadNeed');
        var status = document.getElementById('leadStatus');
        var exportBtn = document.getElementById('exportLeadsBtn');

        Leads.prefillModel = function (model) {
            if (modelInput) modelInput.value = model;
        };

        Leads.prefillAdvisorContext = function (context) {
            context = context || {};
            if (budgetInput) budgetInput.value = context.budget || '';
            if (brandInput) brandInput.value = context.brand || '';
            if (useInput) useInput.value = context.use || '';
            if (candidatesInput) candidatesInput.value = (context.candidates || []).join('；');
            if (needInput && context.need) needInput.value = context.need;
        };

        function setStatus(message, ok) {
            status.textContent = message;
            status.className = 'lead-status ' + (ok ? 'success' : 'error');
        }

        form.addEventListener('submit', function (e) {
            e.preventDefault();
            var result = addLead({
                name: nameInput ? nameInput.value : '',
                contact: contactInput ? contactInput.value : '',
                model: modelInput ? modelInput.value : '',
                budget: budgetInput ? budgetInput.value : '',
                brand: brandInput ? brandInput.value : '',
                use: useInput ? useInput.value : '',
                candidates: candidatesInput ? candidatesInput.value : '',
                need: needInput ? needInput.value : ''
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
