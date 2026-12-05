# Release Note — mydaily-news-2608

## 2026-12-05

- Discord 일일 브리핑이 가끔 `Embed size exceeds maximum size of 6000`으로 실패하던 문제를 고쳤습니다. Discord는 한 메시지 안 embed 글자 수 합계를 6,000자로 제한하는데(기사 링크 URL 포함), 기존에는 개수(10개)로만 나눴습니다. 이제 개수와 글자 수(5,500자) 둘 다 기준으로 메시지를 나눕니다(`scripts/send-discord-digest.ts`).

## 2026-10-27

- 저장소를 `frontierall` → `danielall-wj` 계정으로 이전하고 public으로 전환했습니다. 새 주소: https://github.com/danielall-wj/mydaily-news-2608
- 이전 직전 Actions 실행(Collect News)이 실패하던 원인은 `frontierall` 계정의 Actions 사용 한도(spending limit) 초과였습니다. public 저장소는 Actions 사용 시간이 무료라 이전 후 해소됩니다.
- README와 `docs/project-overview.html`의 GitHub 주소를 새 주소로 고쳤습니다.
- Vercel 프로젝트를 danielall-wj 쪽 Vercel(`frontierlim13-4143s-projects`)에 같은 이름 `mynews-2608`으로 새로 만들고 `danielall-wj/mydaily-news-2608`에 연결했습니다. 옛 frontierall 프로젝트는 삭제했습니다.
- 웹 페이지 주소를 https://mynews-2608.vercel.app 으로 바꿨습니다. 이제 로그인 없이 열립니다(README, `docs/project-overview.html` 반영).
- 옛 추가 주소 `mydaily-news-26.vercel.app`은 옛 프로젝트와 함께 없어졌습니다.
