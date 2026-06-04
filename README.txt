English Ear Training

概要
弱形、日本語にない英語母音、英語子音の聞き分けを練習するGitHub Pages対応Webアプリです。
iPhone/Androidのブラウザで動き、ホーム画面に追加できます。

含まれる機能
・弱形トレーニング
・母音聞き分けトレーニング
・子音聞き分けトレーニング
・A/B聞き分けクイズ
・ランダム出題
・反復再生
・復習リスト
・正答率保存
・CSVで問題追加
・PWA対応
・GitHub Pages対応

GitHub Pagesで公開する方法
1. GitHubで新しいrepositoryを作成します。
2. このzipを展開します。
3. 中のファイルをすべてrepositoryの直下にアップロードします。
4. GitHubの Settings → Pages を開きます。
5. Branch を main、folder を /root にして Save します。
6. 数分後に表示されるURLを開きます。

問題を追加する方法
training_items.csv に行を追加してください。

主な列
jp: 日本語タイトル
en: 英語例文
ex: 解説
mode: weak / vowel / consonant
choiceA: Aの選択肢
choiceB: Bの選択肢
focus: 学習ポイント

mp3音声を使いたい場合
audio フォルダを作り、mp3ファイルを入れてください。
現在の初期版はブラウザ内蔵の英語音声読み上げを使用します。
