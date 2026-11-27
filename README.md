# 健身紀錄

單一網頁的健身紀錄：場館、器材編號、重量、次數、組數，含首頁人體圖、InBody 紀錄、逐組打勾、休息計時、進步曲線。

檔案：`index.html`（網站）、`body3d.js` 和 `body-model.js`（3D 人體）、`firebase-config.js`（設定）、`firestore.rules`（資料權限）。

> Firebase 和 GitHub 後台的按鈕名稱可能改版，以畫面實際顯示為準。

## 一、放上 GitHub Pages

1. 註冊或登入 GitHub，建立一個 **Public** repository，名稱例如 `workout`。
2. 用「Add file → Upload files」上傳這六個檔案，按 Commit。
3. 到 Settings → Pages，Source 選「Deploy from a branch」，Branch 選 `main`、資料夾 `/ (root)`，按 Save。
4. 幾分鐘後網址是 `https://你的帳號.github.io/workout/`。

## 二、開啟手機和電腦同步（Firebase 免費的 Spark 方案）

1. 到 https://console.firebase.google.com 建立專案（Google Analytics 可以不開）。
2. Authentication → Sign-in method：啟用 **Email/Password**。
3. Firestore Database → 建立資料庫（地區可選 `asia-east1` 台灣），用 production mode。
4. Firestore 的 **Rules** 分頁：貼上 `firestore.rules` 全部內容，按 Publish。
5. 專案設定 → 一般 → 你的應用程式 → 新增 **Web app**，複製 `firebaseConfig`。
6. 在 GitHub 編輯 `firebase-config.js`，把 `null` 換成那個物件，Commit。
7. 打開網站按「登入」→「第一次使用：註冊」，手機和電腦用同一組帳密登入。
8. 註冊完成後，建議到 Authentication → Settings → User actions，關閉「Enable create (sign-up)」，避免陌生人註冊。

`firebaseConfig` 放在公開的 repo 是正常用法；保護資料的是第 4 步的 Rules，請務必設定。

## 三、開啟 InBody 拍照辨識

要先完成第二節，而且只能在 GitHub Pages 網址上使用（直接開電腦裡的檔案不行）。

1. Firebase 後台 **AI Services → AI Logic** → Get started，選 **Gemini Developer API**（不要綁付款帳戶，就是免費額度）。
2. 建立 **reCAPTCHA Enterprise** 的 Website 金鑰（Google Cloud 後台的 reCAPTCHA），網域填 `你的帳號.github.io`。每月 10,000 次內免費。
3. Firebase 後台 **Security → App Check → Apps**：選你的 Web app，註冊 reCAPTCHA Enterprise，貼上金鑰。
4. 同一頁的 **APIs** 分頁確認 Firebase AI Logic 是 Enforced。
5. 把同一組金鑰貼到 `firebase-config.js` 的 `window.RECAPTCHA_SITE_KEY`（要加引號）。
6. 打開網站、登入，到 InBody 模式按「掃描報告」。

**隱私**：免費額度送出的內容，Google 可能用來改進產品，也可能有人工審閱。拍照時請裁掉或遮住姓名、編號等個資。

## 使用提醒

- 手機瀏覽器可用「加入主畫面」當 App 開啟。
- 休息結束的提示音需要網頁在前景；螢幕鎖定或切到別的 App 時不會響（時間仍會正確計算）。iPhone 不支援網頁震動。
- 沒網路時照常記錄，下次連上線打開網站會補同步（網站本身需要網路才能開啟）。
- 偶爾按「匯出備份」留一份。
