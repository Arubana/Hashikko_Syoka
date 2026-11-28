脚本アーカイブ（元デザイン維持・Supabase接続版）

■ 含まれるもの
- index.html：一般公開ページ。Supabaseから脚本一覧を読み込みます。
- admin.html：管理者ログイン後に作品・バージョンを追加／編集／削除できます。
- PDFアップロード：管理画面からPDFをscript-pdfsバケットへアップロードします。
- supabase-config.js：Supabase接続情報（Project URLとPublishable key）。

■ 重要：公開する前の確認
1. SupabaseのAuthentication > Usersで作成した管理者ユーザーを使います。
2. script_archiveテーブルのid=1行にscripts JSONBを保存します。初回保存時に行がなければ作成します。
3. script_archiveテーブルのSELECTはanon/authenticatedに許可し、INSERT/UPDATE/DELETEは管理者UIDだけに許可してください。
4. Storageのscript-pdfsバケットはPublicにし、SELECTはanon/authenticated、INSERT/UPDATE/DELETEは管理者UIDのみ許可してください。
5. このZIPのsupabase-config.jsにはブラウザ用Publishable keyのみを入れています。Secret key / service_role keyは絶対にブラウザへ置かないでください。

■ データ構造
public.script_archive：id integer primary key、scripts jsonb not null default '[]'、updated_at timestamptz。
管理画面はid=1のscripts列に作品配列を保存します。

■ 最初の公開データ
Supabaseのscript_archiveにまだid=1のデータがない場合、一般公開ページは見本3作品を表示します。管理者が最初に保存するとSupabaseへ保存され、全訪問者へ反映されます。

■ PDFについて
管理者ページで各バージョンのPDFファイルを選ぶと、script-pdfsバケットへアップロードし、公開URLを作品データへ保存します。既存のサンプルPDFはZIP内のpdfフォルダに残しています。

■ 注意
- 上演申請フォームはまだデモ表示で、送信保存機能は未接続です。
- 新着・更新履歴、上演実績、利用案内は元デザインの固定表示です。
- HTMLをローカルで開くだけでは一般公開されません。Netlify、GitHub Pages等の静的ホスティングへフォルダ内容を配置してください。
- SupabaseのRLS/Storageポリシーが異なる場合、読み書きが拒否されます。
