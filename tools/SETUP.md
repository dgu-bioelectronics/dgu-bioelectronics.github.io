# 편집 모드 설치와 사용 안내

사이트 주소 끝에 `#edit`를 붙여 열면 (예: `https://dgu-bioelectronics.github.io/#edit`) GitHub로 로그인해서 News, Members, Publications, Gallery와 Join 페이지 글을 바로 고칠 수 있어요.
이 "GitHub로 로그인" 버튼이 동작하려면 관리자가 아래 준비를 **한 번만** 해 두면 돼요 (약 15분, 모두 무료).

준비물 세 가지: Cloudflare 중계 서버(Worker), GitHub App, `edit.js` 설정.

---

## 1. Cloudflare에 중계 서버 만들기

1. https://dash.cloudflare.com 에 무료로 가입하고 로그인해요.
2. 왼쪽 메뉴 **Workers & Pages** → **Create** → **Create Worker** (Hello World)를 골라요.
3. 이름을 `lab-login`으로 정하고 **Deploy**를 눌러요.
4. 화면에 나오는 주소를 적어 두세요. 예: `https://lab-login.dgu-bioelectronics.workers.dev`
5. **Edit code**를 누르고, 원래 코드를 모두 지운 뒤 이 저장소의 `tools/auth-worker.js` 내용을 붙여넣고 **Deploy**를 눌러요.

## 2. GitHub App 만들기

1. GitHub에서 연구실 조직(`dgu-bioelectronics`) → **Settings** → 맨 아래 **Developer settings** → **GitHub Apps** → **New GitHub App**.
2. 이렇게 채워요.
   - **GitHub App name**: `BDLab Site Editor` (이미 있는 이름이면 뒤에 숫자를 붙여요)
   - **Homepage URL**: `https://dgu-bioelectronics.github.io`
   - **Callback URL**: 1-4에서 적은 주소 뒤에 `/callback`. 예: `https://lab-login.dgu-bioelectronics.workers.dev/callback`
   - **Expire user authorization tokens**: 체크된 그대로 둬요 (로그인이 8시간 뒤 자동으로 풀려요).
   - **Webhook** → **Active**: 체크를 **해제**해요.
   - **Permissions** → **Repository permissions** → **Contents**: **Read and write**
   - **Where can this GitHub App be installed?**: **Only on this account**
3. **Create GitHub App**을 눌러요.
4. 나오는 화면에서 **Client ID**를 복사해 두고, **Generate a new client secret**을 눌러 나오는 비밀키도 복사해 둬요. 비밀키는 한 번만 보여요.
5. 왼쪽 **Install App** → 조직 옆 **Install** → **Only select repositories** → `dgu-bioelectronics.github.io` → **Install**.

## 3. 중계 서버에 값 넣기

Cloudflare의 `lab-login` → **Settings** → **Variables and Secrets** → **Add**로 세 개를 넣고 **Deploy**를 눌러요.

| 이름 | 종류 | 값 |
|---|---|---|
| `CLIENT_ID` | Text | 2-4의 Client ID |
| `CLIENT_SECRET` | Secret | 2-4의 client secret |
| `ALLOWED` | Text | `https://dgu-bioelectronics.github.io,http://localhost:8000` |

## 4. `edit.js`에 중계 서버 주소 넣기

`edit.js` 맨 위 `auth: ""` 따옴표 안에 1-4의 주소를 넣어요 (끝에 `/` 없이).

```js
auth: "https://lab-login.dgu-bioelectronics.workers.dev",
```

## 5. 방문 통계 켜기

숫자는 연구실 Cloudflare에만 있고, 중계 서버가 GitHub에 저장소 쓰기 권한을 확인한 사람에게만 보내요. 코드가 공개돼 있어도 숫자는 볼 수 없어요.

1. Cloudflare → **Web Analytics** → **Add a site** → `dgu-bioelectronics.github.io`를 입력해요. 나오는 코드에서 `"token": "..."` 안의 값을 `app.js`의 `COUNT_TOKEN`에 넣어요. 이 값은 공개돼도 괜찮아요 (방문을 보내기만 하고 읽지는 못해요).
2. Cloudflare 오른쪽 위 사람 모양 → **My Profile** → **API Tokens** → **Create Token** → **Create Custom Token**. 권한은 **Account · Account Analytics · Read** 하나만 고르고, Account Resources는 연구실 계정만 골라요. 나오는 값은 비밀키라서 **아래 3번 칸에만** 넣고 GitHub나 채팅에는 올리지 않아요.
3. `lab-login` → **Settings** → **Variables and Secrets**에 두 개를 더 넣어요.

