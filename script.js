// --- 1. إعداد تطبيق تليجرام المصغر ---
const tg = window.Telegram.WebApp;
tg.expand(); // تمديد التطبيق ليملأ الشاشة

// استخراج user_id من الرابط (الذي يرسله البوت)
const urlParams = new URLSearchParams(window.location.search);
const userId = urlParams.get('user_id') || "000000"; // ID افتراضي للتجربة

// --- 2. قاموس الترجمة (Translations) ---
const translations = {
    en: {
        online: "Online",
        your_bix: "YOUR BIX",
        earn_more: "Earn more",
        earn: "Earn",
        withdraw: "Withdraw",
        tasks: "Tasks",
        rank: "Rank",
        refs: "Refs",
        avail_tasks: "AVAILABLE TASKS",
        join_ch1: "Join BiX Channel",
        start: "Start",
        watch_join: "WATCH AND JOIN",
        lucky_reward: "Get Lucky Reward",
        try_luck: "Try\nLuck",
        play_earn: "Play & Earn",
        play_sub: "Spin the wheel to earn BiX",
        spin: "Fortune Spin",
        spin_now: "Spin Now",
        referral: "Referral",
        fair_play: "FAIR PLAY ENFORCED — FAKE INVITES PROHIBITED",
        invite_earn: "Invite & Earn 🎁",
        get: "Get",
        per_ref: "per referral",
        claim: "CLAIM",
        your_link: "YOUR REFERRAL LINK",
        copy: "COPY",
        nav_home: "HOME",
        nav_quest: "QUEST",
        nav_arcade: "ARCADE",
        nav_network: "NETWORK",
        nav_account: "ACCOUNT"
    },
    ar: {
        online: "متصل",
        your_bix: "رصيد BiX",
        earn_more: "اربح المزيد",
        earn: "اكسب",
        withdraw: "سحب",
        tasks: "المهام",
        rank: "المركز",
        refs: "الإحالات",
        avail_tasks: "المهام المتاحة",
        join_ch1: "انضم لقناة BiX",
        start: "ابدأ",
        watch_join: "شاهد وانضم",
        lucky_reward: "مكافأة الحظ",
        try_luck: "جرب\nحظك",
        play_earn: "العب واكسب",
        play_sub: "أدر العجلة لتربح BiX",
        spin: "عجلة الحظ",
        spin_now: "أدر الآن",
        referral: "نظام الإحالة",
        fair_play: "لعب نظيف — الدعوات الوهمية محظورة بشدة",
        invite_earn: "ادعُ واربح 🎁",
        get: "احصل على",
        per_ref: "لكل إحالة ناجحة",
        claim: "جمع",
        your_link: "رابط الإحالة الخاص بك",
        copy: "نسخ الرابط",
        nav_home: "الرئيسية",
        nav_quest: "المهام",
        nav_arcade: "الألعاب",
        nav_network: "الشبكة",
        nav_account: "الحساب"
    }
};

// --- 3. منطق تغيير اللغة (Language Switcher) ---
let currentLang = 'en'; 
const langBtn = document.getElementById('lang-btn');
const htmlTag = document.documentElement;

function setLanguage(lang) {
    currentLang = lang;
    htmlTag.setAttribute('dir', lang === 'ar' ? 'rtl' : 'ltr');
    htmlTag.setAttribute('lang', lang);
    if (langBtn) langBtn.textContent = lang === 'en' ? 'عربي' : 'EN';
    
    document.querySelectorAll('[data-i18n]').forEach(element => {
        const key = element.getAttribute('data-i18n');
        if (translations[lang][key]) {
            element.innerText = translations[lang][key];
        }
    });

    if (tg.HapticFeedback) tg.HapticFeedback.selectionChanged();
}

if (langBtn) {
    langBtn.addEventListener('click', () => {
        setLanguage(currentLang === 'en' ? 'ar' : 'en');
    });
}

// --- 4. منطق التنقل بين الأقسام (Navigation) ---
const navItems = document.querySelectorAll('.nav-item');
const tabPanes = document.querySelectorAll('.tab-pane');

navItems.forEach(item => {
    item.addEventListener('click', () => {
        navItems.forEach(nav => nav.classList.remove('active'));
        tabPanes.forEach(tab => tab.classList.remove('active'));

        item.classList.add('active');
        const targetId = item.getAttribute('data-target');
        const targetPane = document.getElementById(targetId);
        if (targetPane) targetPane.classList.add('active');

        if (tg.HapticFeedback) tg.HapticFeedback.impactOccurred('light');
    });
});

// --- 5. جلب البيانات الحقيقية من السيرفر (Server Sync) ---
async function fetchUserData() {
    if (!userId) return;
    
    try {
        // الاتصال بسيرفر البايثون (bot.py)
        const response = await fetch(`http://localhost:5000/api/user/${userId}`);
        const data = await response.json();

        if (data.balance !== undefined) {
            // تحديث رقم الرصيد في الواجهة
            const balanceText = document.getElementById('balance-amount'); 
            if (balanceText) balanceText.innerText = data.balance.toFixed(2);
        }
    } catch (error) {
        console.log("السيرفر غير متصل، تأكد من تشغيل bot.py");
    }
}

// تحديث الرصيد عند الفتح وكل 10 ثوانٍ
fetchUserData();
setInterval(fetchUserData, 10000);

// تحديث رابط الإحالة ليظهر الـ ID الخاص بالمستخدم
const refLinkElement = document.getElementById('ref-link');
if (refLinkElement) {
    refLinkElement.innerText = `https://t.me/BiX_Gold_bot?start=${userId}`;
}

// --- 6. منطق النسخ (Copy Logic) ---
function copyRef() {
    const linkText = document.getElementById('ref-link').innerText;
    navigator.clipboard.writeText(linkText).then(() => {
        const msg = currentLang === 'ar' ? "تم نسخ رابط الدعوة!" : "Invite link copied!";
        if (tg.showAlert) tg.showAlert(msg);
        else alert(msg);
        
        if (tg.HapticFeedback) tg.HapticFeedback.notificationOccurred('success');
    });
}

// اجعل دالة النسخ متاحة عالمياً
window.copyRef = copyRef;