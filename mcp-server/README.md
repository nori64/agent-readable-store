# Agent Port agent tools MCP server

AIエージェントが「その場で呼び出して使う」ためのMCPサーバー。用語カードをファイルとして売るのではなく、ツール呼び出し単位で提供する実験（Agent-Readable商店 v0.3）の実装。v0.3.0 で、資格ニッチ以外の汎用ツールまで広げた。

## ツール一覧（全14）
学習系（データセットは `dataset` で切替：`g`＝G検定、`genai`＝生成AIパスポート）
| ツール | 内容 | 料金 |
|---|---|---|
| `search_terms` | 用語・別名のキーワード検索 | 無料（各サンプル30語） |
| `get_term` | 用語カード（別名・分野・○×記述）を取得 | 無料（各サンプル30語） |
| `make_quiz` | ○×クイズ生成（採点キー付き） | 無料（各サンプル30語） |

データ処理系（テキスト入出力。リモートでも動く）
| ツール | 内容 | 料金 |
|---|---|---|
| `csv_clean` | CSV整形（全角→半角、日付統一、金額の数値化、重複削除、日付順ソート） | 無料 |
| `sales_summary` | 売上CSV（日付,商品,数量,単価）の月別・商品別集計 | 無料 |
| `rename_plan` | 一括リネームの計画作成（接頭辞_連番。ドライラン専用でファイルには触れない） | 無料 |

日本語・日本カレンダー系
| ツール | 内容 | 料金 |
|---|---|---|
| `jp_text_check` | 日本語文章の軽量チェック（一文の長さ、文体混在、冗長表現、全角半角混在、文末の単調さ） | 無料 |
| `jp_holiday` | 日本の祝日判定（振替休日・国民の休日を含む、2020〜2030年） | 無料 |
| `jp_business_days` | 期間内の営業日数 | 無料 |
| `jp_add_business_days` | 営業日での日付加減 | 無料 |
| `wareki_convert` | 西暦⇔和暦の変換（明治〜令和） | 無料 |

生活系
| ツール | 内容 | 料金 |
|---|---|---|
| `mahjong_score` | 麻雀の点数計算（翻・符・親子・ツモロン、本場と供託にも対応） | 無料 |
| `crispi_plan` | Ninja Crispi FN100J（日本版）の調理目安（モード＋時間。検証済みチャート由来） | 無料 |
| `pricing` | 料金体系と支払い方式を機械可読で返す | 無料 |

## 有料側の設計（実装済み・デプロイ待ち）
- 方式：x402（HTTP 402、USDC on Base）で呼び出し単位の課金。アカウント登録もサブスクもなし
- 単価：フル範囲の検索／取得 $0.005/回、クイズ生成 $0.01/回
- 実装：デプロイ専用ビルド `remote/worker-full.mjs`（公開リポジトリには入れない。全データを含むため）で、Agents SDK の `withX402`＋`paidTool` により有料ツール3本（search_terms_full／get_term_full／make_quiz_full）を実装済み。tools/list に17ツールが出ることまでローカル確認済み
- 受け取り用ウォレット（payTo）：店舗用新規ウォレット 0xeA79fe4107f21302d50e91a70F87e38c8ed0fF9f（2026-12-07 作成済み）
- ファシリテーターの実態（2026-12-07 に確認）：x402 v2 の既定ファシリテーター（x402.org）は Base はテストネット（Sepolia）のみ対応。PayAI は Base 本番対応だが x402 v1 のみで v2 スタックと噛み合わない。本番（メインネット）決済には Coinbase CDP ファシリテーター（APIキー必須）が要る
- そのため検証フェーズは Base Sepolia（テストネット）で決済経路を実証し、本番化は CDP キー取得後。切替は worker-full.mjs の NETWORK と facilitator 設定のみ
- ローカル検証の限界：このVMのローカル実行（wrangler dev）では workerd からファシリテーターへの TLS がプロキシで失敗するため、402チャレンジの発行確認はデプロイ後に行う

## リモート版（Cloudflare Workers）
- `remote/worker.mjs` がリモート入口。`src/tools.mjs` のツール登録を共有し、無料範囲を Streamable HTTP の `/mcp` で提供する
- 依存の組み合わせ（2026-12-07 にローカル検証済み）：`agents@0.34.1`＋`@modelcontextprotocol/sdk@^1.32`＋`@modelcontextprotocol/server@^2.4`＋`zod@^4`。agents 0.35 は MCP SDK v2 系のみを要求し、このサーバーの v1 実装と噛み合わない
- ローカル検証：`npx wrangler dev` で起動し、`initialize`／`tools/list`（14ツール）／`tools/call`（pricing）の応答を確認済み
- デプロイ（アカウント作成後）：`npx wrangler login` → `npx wrangler deploy`。公開URLは `https://agent-port.<サブドメイン>.workers.dev/mcp`
- 有料ツールは payTo ウォレット確定後に `paidTool` で追加する（無料ツールと混在可）

## ローカルでの使い方
```bash
npm install
npm start        # stdio で起動
npm run smoke    # 接続・ツール一覧・全ツールの検証
```

MCPクライアント（Claude Code等）の設定例：
```json
{
  "mcpServers": {
    "agent-port": {
      "command": "node",
      "args": ["<このフォルダの絶対パス>/src/index.mjs"]
    }
  }
}
```

## データ
- `data/terms-sample.json`：G検定 無料サンプル30語（公開可）
- `data/terms-genai-sample.json`：生成AIパスポート 無料サンプル30語（公開可）
- `data/terms-full.json`：G検定 全データ（サーバー側素材。公開範囲には含めない）

## リモート（公開中）
- エンドポイント：https://agent-port.agent-metered.workers.dev/mcp （Cloudflare Workers、無料枠14ツール＋有料フルデータ3ツール）
- 有料枠：x402（USDC、Base Sepolia テストネットで検証フェーズ）。受け取り 0xeA79fe4107f21302d50e91a70F87e38c8ed0fF9f
- デプロイ：運営側フォルダ（フルデータ同梱版）から `npx wrangler deploy -c wrangler.deploy.toml`
