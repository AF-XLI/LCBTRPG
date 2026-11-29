# LCBTRPG

LimbusCompanyを元にした二次創作TRPG「LCBTRPG」のサイトです。GitHub Pages(静的ホスティング)+ Firebase(Realtime Database・Authentication、Spark)で動きます。ビルドは不要です。

## 構成

| 場所 | 役割 |
| --- | --- |
| `index.html`, `style.css`, `script.js` | メインページ。Googleログイン・ログアウト、BGMのON/OFF・音量、各ページへのリンク |
| `config.js` | Firebase の接続情報(全ページ共通) |
| `battle/` | 戦闘システム([battle/README.md](battle/README.md)) |
| `character/` | キャラクターシート。`character/index.html` 1枚でハブ・囚人ページ・人格ページを兼ねる(`#` 以降で切り替え: `#/<囚人ID>`、`#/<囚人ID>/identities`、`#/<囚人ID>/identities/<人格ID>`、`#/<囚人ID>/egos`) |
| `extraction/` | 抽出(人格のガチャ)。チケット・人格の付与は、データベースから直接行う(専用のGM画面は無い) |
| `data/` | マスターデータ(JSON)。`prisoners.json`、`seasons.json`、囚人ごとの `data/<囚人ID>/identities.json`・`egos.json`。IDは囚人ごとに独立 |
| `shared/` | 共用スクリプト。`effects.js`(状態異常・タイミング・効果の種類と、表示・戦闘用の処理)/ `sheet.js`・`sheet.css`(人格の詳細の描画と操作)/ `statustip.js`・`statustip.css`(状態異常の説明ブロック)/ `keywords.js` / `bgm.js` / `loading.js`・`loading.css` / `roster.js`(戦闘用の囚人データ) |
| `tools/` | `node tools/validate.js` で `data/` の人格・E.G.Oの誤りを検査 |
| `audio/`, `image/` | BGM(`window.mp3`: メイン・キャラクターシート、`extract.mp3`: 抽出。戦闘は無音)と画像 |

## ログインと役職

- ログインはメインページで行い、各ページはその状態を使う。観戦は匿名ログイン。
- 役職は、データベースのルートの `admin`・`gm`・`player` の下に、`<UID>: true`(`player` だけ `<UID>: "囚人ID"`)で登録する。管理者とGMは今は同じ権限(将来分けるため名前だけ分けてある)。

## Firebase のルール

管理者・GMは全体を書き込める。プレイヤーは自分のスキル選択(`units/<キャラID>/choice`)と資源(`res`)だけ。

```json
{
  "rules": {
    "admin": {
      "$uid": { ".read": "auth != null && auth.uid === $uid" }
    },
    "gm": {
      "$uid": { ".read": "auth != null && auth.uid === $uid" }
    },
    "player": {
      "$uid": { ".read": "auth != null && auth.uid === $uid" }
    },
    "rooms": {
      "$room": {
        "state": {
          ".read": "auth != null",
          ".write": "root.child('admin').child(auth.uid).val() === true || root.child('gm').child(auth.uid).val() === true",
          "units": { "$u": { "choice": { ".write": "root.child('player').child(auth.uid).val() === $u" } } },
          "res": { ".write": "root.child('player').child(auth.uid).exists()" }
        }
      }
    },
    "characters": {
      "$cid": {
        ".read": true,
        "desc": { ".write": "root.child('admin').child(auth.uid).val() === true || root.child('player').child(auth.uid).val() === $cid" },
        "memo": { ".write": "root.child('admin').child(auth.uid).val() === true || root.child('player').child(auth.uid).val() === $cid" },
        "identity": { ".write": "root.child('admin').child(auth.uid).val() === true || root.child('gm').child(auth.uid).val() === true || root.child('player').child(auth.uid).val() === $cid" },
        "egos": { ".write": "root.child('admin').child(auth.uid).val() === true || root.child('gm').child(auth.uid).val() === true || root.child('player').child(auth.uid).val() === $cid" },
        "owned": {
          "$pid": {
            ".write": "root.child('admin').child(auth.uid).val() === true || root.child('gm').child(auth.uid).val() === true || (root.child('player').child(auth.uid).val() === $cid && !data.exists() && newData.val() === true && newData.parent().parent().child('tickets').val() === data.parent().parent().child('tickets').val() - 1)",
            ".validate": "newData.val() === true"
          }
        },
        "tickets": {
          ".write": "root.child('admin').child(auth.uid).val() === true || root.child('gm').child(auth.uid).val() === true || (root.child('player').child(auth.uid).val() === $cid && newData.isNumber() && newData.val() === data.val() - 1)",
          ".validate": "newData.isNumber() && newData.val() >= 0"
        },
        "pickup": { ".write": "root.child('admin').child(auth.uid).val() === true || root.child('gm').child(auth.uid).val() === true || root.child('player').child(auth.uid).val() === $cid" },
        "history": {
          "$h": {
            ".write": "root.child('admin').child(auth.uid).val() === true || root.child('gm').child(auth.uid).val() === true || (root.child('player').child(auth.uid).val() === $cid && !data.exists())",
            ".validate": "newData.hasChildren(['id', 'at'])"
          }
        }
      }
    }
  }
}
```

