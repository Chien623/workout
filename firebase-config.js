// Firebase 網頁設定（公開在網站上是正常的；資料靠 firestore.rules 保護）
window.FIREBASE_CONFIG = {
  apiKey: "AIzaSyAR03OkekEuzSqDnFrp-FB9X43pEJm37wk",
  authDomain: "workout-fecfe.firebaseapp.com",
  projectId: "workout-fecfe",
  storageBucket: "workout-fecfe.firebasestorage.app",
  messagingSenderId: "306637105191",
  appId: "1:306637105191:web:52f76c6f894703cf7b4602"
};

// 拍照辨識 InBody 用（README 第三節）。貼上 reCAPTCHA Enterprise 的 site key。
window.RECAPTCHA_SITE_KEY = '6Lf3-jguAAAAADyr1U8WJq9GWRg1k94-ORxBqRS3';
// AI 模型名稱；Google 停用舊模型時改這裡
window.GEMINI_MODEL = 'gemini-3.8-flash';
