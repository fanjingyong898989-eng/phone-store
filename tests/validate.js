const fs = require('fs');
const path = require('path');
const assert = require('assert');

const root = path.join(__dirname, '..');
const read = (name) => fs.readFileSync(path.join(root, name), 'utf8');

const dataText = read('data.js');
const dataMatch = dataText.match(/const phoneData = (\[[\s\S]*\]);/);
assert.ok(dataMatch, 'data.js 中未找到 phoneData');
const phoneData = JSON.parse(dataMatch[1]);
const dateMatch = dataText.match(/const quoteDate = "([^"]+)"/);
assert.ok(dateMatch, '未找到 quoteDate');

assert.strictEqual(phoneData.length, 1428, '机型记录数应为 1428');
phoneData.forEach((p, i) => {
    assert.ok(p.name, `第 ${i} 条缺少 name`);
    assert.ok(p.brand, `第 ${i} 条缺少 brand`);
    assert.ok(p.group, `第 ${i} 条缺少 group`);
    assert.strictEqual(typeof p.price, 'number', `第 ${i} 条 price 不是数字`);
    assert.ok(p.price > 0, `第 ${i} 条价格异常`);
});

const index = read('index.html');
const quote = read('quote.html');
const script = read('script.js');
const advisor = read('advisor.js');
const leads = read('leads.js');

['data.js', 'advisor.js', 'advisor.css', 'leads.js', 'script.js', 'styles.css', 'quote.html'].forEach((file) => {
    assert.ok(fs.existsSync(path.join(root, file)), `缺少文件 ${file}`);
});

assert.ok(index.includes('13355044662'), '首页缺少电话');
assert.ok(index.includes('271590876'), '首页缺少微信');
assert.ok(script.includes('13355044662'), '脚本缺少电话常量');
assert.ok(script.includes('271590876'), '脚本缺少微信常量');
assert.ok(quote.includes('13355044662'), '报价单缺少电话');
assert.ok(quote.includes('271590876'), '报价单缺少微信');
assert.ok(index.includes('advisor.css'), '首页缺少顾问样式引用');
assert.ok(index.includes('advisor.js'), '首页缺少顾问脚本引用');
assert.ok(index.includes('leads.js'), '首页缺少线索脚本引用');

const secretPattern = /(sk-[A-Za-z0-9]{10,}|api[_-]?key\s*[:=]\s*['"][^'"]+|secret\s*[:=]\s*['"][^'"]+)/i;
assert.ok(!secretPattern.test(index + advisor + leads + script), '前端代码中发现疑似 API Key 或密钥');

const Advisor = require(path.join(root, 'advisor.js'));
const results = Advisor.matchProducts(phoneData, { budget: '2000-2999', brand: '苹果', use: '日常使用' });
assert.ok(Array.isArray(results), '推荐结果应为数组');
results.forEach((p) => {
    assert.strictEqual(p.group, '苹果', '品牌筛选结果必须为苹果');
    assert.ok(p.price >= 2000 && p.price <= 2999, '预算筛选结果价格越界');
});

const Leads = require(path.join(root, 'leads.js'));
const invalid = Leads.addLead({ phone: '12345678901', name: '测试' });
assert.strictEqual(invalid.ok, false, '错误手机号应校验失败');
assert.ok(Leads.toCSV([]).includes('手机号'), 'CSV 表头应包含手机号');

const compareRows = Advisor.compareProducts(results.slice(0, 3));
assert.ok(compareRows.length <= 3, '对比最多 3 款');

console.log('校验通过：');
console.log('- 机型记录：' + phoneData.length + ' 条');
console.log('- 报价日期：' + dateMatch[1]);
console.log('- 苹果 2000-2999 元推荐：' + results.length + ' 款');
console.log('- 电话、微信、页面引用、手机号校验和前端密钥检查均通过');
