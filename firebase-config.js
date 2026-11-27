// 尚未設定雲端同步時保持 null。
// 設定方式見 README：把 Firebase 給你的 firebaseConfig 物件貼在等號後面。
window.FIREBASE_CONFIG = null;

/* 範例（請換成你自己的值）：
window.FIREBASE_CONFIG = {
  apiKey: "...",
  authDomain: "你的專案.firebaseapp.com",
  projectId: "你的專案",
  appId: "..."
};
*/

// 拍照辨識 InBody 用（README 第三節）。貼上 reCAPTCHA Enterprise 的 site key。
window.RECAPTCHA_SITE_KEY = null;
// AI 模型名稱；Google 停用舊模型時改這裡
window.GEMINI_MODEL = 'gemini-3.8-flash';
