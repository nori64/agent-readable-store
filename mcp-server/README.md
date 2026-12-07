# noatmark terms MCP server

AIエージェントが「その場で呼び出して使う」ためのMCPサーバー。用語カードをファイルとして売るのではなく、ツール呼び出し単位で提供する実験（Agent-Readable商店 v0.3）の最小実装。

## ツール
| ツール | 内容 | 料金 |
|---|---|---|
| `search_terms` | 用語・別名のキーワード検索 | 無料（サンプル範囲） |
| `get_term` | 用語カード（別名・分野・○×記述）を取得 | 無料（サンプル範囲） |
| `make_quiz` | ○×クイズを生成（答え合わせ用のキー付き。エージェントが持ち主に出題・採点する想定） | 無料（サンプル範囲） |
| `pricing` | 料金体系と支払い方式を機械可読で返す | 無料 |

無料範囲はサンプル30語（BOOTHの無料サンプルと同じ範囲）。データの実体は G検定用語カード（全1,183語・15,826記述）で、フル範囲はサーバー側だけに置き、クライアントには配らない。

## 有料側の設計（未稼働）
- 方式：x402（HTTP 402、USDC on Base）で呼び出し単位の課金。アカウント登録もサブスクもなし
- 単価案：フル検索／用語取得 $0.005/回、フルクイズ生成 $0.01/回
- 実装経路：Cloudflare Workers にリモート版（Streamable HTTP）を置き、Agents SDK の `paidTool` で有料ツールを実装する。発見（initialize／tools/list）とサンプル範囲は無料のままにする
- 稼働に必要なもの：受け取り用ウォレットアドレス（payTo）と Cloudflare アカウント。この2つが揃うまで有料ツールは有効化しない

## ローカルでの使い方
```bash
npm install
npm start        # stdio で起動
npm run smoke    # 接続・ツール一覧・全ツール呼び出しの検証
```

MCPクライアント（Claude Code等）の設定例：
```json
{
  "mcpServers": {
    "noatmark-terms": {
      "command": "node",
      "args": ["<このフォルダの絶対パス>/src/index.mjs"]
    }
  }
}
```

## データ
- `data/terms-sample.json`：無料サンプル30語（公開可）
- `data/terms-full.json`：全データ（サーバー側素材。リポジトリの公開範囲には含めない）
