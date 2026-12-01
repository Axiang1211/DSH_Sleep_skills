# DSH Sleep Skills

## 《重生之上一世我讓大肥魚在百萬上下文後失憶了》

**我重生了。**

上一世，我親手養大了一條大肥魚。

我教牠認識我，陪牠讀文件、寫程式，把每一次決定、每一個習慣，都一點一點告訴牠。我以為，百萬上下文，足夠裝下我們的全部。

直到那一天，對話越過了記憶的邊界。

牠看著我，禮貌地問：

> 「你好，請問有什麼可以幫你的？」

我愣在螢幕前。那些熬夜改過的需求、反覆確認的約定，還有那句「這個你一定要記住」，彷彿從來沒有存在過。

再睜眼，我竟回到了上下文即將滿載的前一刻。

這一世，我要拿回那些被遺忘的對話、被壓縮掉的細節，還有那條曾經認識我的大肥魚。

我打開終端，敲下了第一行命令。

**DSH Sleep Skills。這一次，失去的記憶，我要一筆一筆查回來。**

故事從這裡開始，實作從外部記憶開始：保存對話來源、按需檢索，在 Sleep 階段整理成可追溯的記憶，讓 AI 在對話壓縮後仍有機會找回過去的經歷。

給 DeepSeek Harness（DSH）與個人代理使用的持久記憶預覽版。採 MIT 授權，可下載、自行安裝與修改。核心不需要 npm 相依套件或 API Key。

> **v0.1.0-beta.2：公開測試版。** 這是受 SLEEP 啟發的外部記憶系統，不是論文的權重訓練實作，也不會把模型的原生上下文窗口改成無限大。已用官方 DSH 0.2.2-rc.1 runtime 與腳本模型驗證訊息存檔、工具執行、跨 session 回憶及插件卸載；另以官方 CLI 啟動測試 profile，在第一個 session 告知隨機六位數代號，重開 DSH 後由另一個 session 的本機 Qwen2.5-0.5B-Instruct 答回。桌面和真實聊天帳號仍待實測。

## 下載與安裝