- `characters/<囚人ID>` はキャラクターシートの保存先(誰でも読める)。`desc`・`memo` は管理者と担当プレイヤー、`identity`(装備中の人格)・`egos`(装備中のE.G.O)はこれに加えてGMも書ける。
- `owned`(入手済みの人格。キー=人格ID、値=`true`)・`tickets`・`pickup`・`history` は抽出用。プレイヤーは、チケットを1枚減らすのと同時にだけ自分の囚人の `owned` を1つ増やせる。`tickets` を増やせるのは管理者とGMだけ。`history` は追加のみ(保存に失敗しても抽出は成立する)。
- 匿名認証を使わないときは `config.js` の `useAuth: false` にし、ルールを `".read": true, ".write": true` に変える。

## キャラクターシートのデータ

- `data/prisoners.json`: 囚人(名前、`portrait`・`icon`・`background` の画像、`themeColor`、所持する人格・E.G.OのID、装備の初期値 `default`)。囚人を増やすときは追記して `data/<囚人ID>/` を置くだけ(ページの追加は不要)。画像は `image/character/<囚人ID>/`、レアリティ画像は `image/icon/rarity/<レア>.png`(人格の `rarity` にその数字)。
- `identities.json`: 名前、`keywords`、レアリティ、体力、速度、混乱区間 `thr`、耐性 `resist`、スキル1〜3、守備、パッシブ、サポートパッシブ。`egos.json`: ランク、名前、罪悪、物理属性、基礎威力、コイン威力、コイン枚数、精神消耗量、必要資源、耐性、効果、パッシブ。
- スキル・パッシブ・E.G.Oの効果は `effects` に1効果ずつ書く(書き方は [battle/README.md](battle/README.md))。表示は効果から自動生成され、戦闘システムも同じデータを読む。
- 人格の立ち絵は、`stageImage`(立ち絵と背景が1枚)があればそれ、`portrait`(立ち絵のみ)があれば囚人の背景に重ねる。既定の人格は囚人の立ち絵、どれも無ければプレースホルダー。抽出の人格カードも同じ規則。
- 装備が未保存のときは `default` を表示する。戦闘の囚人データ(`shared/roster.js`)も、Firebase の装備を読み、無ければ `default` を使う。
- 人格の入手: `initial: true`(初期人格。最初から所持。囚人の既定の人格には必ず付ける)/ `season`(`data/seasons.json` のキー。未公開 `released: false` の間はどのページにも出ない。シーズン名は人格の詳細ページだけ)/ どちらも無い=恒常人格(すぐ公開、抽出で入手)。未所持の人格は装備できない。
- 抽出のルール: 人格のみ・被りなし・1枚で1回・確率は均等、ピックアップは3倍(`extraction/script.js` の `PICKUP_RATE`)。抽出ページは本人の囚人だけを表示し、管理者とGMは切り替えて表示できる。

## 実装メモ

- 共用部品を使う画面: 人格の詳細(`shared/sheet.js` の `LCSheet.mount(要素, 設定)`。設定の `equip` は `on` / `unowned` / `can` / `none`、`actionHtml` で装備ボタンの位置に別部品を差し込める)は、キャラクターシート・抽出の詳細(抽出ページの上に重ねて開く。BGMは切り替わらない)が使う。
- 状態異常の説明ブロック(`LCTip`): `data-tip="状態異常のID"`(属性付きは `fragile@wrath` の形)を付けた要素を押すと出て、外を押すか Esc で消える。名前は `data-tip-name`、説明文の上書きは `data-tip-text`。説明文は `statustip.js` の `DESC`(〇〇付きの4種は `TEMPLATES`)にあり、無いものは「準備中」。`sheet.js` と `battle/js/ui.js` が使う。
- 読み込み中の黒画面: 各ページが準備完了時に `LC_LOADING.done()` を呼ぶ(呼ばれなくても10秒で消える)。`doneAfterImages(要素)` は画像の読み込み後(最大5秒)、`show()` はページ内の切り替えで再表示。
- BGM: `shared/bgm.js` を `data-track` つきの `script` タグで読み込む。設定はブラウザに保存。ページを離れて10秒以内に開いたページでは続きから再生する。
- キャラクターシート(`character/script.js`)は、保存済みの装備を読み込むまで人格を描画しない(既定の人格が一瞬映るのを防ぐ。通信が遅くても一定時間で表示する)。抽出(`extraction/script.js`)は立ち絵の上半身の横方向の重心を測って、枠の中央に補正する。
- `keywords` は配列で、要素は文字列か `{ "text": "W社", "strike": true }`。打消し線は見た目だけで判定には影響しない。判定は `LC_KEYWORDS.has(identity, '○○')`(完全一致)か `LC_KEYWORDS.names(identity)`。
- 色の変数(`--gold` など)は `shared/sheet.css` の `.sheet` と `character/style.css` の `:root` の両方にある。
