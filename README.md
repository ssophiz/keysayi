# 키사이

동생이 독립하는 날, 집 열쇠는 돌려받았습니다. 같이 쓰던 비밀번호는 어떻게 정리해야 할까요?

[두 화면 실험](https://keysayi.ssophiz.chatgpt.site/)에서 가족 공유를 그만뒀을 때 동생에게 무엇이 남는지 확인하세요. [보낸 사본](https://keysayi.ssophiz.chatgpt.site/?story=copy)과 [가족 요금제](https://keysayi.ssophiz.chatgpt.site/?story=plan)를 각각 고르면 보관함을 함께 쓰는 경우, 사본을 보낸 경우, 요금제만 바꾼 경우를 구별해 볼 수 있습니다. 가상 예시라서 계정 상태를 조회하거나 바꾸지 않습니다.

## 두 사람이 나눌 정리표

가족을 관리하는 사람과 독립하는 사람의 할 일을 따로 저장하거나 빈칸으로 두 장 인쇄합니다. 화면에서 표시한 체크는 각 상황별로 현재 탭의 메모리에만 둡니다. 파일에는 제품과 상황, 역할, 설명과 근거가 남지만 이용자의 이름, 체크 결과, 비밀번호는 받지 않습니다. 제품과 상황을 알려도 되는 상대에게만 전달하세요. 화면의 예시는 실제 계정이나 기기 상태의 진단 결과가 아닙니다.

공식 [가족용 질문의 AI별 답변](https://www.genrank.com/ko-kr/q/password-managers-families-ko) 중 두 사례를 2026년 12월 26일 확인했습니다. 12월 20일 시작 주의 네이버 AI 브리핑에서 1Password와 Google 비밀번호 관리자를, ChatGPT에서 1Password Families와 Proton Pass Family를 함께 볼 수 있었습니다. API의 1Password Family는 공개 표시와 철자가 다르므로 두 표기를 하나로 합치거나 이 예시로 집계 범위를 좁히지 않습니다. 개별 답변의 전문을 복제하지 않습니다. 링크는 갱신될 수 있습니다. 질문, 주차, 분모, 제외 수와 네 표기 집계가 모두 일치할 때만 과거 사례를 붙입니다.

공개 사례는 비교할 두 방식을 설명합니다. 제품 기능은 제조사의 안내로 구분합니다. 개별 답변에 나온 이름과 API로 집계한 횟수는 서로 다른 근거입니다.

## 집계만으로 어디까지 알 수 있나

[GenRank.com 가족용 질문](https://www.genrank.com/ko-kr/q/password-managers-families-ko)의 정상 응답이 n건이고 두 표기가 각각 a건과 b건에 나왔다면 함께 언급된 답은 최소 max(0, a+b−n)건이고 최대 min(a,b)건입니다. 각 표기는 한 응답 안에서 한 번만 셉니다. 어떤 답에 함께 나왔는지, 긍정적으로 추천했는지, 어느 제품이 더 안전한지는 알 수 없습니다.

2026년 12월 20일 시작 주의 첫 실측에서 정상 응답 5건 중 ‘1Password’와 ‘Google 비밀번호 관리자’가 각각 3건에 나왔습니다. 따라서 두 표기가 겹친 답은 1~3건입니다. 요금제 이름인 ‘1Password Family’와 ‘Proton Pass Family’는 각각 2건이라 0~2건입니다. 화면 아래의 눈금을 움직이면 가능한 배치가 바뀝니다. 원문을 재현한 그림으로 해석하지 마세요.

공식 안내에서 공유 방식 차이를 확인한 두 쌍에 대해 이번 주 겹치는 횟수의 최솟값이 더 큰 쌍을 먼저 보여 줍니다. 같으면 최댓값이 더 큰 쪽이 먼저입니다. 한쪽 표기가 전혀 나오지 않으면 범위 그림을 생략합니다. 제품별 행동은 [1Password](https://support.1password.com/add-remove-family-members/), [Google Chrome](https://support.google.com/chrome/answer/95606?co=GENIE.Platform%3DAndroid&hl=ko), [Proton Pass 요금제](https://proton.me/support/pass-family-remove-user)와 [보관함 권한](https://proton.me/support/remove-access-shared-vault)의 설명을 따릅니다.

## 두 이름의 교집합

두 앱의 점검표에서 ‘건수가 딱 맞는 예시’를 누르세요. 가성비 질문에서 Bitwarden은 정상 응답 5건 모두에, ‘프로톤 패스’는 4건에 나왔습니다. 두 이름을 함께 언급한 답은 정확히 4건입니다. 어떤 응답이었는지 알려 주는 기록은 없습니다. 표기 두 개를 바꾸면 세 질문의 가능한 범위를 다시 계산합니다. 예시 버튼은 한 이름이 해당 질문의 모든 답에 등장하는 조합 중 다른 이름이 일부 답에만 등장하면서 언급 비율이 가장 높은 조합을 고릅니다. 같은 값이면 가성비, 신뢰도, 가족용 순서입니다.

최초 실측 집계의 제품군 7개와 연결되는 표기 13개에서 서로 다른 제품군의 순서 있는 쌍은 142개입니다. 같은 쌍의 순서를 바꾼 결과도 검사합니다. 세 질문을 곱하면 화면 검사는 426건입니다. 이는 실제로 수집한 별도의 응답 수와는 다릅니다. 선택 사항으로 Chrome과 Node.js, playwright-core를 설치한 뒤 `node assert-comparison.cjs`를 실행하면 최초 실측본에서 가능한 5칸 배치를 전부 열거해 화면과 대조합니다.

## 일곱 제품 점검표

[두 제품 비교](https://keysayi.ssophiz.chatgpt.site/compare/)에서 공유 종료나 복구를 고른 뒤 해당 절차를 확인합니다. 점검표를 메모로 저장하거나 인쇄할 수 있습니다. 공유 URL에 제품 두 개와 질문, 상황이 들어갑니다. 개인 파일과 체크한 내용은 제외됩니다. 일정 파일은 제품명과 사람 이름 없이 ‘공유 설정 확인’ 종일 일정 한 건을 담습니다. 일정 앱에서 파일을 열어야 등록됩니다.

- [가족용 비밀번호 관리 안내](https://keysayi.ssophiz.chatgpt.site/category/family/)
- [1Password](https://keysayi.ssophiz.chatgpt.site/product/1password/) · [Bitwarden](https://keysayi.ssophiz.chatgpt.site/product/bitwarden/) · [Apple 암호](https://keysayi.ssophiz.chatgpt.site/product/apple/) · [Google](https://keysayi.ssophiz.chatgpt.site/product/google/) · [Proton Pass](https://keysayi.ssophiz.chatgpt.site/product/proton/) · [Dashlane](https://keysayi.ssophiz.chatgpt.site/product/dashlane/) · [NordPass](https://keysayi.ssophiz.chatgpt.site/product/nordpass/)
- [가족용 질문](https://keysayi.ssophiz.chatgpt.site/question/family/) · [신뢰도 질문](https://keysayi.ssophiz.chatgpt.site/question/trust/) · [가성비 질문](https://keysayi.ssophiz.chatgpt.site/question/value/)

모든 페이지는 본문과 고유 제목·설명·공유 이미지를 정적으로 갖습니다. 검색엔진의 실제 수집이나 노출 시점은 보장하지 않습니다.

## 설치 없이 실행

압축을 풀고 `dist/index.html`을 여세요. 비교 도구는 `dist/compare/index.html`에 있습니다. 웹에 올릴 때는 dist 전체를 같은 루트에 넣습니다. 오프라인에서도 기능을 쓸 수 있으며 공식 자료나 공개 링크를 열 때는 인터넷이 필요합니다.

## 같은 집계로 재현

Python 3.11 이상에서 다음 명령으로 테스트와 앱 빌드를 실행합니다. 공유 이미지와 개별 안내를 다시 만들려면 Pillow, 맑은 고딕 또는 Noto Sans KR이 필요합니다. 제공된 파일은 질문 단위 빈도만 담습니다.

```text
python -B -m unittest discover
python -B build.py
python -B seo.py
```

## 주간 갱신

`python -B refresh.py --check`는 로컬 파일만 확인합니다. 한국 시각 일요일부터 다음 주차 확인을 안내합니다. 서버 등에서 기존 비공개 환경변수 GENRANK_API_KEY를 사용할 수 있다면 `python -B refresh.py`가 주차 변경 시에만 공식 도메인을 조회합니다. 결과 코드 0은 유효한 이번 주 자료, 3은 갱신 대기, 1은 실패입니다. 새 자료가 완전하지 않으면 기존 파일을 유지합니다. 유효한 새 주 자료를 가져오면 `python -B build.py`와 `python -B seo.py`를 순서대로 실행하고 dist를 검토하세요. 최초 실측 자료는 sample 폴더에 별도로 있습니다. 이 프로젝트는 예약 작업이나 배포를 등록하지 않습니다.

직접 새 자료를 받으려면 비공개 입력창을 제공하는 `python -B collect.py --console`을 사용할 수 있습니다. 키는 명령행 인수, 채팅, 소스나 화면에 넣지 마세요. 비교 도구의 ‘내 GenRank 집계 파일 열기’는 현재 창에서만 세 질문의 빈도를 읽으며, 첫 화면이나 배포본은 바꾸지 않습니다.


## 집계 기준

[GenRank.com 카테고리](https://www.genrank.com/ko-kr/c/software-security-passwords) · [API v2 문서](https://www.genrank.com/data/api) · [데이터 이용 조건](https://www.genrank.com/terms)

- `GET /api/v2/categories/software-security-passwords/questions?language=ko`에서 전국 단위 활성 질문을 선택합니다. 가족·신뢰·가성비 각각 하나가 필요합니다.
- `GET /api/v2/questions/{slug}/results?language=ko`를 각 질문당 한 번 조회합니다. 질문 ID와 측정 주를 확인해 세 질문의 주가 일치할 때만 저장합니다.
- 분모는 status가 ok인 응답 수입니다. 제품 언급이 없는 정상 응답도 분모에 포함합니다. 분자는 해당 표기가 답변 항목으로 한 번 이상 등장한 정상 응답 수입니다. 한 응답 안에서 같은 이름을 중복해 세지 않으며 다른 요금제 표기를 합산하지 않습니다. 인용된 웹사이트는 세지 않습니다.
- 비율은 반올림해 표시하며 두 질문을 비교할 때는 반올림 전의 절대 차이를 씁니다. 질문마다 모델 구성이나 응답 수가 다를 수 있습니다. 질문을 바꾼 인과 효과나 안전성·인기도·보안 등급을 보여 주는 측정치는 아닙니다.
- 같은 제품군에 속한 이름은 도움말 연결에만 사용합니다. 이름별 언급 수를 더하지 않습니다. 처음 고른 표기를 질문을 바꿔도 유지합니다. 아직 고른 적이 없는 제품은 해당 질문에서 가장 자주 나온 표기를 우선합니다. 그 질문에 없으면 다른 질문에서 확인한 첫 표기 또는 제품명을 씁니다. 0건은 해당 표기가 집계에 없다는 뜻입니다.
- 비교 링크에는 제품군·질문·상황과 목록에 있는 공개 표기만 들어갑니다. 사본 유무에 대한 답, 체크한 항목과 불러온 파일은 링크에 싣지 않습니다. 로컬 파일을 연 뒤에는 표기도 생략합니다. 내려받은 메모에는 사본 유무에 따라 달라진 점검 문장이 남으므로 본인 기기에 보관하세요.
- 제품 안내는 `evidence.json`에 정리한 업체 공식 자료 14개에 근거합니다. 확인일은 2026년 12월 26일입니다. 개별 요금제·기기별 차이가 있어 링크에서 다시 확인하세요.

## 제작과 데이터 처리

OpenAI ChatGPT와 Codex가 기획, 자료 조사, 구현, 시험, 문안과 시연 제작을 주도했습니다. AI는 이용자의 암호를 처리하지 않습니다. 기본 페이지를 연 뒤 외부 도움말을 클릭하지 않는 한 브라우저에서 별도의 데이터 조회가 필요하지 않습니다. 호스팅 제공자는 일반적인 웹 요청을 받을 수 있습니다. 저장한 메모는 이용자의 기기에 남습니다.

실측을 공개할 때는 `dist/index.html`과 `dist/compare/index.html`에 포함되는 질문별 집계와 업체 문서 요약을 검토하세요. 원문 응답이나 키를 올리지 마세요. 사이트 전체나 전체 지수를 재배포하지 않습니다.