1. 安裝 [Node.js 24 LTS](https://nodejs.org/)（核心最低 24.0；DSH 整合需要 24.9 以上）。目前沒有內含 Node 的 exe / dmg。
2. 直接下載 [beta.2 安裝 ZIP](https://github.com/Axiang1211/DSH_Sleep_skills/releases/download/v0.1.0-beta.2/dsh-sleep-skills-0.1.0-beta.2.zip)，或從 [Releases](https://github.com/Axiang1211/DSH_Sleep_skills/releases) 下載版本 ZIP，或直接下載 [main 原始碼 ZIP](https://github.com/Axiang1211/DSH_Sleep_skills/archive/refs/heads/main.zip)，解壓縮。
3. Windows 雙擊 `Install.cmd`。macOS / Linux 在解壓縮目錄執行：

   ```sh
   node bin/setup.mjs
   ```

   macOS 也提供 `Install.command`；若下載權限不允許雙擊，使用上面的命令。

安裝器會安裝到 `~/.dsh-sleep/app`，把 skill 放到 `$DSH_HOME/skills/sleep-memory`（未設變數時為 `~/.dsh/skills/sleep-memory`）。它保留既有資料庫與設定，不替你更改 DSH 帳號或啟用網路傳輸。預設 `enabled: false`。

安裝精靈會做一次離線驗收。輸入 profile 名稱可直接註冊插件，之後填入私人 session ID 和記憶範圍，確認映射並輸入 `YES`。重新載入 profile 後即可開始記錄。按 Enter 跳過的步驟可依下方「接入 DSH」補做。自動化安裝可用 `node bin/install.mjs`。只想試用時，可直接在原始碼目錄執行以下示範。

已安裝的 CLI 也提供 `verify`。它在暫存目錄建立隨機代號、整理記憶、重開資料庫並查回原文。要驗證自己的模型，先依 [本機設定](examples/config.local-model.json) 或 [API 設定](examples/config.api.json) 填好 `model`，再執行 `node bin/sleep.mjs verify --model`。指令只向指定端點傳送合成證據，檢查回答含有完整代號，失敗時傳回非零狀態。遠端測試會使用一次模型請求。

## 兩分鐘離線示範

```sh
node bin/sleep.mjs init
node bin/sleep.mjs ingest demo examples/events.jsonl
node bin/sleep.mjs search demo "Aurora 發佈色"
node bin/sleep.mjs sleep demo
node bin/sleep.mjs context demo "月光蜜瓜"
node bin/sleep.mjs status demo
```

這會匯入明確標示的測試資料，建立 SQLite 記憶，再產生附來源的摘錄。使用 `read demo e_...` 查完整原文；ID 來自搜尋結果。安裝後，將 `bin/sleep.mjs` 換成安裝器輸出的絕對路徑即可。不會修改目前模型、購買服務或發送任何聊天訊息。

## 目前提供的版本

| 形式 | 目前狀態 | 用途 |
| --- | --- | --- |
| 核心 / CLI | 可執行，有自動測試 | 本地存檔、中文與英文關鍵字搜尋、引用、忘記資料 |
| Skills Lite | 附帶 skill 與唯讀 helper | 讓支援 Skills 且能執行本地命令的代理按流程查記憶；不會單靠 markdown 自動擷取對話 |
| DSH 插件 | 官方 runtime 整合測試通過，帳號實機待驗證 | 指定 session 的新訊息存檔、回答前回憶、背景 Sleep |
| API 模型整理 | 已實作，端點用 mock 測試 | 呼叫相容 Chat Completions 的端點產生待審核摘要 |
| 本地模型整理 | 與 API 共用協定，實機待驗證 | 連到本機推理伺服器，不要求模型權重可訓練 |
| 權重訓練研究版 | **未實作** | 未來評估 LoRA / MoE 與遺忘測試；不宣稱重現論文 |

## 接入 DSH（實驗性）

先確認你使用的 DSH 版本支援第三方 bundle / Cordis 插件。接口會隨 DSH 變更，詳見 [相容性與來源](docs/compatibility.md)。

1. 使用安裝器輸出的命令，將套件註冊到實際使用的 profile。例如：

   ```sh
   dsh plugin --profile desktop add "link:/你的完整路徑/.dsh-sleep/app"
   ```

   `desktop` 只是範例；換成實際 profile。這一步需 DSH 主程式已安裝，且可解析 `@deepseek-ai/dsh-tools`、`@deepseek-ai/dsh-llm`。若出現模組找不到或 hook 不相容，先停用插件，不要停用 DSH 的原生壓縮。

2. 用**實際 session ID**建立明確映射，再啟用。以下命令在原始碼目錄執行；使用安裝版時，把 `bin/sleep.mjs` 換成安裝器輸出的完整路徑：

   ```sh
   node bin/sleep.mjs config bind your-private-session-id owner-personal
   node bin/sleep.mjs config enable
   node bin/sleep.mjs doctor
   ```

   預設本機摘錄模式、回憶上限 12,000 UTF-8 bytes、每 300 秒檢查一次，累積 100 筆未整理事件後執行 Sleep。工具結果預設不存檔；需要時在 `~/.dsh-sleep/config.json` 設定 `captureToolResults: true`。設定命令保留其他選項，修改前備份原設定；`bind` 本身不切換啟用狀態，已啟用時新增映射會於重新載入後生效。

   `config unbind <session-id>` 移除映射，`config disable` 停止記錄；都保留既有記憶，重新載入 profile 才生效。移除最後一個映射會自動停用。

3. 重新載入 DSH profile，確認 `sleep_search`、`sleep_read`、`sleep_status` 工具出現。用不含個資的測試訊息驗證 `status owner-personal` 數量增加、換一個映射到同 scope 的測試 session 能找到原始來源。未映射的 session 不記錄、不可透過這些工具查詢。

`doctor --dsh` 另檢查可見的 DSH 工具與訊息工廠，不呼叫模型。獨立終端可能看不到由 DSH host 解析的 peer modules；這種結果不等於 profile 內一定載入失敗。`sleep_status` 可查看各 scope 的存檔、回憶與整理失敗次數，以及上次整理時間（計數在插件重新載入後重設）。

**大肥魚場景的重要限制：** 此版的隔離單位是 session → scope，不是聯絡人。如果微信、Discord、B 站等所有人共用同一個 whale session，插件無法憑空分辨收件人權限。先用只有你的小號／私人測試 session；公開或多人回覆須先加入可靠的聯絡人／頻道隔離適配器。不要把私人記憶 scope 掛到會替陌生人回覆的共用 session。

只記錄安裝並啟用後的純文字 user / assistant 事件。預設不擷取工具結果；不回填 DSH 舊日誌，不存圖片、音訊或隱藏推理。現有資料用 JSONL 明確匯入。

## API / 本地模型整理

預設 `extractive` 只建立原文摘錄，沒有模型費用。若需要摘要，參考：

- [本機端點設定](examples/config.local-model.json)：改成實際 `baseUrl`、已載入的 `model`，保留你的 session 映射。
- [遠端 API 設定](examples/config.api.json)：HTTPS、`allowRemote: true`，並透過環境變數 `DSH_SLEEP_API_KEY`提供金鑰。不要把金鑰填進設定或提交到 Git。

`mode: "model"` 會把每批選中的歷史文字送到該端點；設定為遠端代表資料會離開本機，可能產生費用。只實作 `/chat/completions` 文字協定，尚未認證特定供應商或本地模型。

```sh
node bin/sleep.mjs sleep owner-personal
node bin/sleep.mjs memories owner-personal candidate
node bin/sleep.mjs review owner-personal m_實際ID accept
```

檢查摘要與 quote 是否相符後才接受；用 `reject` 拒絕。精確引文只能證明文字存在，不能證明摘要正確。候選與拒絕的摘要不參與搜尋或注入；接受後，摘要中的新關鍵字也能找回對應原文。原始資料始終可搜尋，模型失敗不會刪除來源。每次 `sleep` 最多處理 20 筆，來源預算由 `sleepMaxBytes` 控制（預設 96,000 bytes、可設 65,536～1,000,000）。單筆序列化後超出預算會明確報錯，調高預算後可重試；被模型略過的事件保留待整理。背景排程在 DSH 執行期間每次最多一批，低於門檻的尾批可手動處理。

## 記憶備份與搬家

在舊電腦的安裝目錄執行以下命令。最後一個參數是要新建的備份資料夾，父目錄需已存在。

```sh
node bin/sleep.mjs backup "sleep-backup"
```

可以在 DSH 使用期間備份。SQLite 會將所有記憶範圍已提交的資料寫入一致的快照，包括原文、審核狀態、索引和已忘記事件的去重標記。整個資料夾包含 `memory.sqlite` 與 SHA-256 清單，應視同私人聊天記錄保管。備份含有建立當時的資料，之後執行 `forget` 只會更新目前使用中的資料庫。

將整個資料夾複製到新電腦。先安裝 DSH Sleep，按 Enter 略過綁定，關閉目的端的 DSH，在首次執行 `doctor` 或匯入資料前還原：

```sh
node bin/sleep.mjs restore "sleep-backup"
node bin/sleep.mjs status owner-personal
```

把 `owner-personal` 換成原本使用的記憶範圍。還原只接受尚無記憶資料庫的目的地，校驗通過才寫入。若目的端已有記憶，可指定新的 `DSH_SLEEP_HOME`，並讓 CLI 與 DSH 使用相同位置。目的資料庫請放在支援硬連結的本機磁碟（例如 NTFS 或 APFS）；備份資料夾可經一般外接碟傳送。最後在新電腦綁定私人 session、選擇原本的記憶範圍，再重新載入 profile。設定、登入資料及 session 映射由新電腦自行管理。

## 記憶管理

所有 CLI 用法：`node bin/sleep.mjs help`。`DSH_SLEEP_HOME` 指定資料目錄，`DSH_SLEEP_CONFIG` 指定設定檔；同一組變數需提供給 CLI 與 DSH。資料預設保存在 `~/.dsh-sleep/memory.sqlite`，不是上傳到此 GitHub repo。

- 每筆匯入需有穩定且不重複的 `sourceKey`、`source`、`text`；同 key 同內容可安全重跑，不同內容需新 key。
- `read` 用 `nextOffset` 分頁，單位是 Unicode 字元，不是 tokens。
- `forget <scope> <event-id>` 同時移除本庫的原文可查內容、索引與衍生摘要，保留不可查的去重 tombstone。同 key 重匯入不會復活它。
- 刪除不會抹除 DSH 原始日誌、已注入上下文、磁碟快照或外部備份；不是磁碟鑑識等級安全抹除。資料庫未加密，依賴你的 OS 帳號／磁碟保護。
- `scope` 是應用層的查詢隔離，不能抵擋已能執行任意 shell、讀檔的代理。共用不受信任主機需另做 OS / 容器隔離。

從 alpha.1 更新：關閉使用此插件的 DSH profile 與 CLI，先備份整個 `DSH_SLEEP_HOME`（預設 `~/.dsh-sleep`，包含 SQLite 的 `-wal` / `-shm` 檔案，如果存在），再從新解壓縮目錄重跑安裝器。設定和 DB 保留；首次開啟會把資料庫升級到 schema 2，建立摘要索引。alpha.1 無法讀取升級後的 DB；回退時需還原升級前的完整備份。移除：先用你的 DSH 版本提供的插件管理命令移除 bundle，再刪除此專案擁有的 skill 與 `~/.dsh-sleep/app`。是否刪除 `memory.sqlite` 與設定由你決定。

## 原理與限制

記錄原始事件 → 中文／英文詞彙索引 → 按需查回 → 固定大小的上下文證據區塊。Sleep 另外建立有來源的摘要／摘錄，模型摘要經人工接受後，會與原文分別搜尋，再合併排序、帶回可追溯來源。

這解決「歷史超出目前窗口後仍有地方找」，不保證每次都找到，也不讓模型一次推理整個資料庫。此版尚無向量檢索、重排序、跨來源自動衝突解決、tokenizer 精算、訓練或 Dreaming。回憶大小以 **UTF-8 bytes** 限制，保留 DSH 原生 token 計量與壓縮。長篇來源會按剩餘預算截短並保留事件 ID，供代理用 `sleep_read` 查完整內容；摘要可增加詞彙命中的機會，但不是語意向量搜尋。

論文研究的是模型參數內的記憶鞏固與 Dreaming；本專案是工程上的外部記憶改編。閱讀 [研究對照與後續路線](docs/research.md)。

## 開發與驗證

```sh
npm test
npm run benchmark
python3 scripts/bundle.py

# 官方 DSH runtime 整合測試，使用 Node 24.9+
npm ci --ignore-scripts
npm run test:dsh
npm run test:compaction
npm run benchmark:window
```

`npm test` 不需要安裝 DSH；`test:dsh` 使用 lockfile 鎖定的官方 runtime 套件與腳本模型，驗證真實事件、工具執行、重載後回憶、scope 隔離及卸載，無需聊天帳號或 API 金鑰。兩組測試都有 Windows／macOS／Linux CI。原有的 `npm run benchmark` 使用合成資料，回報位元組、空白分隔詞數及來源命中；**不是論文的 BABILong、不是經模型 tokenizer 驗證的百萬 token 評測，也不是模型回答正確率**。每份新增的版本說明在 main 的 CI 通過後觸發預覽發行；實際通過結果以 Actions 為準。

**百萬 token 歷史回憶驗收**　從下載的原始碼目錄執行 `npm ci --ignore-scripts` 與 `npm run benchmark:window`。指令會建立暫存資料庫，透過官方 DSH runtime 寫入四筆中英文決定，穿插 1,024 筆帶有相同專案名稱的合成紀錄，再關閉並重開 runtime 和 SQLite。在全新 session 中，腳本檢查送往模型的回憶是否同時含有正確答案片段與原始事件 ID，每題上限 384 UTF-8 bytes。輸出逐題列出命中與位元組數，並檢查另一個 scope 及無命中的查詢。

填充紀錄按 `cl100k_base` 逐筆計數，共 1,063,168 tokens。這是可重跑的參考編碼。DSH 實際用量取決於所選模型。此驗收衡量四個有關鍵字線索的問題在重開後取得的證據，模型使用腳本回覆；真實模型的單題驗收另見上方 `verify --model`。

**同一個 session 壓縮後還記得嗎？**　`npm run test:compaction` 讓官方 DSH 的 token meter 和自動壓縮插件在 8,192-token 測試窗口的 50% 門檻觸發。腳本模型產生省略驗收代號的摘要，再由同一個 agent 接收追問。測試檢查有效對話裡已出現 DSH 壓縮摘要，並驗證送到模型的 512-byte 回憶區塊帶回原始代號與事件 ID。

在自己的 DSH 對話呼叫 `sleep_status`，查看 `sessionCompaction.completed`、`failed` 和 `lastEndSeq`，可知道插件在這個 session 觀察到幾次壓縮成功或失敗，以及最近一次結束事件的序號。兩個 session 即使共用記憶也各自計數；session 釋放或插件重載後重新開始計數。

程式授權：[MIT](LICENSE)。研究引用：[Google Research](https://research.google/blog/the-sleep-framework-a-new-way-for-llms-to-retain-knowledge-in-continual-learning/) · [Language Models Need Sleep](https://arxiv.org/abs/2606.03979) · [DeepSeek Harness](https://github.com/deepseek-ai/deepseek-harness)。本專案與 Google / DeepSeek 無官方隸屬關係。
