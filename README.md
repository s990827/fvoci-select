# Hailey Select 海莉代購

海莉代購（蝦皮帳號 fvoci）的繁體中文／英文商品介紹網站。與其他同名賣場無關。

## 本機建立

需要 Node.js 20 或以上，沒有前端套件安裝需求。

```sh
npm run assets
npm run build
npm test
npm run preview
```

商品來源：使用者指定的 https://shopee.tw/fvoci ，原48項加上熱銷榜缺少的9項，共57項，並非全賣場完整匯出。商品圖片採用該賣場主圖。各商品提供中英文列點特色、用途、規格與參考售價，補充資料逐項附品牌或商品來源。價格與庫存未即時同步，最終價格於蝦皮結帳確認。

2026/12/28透過使用者已登入的蝦皮公開賣場，核對 `sortBy=sales` 第一頁前20名，已全部收錄。排序保留蝦皮觀察順序，不把月銷量與累計已售混用。`data/shopee-metrics.json` 保存來源、日期、前20名清單及可核實數字。未取得欄位直接省略，不填零、不顯示空白提示。標成「賣場評價」的分數不可當成商品評分；沒有評價則數不輸出 aggregateRating 結構資料。

商品介紹圖由原商品主圖與已取得的賣場資訊整理，標示為海莉代購重點整理，並非品牌原廠詳情長圖。完整蝦皮詳情頁需要登入，目前尚未取得全部介紹長圖。

## Cloudflare Pages

- Build command: `npm run build`
- Output directory: `dist`
- Node version: 22
- 環境變數 `SITE_URL`：正式網址，例如 `https://fvoci-select.pages.dev`。換網域後必須更新並重新部署，讓canonical、hreflang、sitemap一致。
- CLI：`npx wrangler pages deploy dist --project-name fvoci-select`

若由Dashboard連結GitHub部署，選這個獨立倉庫，勿選含工作或投資檔案的其他資料夾。GitHub本身保留原始碼，網站由Cloudflare提供服務。

## 維護

1. 商品原始資料在 `data/products-source.json`，公開中英文短名與分類規則在 `scripts/build.mjs`。
2. 更新商品或刪除下架商品時，同步調整中英文名稱陣列與 `data/product-notes.json`，執行build及test。新增商品必須同步建立中英文說明。
   補收的9項在 `data/additional-products.json`；原48項的研究補充在 `data/product-research.json`，內含逐項參考來源。不要將其他容量、配方代際或其他賣場的評分套用到本賣場商品。
3. 有新商品圖片時先執行assets。圖片以本地檔案提供，不依賴訪客能否讀取蝦皮圖片站。
4. 每個商品、分類與選購筆記都有可直接讀取的HTML，無須JavaScript才出現內容。搜尋與篩選是漸進增強功能。
5. 上線後以Google Search Console驗證網站並提交 `/sitemap.xml`。技術可收錄不代表保證收錄、排名或成交。
6. 本站只導流蝦皮，不收款、不蒐集訂單，也不承諾國際配送。未啟用追蹤器或廣告Cookie。字型使用系統字型，無外部字型請求。
7. 背景介面驗證：預覽啟動後執行 `node scripts/visual-check.mjs`，需能存取既有工作區的 Playwright。檢查三種寬度、搜尋、篩選、排序、圖片及卡片重疊，截圖保存在不入庫的 `work-preview/`。
8. `node scripts/check-commerce.mjs` 檢查熱銷前20名完整與順序、40個中英文商品頁、缺漏指標隱藏、輪播箭頭／圓點／鍵盤／自動播放／暫停及減少動態效果。
9. 首頁輪播每6秒切換，可手動切換或暫停。游標停留、鍵盤焦點進入、頁面隱藏時暫停，尊重系統減少動態效果設定。

## 2026-12-31 搜尋優化

- 去除重複商品後實際95項，分類、產品卡與Sitemap以相同清單產生。
- `data/seo-guides.json`維護洗髮、沐浴、洗衣三篇中英文比較指南；`scripts/search-enhancements.mjs`提供指南入口、分類文字與結構資料。
- `scripts/optimize-images.py`需要Pillow，建置會產生WebP與320px小圖；原JPG保留作大圖。圖片圖解也使用壓縮後素材。
- 正式網址為`https://hailey-select.pages.dev`，部署到`hailey-select`專案；不是同資料夾舊名的`fvoci-select`專案。
- Sitemap index指向`sitemap-products.xml`與`sitemap-pages.xml`，所有網址均去重，並保留中英對應及商品圖片。
- 本次內容修改日固定為2026-12-31；日後只有實際更新內容才修改日期。
- `deployment/legacy-domain`僅供舊`fvoci-select`專案使用，將舊站網址301導向新站對應路徑。正式商品站仍部署`dist`到`hailey-select`。
