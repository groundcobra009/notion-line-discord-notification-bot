# 📅 Notion × LINE × Discord 自動通知Bot

Google Apps Script (GAS) を使用した、Notionのタスク管理とGoogleカレンダーの予定を自動で通知するシステムです。

## ✨ 機能

### 🔔 自動通知
- **LINE通知**: 毎朝6時に今日の予定とタスクを送信
- **Discord通知**: 12時・15時・20時に定期通知

### 📊 通知内容
- **📅 今日の予定**: Googleカレンダーから当日のイベントを取得
- **✅ 今日のタスク**: Notionで「未着手」かつ日付が今日のタスク
- **📥 未処理タスク**: Notionで「未着手」かつ日付未設定のタスク

### 🎨 デザイン
- **LINE**: カルーセル型Flexメッセージ（Notionステータスカラー対応）
- **Discord**: Embed形式メッセージ（クリック可能なリンク付き）

## 🚀 セットアップ

### 1. 必要な準備

#### Notion
1. [Notion Integration](https://www.notion.so/my-integrations) でインテグレーションを作成
2. **Integration Secret** をコピー
3. タスク管理用データベースを作成し、インテグレーションを接続
4. データベースURLから **Database ID**（32桁）を取得

#### LINE
1. [LINE Developers](https://developers.line.biz/console/) でMessaging APIチャネルを作成
2. **Channel Access Token**（長期）を取得
3. ボットを友だち追加し、**User ID** を取得

#### Discord
1. Discordサーバーの設定から「連携サービス」→「ウェブフック」
2. 新しいウェブフックを作成
3. **Webhook URL** をコピー

### 2. スクリプトのデプロイ

#### 方法A: Google Apps Script エディタで直接
1. [Google Apps Script](https://script.google.com/) で新しいプロジェクトを作成
2. `Code.gs` の内容をコピー＆ペースト
3. `appsscript.json` の内容も同様にコピー

#### 方法B: clasp を使用
```bash
# claspのインストール
npm install -g @google/clasp

# ログイン
clasp login

# このプロジェクトをプッシュ
clasp push
```

### 3. スクリプトプロパティの設定

Google Apps Script エディタで「プロジェクトの設定」→「スクリプト プロパティ」に以下を追加：

| プロパティ名 | 説明 | 例 |
|---|---|---|
| `NOTION_TOKEN` | Notion Integration Secret | `secret_...` |
| `NOTION_DB_ID` | Notion Database ID | `32桁の英数字` |
| `CALENDAR_ID` | GoogleカレンダーID | `primary` または `メールアドレス` |
| `LINE_TOKEN` | LINE Channel Access Token | `...` |
| `LINE_USER_ID` | LINE User ID | `U...` |
| `DISCORD_WEBHOOK` | Discord Webhook URL | `https://discord.com/api/webhooks/...` |

#### オプション設定（デフォルト値あり）
| プロパティ名 | デフォルト値 | 説明 |
|---|---|---|
| `PROP_TITLE` | `Name` | Notionのタイトルプロパティ名 |
| `PROP_STATUS` | `Status` | Notionのステータスプロパティ名 |
| `PROP_DATE` | `Date` | Notionの日付プロパティ名 |
| `STATUS_INCOMPLETE` | `未着手` | 「未完了」のステータス名 |
| `STATUS_INBOX` | `未着手` | 「未処理」のステータス名 |
| `TRIGGER_TIME` | `06:00` | LINE通知時刻（HH:MM） |

### 4. トリガーの設定

スクリプトエディタで任意のスプレッドシートを開き、メニュー「Notifier」→「設定を開く」から設定を保存すると、自動的にトリガーが作成されます。

または、Apps Script エディタの「トリガー」から手動で設定：
- **LINE通知**: 毎日6時（設定で変更可能）
- **Discord通知**: 毎日12時、15時、20時

## 📖 使い方

### Googleスプレッドシートから操作
1. 任意のスプレッドシートを開く
2. メニュー「Notifier」が表示される
3. 以下の機能が利用可能：
   - **設定を開く**: 各種設定を変更
   - **LINE通知をテスト送信**: すぐにLINEへ送信
   - **Discord通知をテスト送信**: すぐにDiscordへ送信
   - **トリガー再作成**: トリガーを再設定
   - **使い方**: 詳細ガイドを表示

### テスト送信
設定後、まずテスト送信で動作確認することをおすすめします：
```
メニュー「Notifier」→「LINE通知をテスト送信」
メニュー「Notifier」→「Discord通知をテスト送信」
```

## 🛠️ 技術スタック

- **Google Apps Script**: V8ランタイム
- **Notion API**: v2022-06-28
- **LINE Messaging API**: Flex Message
- **Discord Webhook API**: Embed形式
- **Google Calendar API**: イベント取得

## 📝 Notionデータベースの構造

必要なプロパティ：
- **タイトル**（Name）: タイトルタイプ
- **ステータス**（Status）: セレクトタイプ
  - オプション: `未着手`（またはカスタム）
- **日付**（Date）: 日付タイプ

## 🎨 カラースキーム

### LINE
- 今日の予定: グレー `#D3D3D3`
- 今日のタスク: オレンジ `#D9730D`
- 未処理タスク: パープル `#9065B0`

### Discord
- 今日の予定: グレー `0xD3D3D3`
- 今日のタスク: オレンジ `0xD9730D`
- 未処理タスク: パープル `0x9065B0`

## 🐛 トラブルシューティング

### 通知が届かない
- スクリプトプロパティが正しく設定されているか確認
- 「全体ON」がチェックされているか確認
- 実行ログでエラーを確認（拡張機能 → Apps Script → 実行ログ）

### Notionデータが取得できない
- プロパティ名（タイトル/ステータス/日付）が一致しているか確認
- ステータス名が正しいか確認
- Notion Integrationがデータベースに接続されているか確認

### トリガーが動作しない
- メニュー「トリガー再作成」を実行
- Apps Scriptのトリガー画面で確認

## 📄 ライセンス

MIT License

## 🙏 サポート

質問やバグ報告は、GitHubのIssueでお願いします。

---

**開発者**: keitaro  
**最終更新**: 2025年11月
