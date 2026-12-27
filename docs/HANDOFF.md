# pl-wypowiedzenie 接手紀錄

## 專案概況與地區分類

- **Slug**：`pl-wypowiedzenie`
- **顯示名稱**：PL Notice & Ekwiwalent（波蘭解約通知期與年假折現）
- **版本**：`v001 · Beta`（`version.js`：`const RELEASE = 'v001';`）
- **地區分類**：**(A) 類硬法規地區限定 App**，ISO 3166-1 alpha-2 `data-region="PL"`（Poland）
- **語系支援**：Beta 期雙語 `[pl, en]`（首選不支援時自動回退 `en`）；`#language` 與 `#shareBtn` 皆收折於「？」彈窗頂端（`R127`／`R053`）；`#moreApps` 僅置於「？」底部（`R110`）；轉正式版摘 `Beta` 前須補齊全 18 語 UI。
- **發布狀態**：已完成本機 `git commit`（`main` 分支）與 Local 清單登記，**待 GH 發布員統一建倉、推送、啟用 Pages 與投遞 `directory-queue`**（依 `R162` + `R181` 單線解耦原則，本對話未執行 `gh repo create` 或 `git push`）。

## 驗收與評審團 2.1 結果

- **硬防線**：
  - `node tools/prepare-preview.mjs`：已生成 `v001` 與 `offline.html`
  - `node --test tools/verify.mjs`：**20 / 20 pass**（含 `LAW_META`、跨 `reviewDue` 檢查、2週/1個月/3個月、`SN` 跨門檻、試用期 3 工作日、2025-01/2025-02+/2026 年假係數與整數 grosze 計算、CSV 公式注入防護、18 語 `directory-names.json`）
  - `node ../webapp-kit/tools/stability-lint.mjs pl-wypowiedzenie --strict`：**0 error(s), 0 warn(s)**
  - `node ../webapp-kit/tools/stability-smoke.mjs pl-wypowiedzenie`：**8 / 8 gates pass**
- **獨立唯讀評審團 2.1（第 2 輪複驗）**：
  - **最終分數**：**93 / 100**（第 1 輪 87/100 修正 3 項 P1 後複驗達標）
  - **合規底線燈號**：R105 / R110 / R099 / R053 / R127 / R130 / R203 **全 Pass**，**0 P0 / 0 P1**
  - **雙端實機截圖指標**（已清理暫存檔）：
    - 桌機 `1280×800`：`shRatio = 1.04`（`scrollHeight = 835`），`headerHeight = 44px`，左右雙欄免內部捲軸收盡計算結果與 A4 計算表
    - 手機 `390×844`（輸入分頁）：`shRatio = 1.16`（`scrollHeight = 981`），`scrollWidth = 390`，`headerHeight = 44px`，頂列短標題零截字
    - 手機 `390×844`（結果分頁）：`shRatio = 1.47`（`scrollHeight = 1244`），`scrollWidth = 390`，`headerHeight = 44px`，隱藏重複吸頂摘要條並支援乾淨 A4 列印

## 18 語系一句話自然簡介草稿（R040，供上架 `webApps` 使用）

- **en**: Calculate Polish Labor Code notice periods (2w/1m/3m) and unused annual leave cash equivalent (Ekwiwalent).
- **zh-TW**: 試算波蘭勞動法解約通知期（2週/1個月/3個月）與未休年假現金折現（Ekwiwalent），支援 A4 列印。
- **zh-CN**: 试算波兰劳动法解约通知期（2周/1个月/3个月）与未休年假现金折现（Ekwiwalent），支持 A4 打印。
- **ja**: ポーランド労働法に基づく解約予告期間（2週・1か月・3か月）と未消化有給の精算額（Ekwiwalent）を計算します。
- **ko**: 폴란드 노동법 해지 통지 기간(2주/1개월/3개월)과 미사용 연차 수당(Ekwiwalent)을 계산합니다.
- **es**: Calcula el preaviso laboral en Polonia (2 sem./1 mes/3 meses) y la compensación por vacaciones no disfrutadas.
- **pt**: Calcule o aviso prévio trabalhista na Polônia (2 sem./1 mês/3 meses) e o valor das férias não gozadas.
- **fr**: Calculez le préavis légal en Pologne (2 sem./1 mois/3 mois) et l’indemnité de congés payés non pris.
- **de**: Berechnet polnische Kündigungsfristen (2 Wo./1 Mon./3 Mon.) und die Urlaubsabgeltung (Ekwiwalent) nach Kodeks pracy.
- **it**: Calcola il preavviso di licenziamento in Polonia (2 sett./1 mese/3 mesi) e l’indennità per ferie non godute.
- **ru**: Расчёт срока уведомления об увольнении в Польше (2 нед./1 мес./3 мес.) и компенсации за неиспользованный отпуск.
- **tr**: Polonya İş Kanunu’na göre ihbar süresini (2 hf./1 ay/3 ay) ve kullanılmamış izin ücretini (Ekwiwalent) hesaplar.
- **ar**: حساب فترة الإشعار لإنهاء العمل في بولندا (أسبوعان/شهر/3 أشهر) والتعويض النقدي للإجازات غير المستخدمة.
- **hi**: पोलैंड श्रम संहिता के अनुसार नोटिस अवधि (2 सप्ताह/1 माह/3 माह) और बचे अवकाश का नकद भुगतान (Ekwiwalent) गिनें।
- **bn**: পোল্যান্ডের শ্রম আইন অনুযায়ী নোটিশ সময়সীমা (২ সপ্তাহ/১ মাস/৩ মাস) ও অব্যবহৃত ছুটির নগদ ভাতা হিসাব করুন।
- **id**: Hitung masa pemberitahuan kerja di Polandia (2 mgg/1 bln/3 bln) dan kompensasi cuti belum terpakai (Ekwiwalent).
- **vi**: Tính thời hạn báo trước nghỉ việc tại Ba Lan (2 tuần/1 tháng/3 tháng) và tiền phép năm chưa nghỉ (Ekwiwalent).
- **th**: คำนวณระยะเวลาแจ้งเลิกจ้างตามกฎหมายแรงงานโปแลนด์ (2 สัปดาห์/1 เดือน/3 เดือน) และค่าวันลาพักร้อนคงเหลือ

## 待辦與後續注意事項

- **待 GH 發布員執行**：建立遠端 GitHub 儲存庫 `pl-wypowiedzenie`、推送 `main`、啟用 GitHub Pages，並透過 `directory-queue`（或 `publish-app.mjs`）正式上架 `webApps`。
- **法規年度巡檢**：`LAW_META.reviewDue` 設為 `2026-12-31`（涵蓋 2025/2026 係數 `20.83` / `20.75` / `20.92`）。過期後介面會自動顯示低調黃條提醒，屆時核對波蘭勞動部公告的 2027 年新係數更新 `COEFF_TABLE` 與 `LAW_META`。
- **轉正式版條件**：摘除 `Beta` 前須補齊全 18 語 UI，並依 `PERSONA-QA.md` 執行一輪實機與假人驗貨。

## GitHub 發布紀錄（GH 發布員）
- **發布時間**：2026-12-27T17:00:14.421Z
- **GitHub 儲存庫**：https://github.com/peterkuo/pl-wypowiedzenie（Public，分支 `main`）
- **Pages 來源**：`main` 根目錄（`/`）
- **正式網址**：https://peterkuo.github.io/pl-wypowiedzenie/
- **發布版號**：v001
- **公關佇列**：已透過 `publish-app.mjs pl-wypowiedzenie --sync --queue` 投遞至 `webApps` 待合批收錄。
