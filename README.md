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
2. Authentication → Sign-in method：啟用 **電子郵件/密碼** 和 **Google**（支援電子郵件選自己的信箱）。
   再到 Authentication → Settings → **Authorized domains**，新增 `你的帳號.github.io`。
3. Firestore Database → 建立資料庫（地區可選 `asia-east1` 台灣），用 production mode。
4. Firestore 的 **Rules** 分頁：貼上 `firestore.rules` 全部內容，按 Publish。
5. 專案設定 → 一般 → 你的應用程式 → 新增 **Web app**，複製 `firebaseConfig`。
6. 在 GitHub 編輯 `firebase-config.js`，把 `null` 換成那個物件，Commit。
7. 打開網站按「登入」，先用一種方式建立帳號（建議 Email →「註冊新帳號」）。
8. 登入狀態下按「帳號」→「連結 Google 帳號」。之後兩種方式都進到同一份紀錄。
   Google 登入請用 Chrome 或 Safari 開啟；LINE 等 App 內建瀏覽器會被擋下。
9. 帳號建立並連結完成後，到 Authentication → Settings → User actions，關閉「Enable create (sign-up)」，避免陌生人註冊。

`firebaseConfig` 放在公開的 repo 是正常用法；保護資料的是第 4 步的 Rules，請務必設定。

### Apple 登入（選用，需付費）

只有加入 **Apple Developer Program**（年費約 US$99）才能設定。

1. Apple Developer 後台建立 App ID（勾 Sign in with Apple），再建立 **Services ID**。
2. 在 Services ID 設定網域 `你的專案ID.firebaseapp.com`，
   Return URL 填 `https://你的專案ID.firebaseapp.com/__/auth/handler`。
3. 建立啟用 Sign in with Apple 的 **Key**，下載私鑰（`.p8`，不要放到 GitHub）。
4. Firebase → Sign-in method → **Apple**：填 Services ID、Team ID、Key ID、私鑰。
5. 在 `firebase-config.js` 加一行 `window.APPLE_SIGNIN = true;`，Apple 按鈕才會出現。
6. 用原本的帳號登入後，按「帳號」→「連結 Apple 帳號」。Apple 的「隱藏電子郵件」若直接登入會變成另一個帳號，所以要用連結的。

## 三、開啟 InBody 拍照辨識

要先完成第二節，而且只能在 GitHub Pages 網址上使用（直接開電腦裡的檔案不行）。

1. Firebase 後台 **AI Services → AI Logic** → Get started，選 **Gemini Developer API**（不要綁付款帳戶，就是免費額度）。
2. 建立 **reCAPTCHA Enterprise** 的 Website 金鑰（Google Cloud 後台的 reCAPTCHA），網域填 `你的帳號.github.io`。每月 10,000 次內免費。
3. Firebase 後台 **Security → App Check → Apps**：選你的 Web app，註冊 reCAPTCHA Enterprise，貼上金鑰。
4. 同一頁的 **APIs** 分頁確認 Firebase AI Logic 是 Enforced。
5. 把同一組金鑰貼到 `firebase-config.js` 的 `window.RECAPTCHA_SITE_KEY`（要加引號）。
6. 打開網站、登入，到 InBody 模式按「掃描報告」。

辨識預設用 `gemini-3.5-flash-lite`，忙線或超過 60 秒會改用 `gemini-3.8-flash`。左右讀反時，用表單裡的「左右對調」按鈕。

**隱私**：免費額度送出的內容，Google 可能用來改進產品，也可能有人工審閱。拍照時請裁掉或遮住姓名、編號等個資。

## 使用提醒

- 卡片上的「編輯」可改最新一筆；舊紀錄從「紀錄與曲線」裡修改。
- 組間休息按時間數字展開滾輪；快捷鍵按「編輯快捷鍵」新增、修改或刪除，會跟著帳號同步。

- 手機瀏覽器可用「加入主畫面」當 App 開啟。
- 休息結束的提示音需要網頁在前景；螢幕鎖定或切到別的 App 時不會響（時間仍會正確計算）。iPhone 不支援網頁震動。
- 沒網路時照常記錄，下次連上線打開網站會補同步（網站本身需要網路才能開啟）。
- 偶爾按「匯出備份」留一份。


## iPhone 時鐘計時器（選用）

網頁不能直接控制 iPhone 的時鐘，改用「捷徑」橋接：

1. 開「捷徑」App → 右上角 + → 名稱改成 **休息計時**（要完全一樣）。
2. 加入動作「從捷徑輸入取得數字」，再加「開始計時器」，時間填上一步的「數字」，單位選「秒」。
3. 訓練時開始休息後，按計時列的「iPhone」，會用剩餘秒數啟動時鐘計時器（第一次會問你是否允許，點允許）。
