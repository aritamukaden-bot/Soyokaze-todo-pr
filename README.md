# そよかぜToDo デモ版

そよかぜ用のタスク管理Webアプリ（Todoist風）の**デモ版**です。

- 公開ページ: https://aritamukaden-bot.github.io/Soyokaze-todo-pr/
- Firebaseにはつながっていません。データはブラウザのメモリ上だけで、再読み込みすると元に戻ります
- ログインは架空のユーザー（そよかぜさん・管理者）として済んだ状態で始まります

このリポジトリにあるのはビルド済みのファイル（`index.html` 1枚）だけです。
ソースコードは非公開の `soyokaze-team/Todo` にあり、`npx vite build -c vite.demo.config.js` で作っています。
