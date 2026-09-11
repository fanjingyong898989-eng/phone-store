// 黑科技笑话数据
const funnyJokes = [
    {
        title: "AI的烦恼",
        content: "手机AI助手说：我能识别1000种物体。用户：那识别一下我是不是该买新手机？AI：识别失败，因为你总是舍不得花钱。我决定关机冥想，人工智能也需要mental health。"
    },
    {
        title: "折叠屏的自白",
        content: "折叠屏手机：我可以变成平板！用户：太牛了！几秒后...用户：这屏幕折痕怎么回事？折叠屏：那是我的身份证明啊。我就像一个双重人格的明星，白天是手机，晚上是平板，从不重样。"
    },
    {
        title: "充电宝的吐槽",
        content: "充电宝：我10000毫安，能充8次手机。用户3小时后：为什么还剩3%？充电宝：哥们，你这是在吸我的血啊！我感觉自己像个职业献血者，每天都在贡献能量。"
    },
    {
        title: "5G网络的梦想",
        content: "5G：我速度贼快，下载无压力！用户：真的吗？5G：只要你的套餐够贵...用户转身就买了4G。我就像个富二代，技术顶尖但太烧钱，最后还是普通网友赢了。"
    },
    {
        title: "摄像头的秘密",
        content: "后置108MP摄像头：我像素超高！用户：为什么我的照片总是糊的？摄像头：那是你拍照的手抖啊！我像个天才演员，再好的技术也拯救不了群众演员的演技。"
    },
    {
        title: "电池的独白",
        content: "5000mAh电池：我续航超长！用户：真的能用两天？电池：那是我玩游戏的情况下...用户激怒：老哥你这是诱导消费啊！我就像个骗子，总是承诺太多，做得太少。"
    }
];

// 手机报价数据 - 精选热销款
const phoneData = [
    // 华为系列
    { id: 1, name: "华为 Mate80", spec: "12+512GB", type: "全国原封", price: 4530, brand: "huawei", color: "雪域白" },
    { id: 2, name: "华为 Mate80", spec: "16+512GB", type: "全国原封", price: 4750, brand: "huawei", color: "云杉绿" },
    { id: 3, name: "华为 Mate80pro", spec: "12+512GB", type: "全国原封", price: 5600, brand: "huawei", color: "雪域白" },
    { id: 4, name: "华为 Mate80pro", spec: "16+1T", type: "全国原封", price: 6900, brand: "huawei", color: "雪域白" },
    { id: 5, name: "华为 Mate70", spec: "12+256GB", type: "全国原封", price: 3500, brand: "huawei", color: "雪域白" },
    { id: 6, name: "华为 nova15", spec: "12+512GB", type: "全国原封", price: 2400, brand: "huawei", color: "幻夜黑" },
    { id: 7, name: "华为 MateX6", spec: "12+512GB", type: "全国原封", price: 8900, brand: "huawei", color: "星云白" },
    { id: 8, name: "华为 MateX7", spec: "12+512GB", type: "全国原封", price: 11600, brand: "huawei", color: "幻影紫" },

    // 荣耀系列
    { id: 9, name: "荣耀 Magic8", spec: "16+1T", type: "省内原封", price: 5100, brand: "honor", color: "天青色" },
    { id: 10, name: "荣耀 Magic8pro", spec: "16+512GB", type: "省内原封", price: 5250, brand: "honor", color: "绒黑色" },
    { id: 11, name: "荣耀 200", spec: "16+512GB", type: "全国原封", price: 2070, brand: "honor", color: "天海青" },
    { id: 12, name: "荣耀 600pro", spec: "16+512GB", type: "省内原封", price: 4000, brand: "honor", color: "光羽蓝" },
    { id: 13, name: "荣耀 X70", spec: "12+256GB", type: "全国原封", price: 1870, brand: "honor", color: "朱砂红" },
    { id: 14, name: "荣耀 X80i", spec: "12+256GB", type: "省内原封", price: 2100, brand: "honor", color: "流沙粉" },
    { id: 15, name: "荣耀 Play10", spec: "8+256GB", type: "全国原封", price: 1320, brand: "honor", color: "沙漠金" },
    { id: 16, name: "荣耀 Power2", spec: "12+512GB", type: "省内原封", price: 2950, brand: "honor", color: "幻夜黑" },

    // OPPO系列
    { id: 17, name: "OPPO Find X9", spec: "16+512GB", type: "省内", price: 4550, brand: "oppo", color: "霜白" },
    { id: 18, name: "OPPO Reno16", spec: "12+256GB", type: "省内", price: 3000, brand: "oppo", color: "星河紫" },
    { id: 19, name: "OPPO A6", spec: "12+512GB", type: "省内", price: 2160, brand: "oppo", color: "粉梦生花" },
    { id: 20, name: "OPPO K12S", spec: "12+256GB", type: "不怕串", price: 1810, brand: "oppo", color: "玫瑰紫" },
    { id: 21, name: "OPPO K13turbo", spec: "12+256GB", type: "普通", price: 2025, brand: "oppo", color: "初号紫" },
    { id: 22, name: "OPPO A3i", spec: "12+256GB", type: "普通", price: 1640, brand: "oppo", color: "星辰紫" },
    { id: 23, name: "OPPO A6K", spec: "12+256GB", type: "省内", price: 1850, brand: "oppo", color: "海贝白" },
    { id: 24, name: "OPPO A5X", spec: "6+128GB", type: "省内", price: 1100, brand: "oppo", color: "玄武黑" },

    // 其他品牌
    { id: 25, name: "一加 Turbo 6V", spec: "12+256GB", type: "普通", price: 2130, brand: "other", color: "新星白" },
    { id: 26, name: "大疆 Osmo Pocket 4", spec: "标准版", type: "普通", price: 2890, brand: "other", color: "黑" },

    // 更多华为机型
    { id: 27, name: "华为 畅玩80", spec: "8+256GB", type: "全国原封", price: 1270, brand: "huawei", color: "珍珠白" },
    { id: 28, name: "华为 畅享80S", spec: "8+256GB", type: "全国原封", price: 1285, brand: "huawei", color: "晴空蓝" },
    { id: 29, name: "华为 Mate80pro max", spec: "16+1T", type: "全国原封", price: 8000, brand: "huawei", color: "极地银" },
    { id: 30, name: "华为 Mate80RS非凡大师", spec: "20+1T", type: "全国原封", price: 10500, brand: "huawei", color: "玄黑" },

    // 更多荣耀机型
    { id: 31, name: "荣耀 X80pro max", spec: "12+512GB", type: "省内原封", price: 2420, brand: "honor", color: "元气橙" },
    { id: 32, name: "荣耀 X70i", spec: "12+512GB", type: "省内原封", price: 1880, brand: "honor", color: "天海青" },
    { id: 33, name: "荣耀 600超级版", spec: "12+512GB", type: "省内原封", price: 3150, brand: "honor", color: "光羽蓝" },
    { id: 34, name: "荣耀 Play10A", spec: "6+128GB", type: "全国原封", price: 950, brand: "honor", color: "碧空蓝" },

    // 更多OPPO机型
    { id: 35, name: "OPPO K13turbo pro", spec: "12+256GB", type: "普通", price: 2360, brand: "oppo", color: "黑武士" },
    { id: 36, name: "OPPO A6Pro", spec: "12+256GB", type: "省内", price: 1910, brand: "oppo", color: "墨玉黑" },
    { id: 37, name: "OPPO Find X9 Ultra", spec: "12+256GB", type: "普通", price: 6200, brand: "oppo", color: "极地冰川" }
];