| 이름 | 종류 | 값 |
|---|---|---|
| `ACCOUNT_ID` | Text | Cloudflare 계정 ID (**Workers & Pages** 화면의 **Account ID**) |
| `STATS_TOKEN` | Secret | 2번에서 만든 토큰 |

4. `lab-login` → **Edit code**에 최신 `tools/auth-worker.js`를 다시 붙여넣고 **Deploy**를 눌러요.

이제 편집 모드 막대의 **방문 통계** 버튼으로 볼 수 있어요. 편집 모드로 로그인한 브라우저의 방문은 세지 않아요.

---

## 내 컴퓨터에서 시험하기

편집 모드는 main 브랜치에 저장해요. 내 컴퓨터에서 열어도 **저장하면 공개 사이트가 바뀌어요**. 사이트에는 몇 분 뒤에 보여요.

1. 저장소를 컴퓨터에 내려받아요 (GitHub 저장소 화면 → **Code** → **Download ZIP**, 압축 풀기).
2. `index.html`이 바로 보이는 폴더에서 터미널을 열고 실행해요 (Windows는 탐색기 주소창에 `cmd` 입력 후 Enter). 다른 폴더에서 실행하면 그 폴더의 파일이 다 보이니 꼭 사이트 폴더에서 해요.
   - Mac: `python3 -m http.server 8000 --bind 127.0.0.1`
   - Windows: `py -m http.server 8000 --bind 127.0.0.1`
3. 브라우저 주소창에 직접 http://localhost:8000 을 입력해 열어요 (`127.0.0.1`이나 `[::]` 주소로 열면 로그인이 막혀요).
4. 주소창에 http://localhost:8000/#edit 를 열어요 → GitHub 승인 → 화면 아래에 **편집 모드** 막대가 나오면 성공이에요.
5. 고치고 **저장**을 누른 뒤, GitHub 저장소의 **Commits**(https://github.com/dgu-bioelectronics/dgu-bioelectronics.github.io/commits/main)에서 바뀐 기록을 볼 수 있어요.

편집 모드에서는 항상 GitHub main 브랜치의 최신 내용을 불러와서 보여 줘요. 내려받은 파일이 예전 것이어도 괜찮아요.

## 편집하는 법

- 방문자에게는 편집 버튼이 보이지 않아요. 편집자는 주소 끝에 `#edit`를 붙여 들어와요 (즐겨찾기해 두면 편해요). 한 번 로그인하면 8시간 동안은 어느 페이지에서나 편집 막대가 떠요.
- 편집 화면을 열어도 연구실 저장소에 쓰기 권한이 없는 사람은 저장할 수 없어요.
- 항목에 마우스를 올리면 **✏️ 고치기 · ↑ · ↓ · 🗑** 버튼이 나와요 (휴대폰에서는 항상 보여요).
- 목록 위의 **+ 추가** 버튼으로 새 항목을 넣어요.
- Join 페이지에서는 점선 테두리 글을 클릭해서 바로 고쳐요.
- 여러 군데를 고친 뒤 **저장**을 한 번 누르면 돼요. 저장하기 전에는 **취소**로 모두 되돌릴 수 있어요.
- 저장하지 않고 다른 페이지로 가면 브라우저가 경고해요. 페이지마다 저장해 주세요.
- 사진은 JPG, PNG를 골라요. 크기는 자동으로 줄여요.

## 잘못 저장했을 때

모든 저장은 GitHub에 기록으로 남아요. 저장소 → **Commits**에서 예전 내용을 볼 수 있고, 관리자가 그 시점으로 되돌릴 수 있어요.

## 편집자를 추가할 때

연구실 조직(`dgu-bioelectronics`)에 초대하고 `dgu-bioelectronics.github.io` 저장소에 **Write** 권한을 줘요. 편집자는 GitHub 계정만 있으면 되고, 따로 설정할 것은 없어요.

## 사이트 주소를 바꿀 때 (예: 학교 도메인)

Cloudflare `ALLOWED`에 새 주소를 쉼표로 추가해요. 저장소 이름을 바꾸면 `edit.js`의 `repo`도 바꿔요.

## 코드를 고칠 때: 파일 버전 올리기

브라우저는 `style.css`와 `app.js`를 최대 10분 동안 저장해 두고 써요. 새 페이지에 예전 파일이 섞이지 않도록, CSS나 JS를 고치면 모든 HTML과 `app.js`의 `?v=` 숫자를 함께 올려요 (예: 25 → 26).

```
sed -i 's/?v=25"/?v=26"/' *.html app.js
```
