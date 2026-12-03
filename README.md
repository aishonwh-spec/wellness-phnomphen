# Phnom Penh Wellness & Life Care Center — PWA

빌드 과정이 없는 순수 정적 사이트입니다. GitHub에 올리면 Cloudflare Pages가 그대로 배포합니다.

## 배포 (GitHub → Cloudflare Pages)
1. 이 폴더 안의 **모든 파일**(`index.html`이 저장소 맨 위에 오도록)을 GitHub 저장소에 올립니다. `.nojekyll`, `_headers` 같은 점/밑줄 파일도 포함하세요.
2. Cloudflare → Workers & Pages → Create → Pages → Connect to Git → 저장소 선택
3. 설정: **Framework preset: None / Build command: 비워둠 / Build output directory: `/`** (또는 `.`)
4. Deploy → `https://○○○.pages.dev` 주소가 생기면 폰 Chrome으로 접속합니다. (HTTPS여야 설치됩니다)

## 폰에 설치 (Android Chrome)
접속 후 메뉴(⋮) → **앱 설치** 또는 **홈 화면에 추가**. 사이트 안(모바일 메뉴 ☰ 맨 아래, 페이지 맨 아래)에도 설치 가능할 때만 **앱 설치** 버튼이 나타납니다.
iPhone(Safari)은 공유 버튼 → 홈 화면에 추가.

## 수정 후 재배포
- 내용을 고친 뒤 `sw.js` 맨 위 `VERSION = 'v1'`을 `'v2'`로 올리고 push 하면 설치된 앱도 새 버전으로 바뀝니다.
- 스타일 클래스를 새로 쓰면 `assets/css/app.css`(Tailwind 컴파일 결과)를 다시 만들어야 합니다.

## 구성
- `manifest.webmanifest`, `sw.js`, `icons/`(192/512/maskable), `apple-touch-icon.png`, `favicon.*`
- `assets/` — Tailwind 컴파일 CSS, Inter/Noto Sans Khmer 폰트, Font Awesome 6.4.0 (모두 자체 호스팅 → 오프라인 동작)
- Unsplash 사진은 처음 한 번 열어본 뒤부터 오프라인에서도 보입니다. 구글 지도는 인터넷이 필요합니다.
