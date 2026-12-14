はしっこ書架｜ページ分割版

■ 新しく追加・置き換えるファイル
index.html       ホーム
works.html       脚本一覧・閲覧・感想
updates.html     新着・更新履歴
apply.html       上演申請
guide.html       利用案内・著作権
style.css        共通デザイン
archive.js       公開ページ共通機能
admin.html / admin.js / supabase-config.js 管理画面と接続設定

■ 設置方法
1. ZIPを解凍します。
2. 中のファイルを、今使っているサイトのフォルダへコピーします。
3. 既存の admin.html / admin.js / supabase-config.js は、今回の同名ファイルで置き換えてください（管理画面の現行ファイルをそのまま同梱しています）。
4. 既存の 101.jpg、pdf フォルダなど画像・PDF素材は、今のフォルダからそのまま残してください。
5. index.html を開いて、上部メニューから各ページへ移動できるか確認してください。
6. GitHub Pagesを使っている場合は、変更したファイルをリポジトリへアップロード／Pushしてください。

■ 維持している機能
Supabaseからの脚本データ・お知らせ・更新履歴の読み込み、脚本検索、版選択、本文閲覧、PDFリンク、感想の表示・投稿、上演申請の送信。

※ このZIPは公開サイトのページ分割用です。既存の画像やPDFは容量・重複を避けるため含めていません。
※ supabase-config.js はブラウザ用Publishable keyを使用します。Secret / service_role keyはブラウザへ置かないでください。
