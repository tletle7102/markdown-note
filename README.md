# 마크다운노트 (markdown-note)

> GitHub 저장소를 백엔드 스토리지로 사용하는 마크다운 노트 PWA. 본문은 사용자의 GitHub repo에, 메타데이터(유저 계정/암호화된 PAT)만 PostgreSQL에 저장합니다.

**라이브:** https://note.matchhub.co.kr

## 기술 스택

| 영역 | 기술 |
|---|---|
| Backend | Java 21, Spring Boot 3.4.5, Spring Security, Spring Data JPA, Validation |
| 인증 | JWT (jjwt 0.12.6), BCrypt |
| 보안 | AES/GCM 토큰 암호화 (`EncryptedStringConverter`), JPA Attribute Converter |
| Frontend | React 19, TypeScript 5.7, Vite 6, PWA (vite-plugin-pwa) |
| 렌더링 | react-markdown + remark-gfm + rehype-highlight |
| Infra | Docker Compose, Traefik (Let's Encrypt), Jenkins, Discord 알림 |
| API 문서 | springdoc-openapi (Swagger UI) |

## 아키텍처

```
[Browser PWA] ─HTTPS─▶ [Traefik] ─┬─▶ [Frontend: nginx + React SPA]
                                   └─▶ [Backend: Spring Boot]
                                          │
                                          ├─▶ [PostgreSQL] (유저, 암호화된 PAT)
                                          └─▶ [GitHub API] (노트 본문)
```

**핵심 설계 의도:**
- 노트 본문은 사용자가 직접 소유한 GitHub repo에 저장 → 데이터 주권 보존, 서비스 종료 시에도 데이터 분실 없음
- GitHub PAT는 AES/GCM(랜덤 IV + 인증 태그)으로 DB 암호화 → ECB 모드 절대 금지
- JWT secret과 암호화 키 분리 (`jwt.secret` ≠ `app.encryption.secret`)

## 로컬 실행

### IntelliJ Ultimate 셋업

1. **Open** → `markdown-note/backend` 폴더 선택 (루트가 아닌 backend!)
2. Gradle import 자동 실행 — JDK 21 toolchain 자동 인식
3. 우측 Gradle 패널 → `Tasks > application > bootRun` 더블클릭
4. 또는 `MarkdownnoteApplication.java` 우클릭 → Run

**프론트엔드는 별도 창에서:** `File > Open` → `frontend` 폴더 (IntelliJ Ultimate는 Vite/React 자동 인식)

### 백엔드 (port 8097, dev 프로파일 → H2 in-memory)

```bash
cd backend
./gradlew bootRun
# Swagger UI:  http://localhost:8097/swagger-ui.html
# H2 console:  http://localhost:8097/h2-console
# 헬스체크:    http://localhost:8097/actuator/health/liveness
```

### 프론트엔드 (port 5173)

```bash
cd frontend
npm install
npm run dev
# /api 요청은 vite 프록시가 localhost:8097로 전달
```

### 테스트 실행

```bash
cd backend
./gradlew test
# 단위 9개 (EncryptionUtil 5 + JwtProvider 4) + 통합 8개 (AuthController)
# 리포트: backend/build/reports/tests/test/index.html
```

### 통합 테스트 흐름 (수동)

1. 회원가입 (`POST /api/auth/register`)
2. 설정 페이지에서 GitHub PAT + `owner/repo` 입력
3. 노트 생성/조회/편집/삭제

## 배포 (Production)

### 사전 준비 (서버측)

- Docker, Docker Compose 설치
- `infra-net` Docker 네트워크 + Traefik이 letsencrypt resolver로 동작 중
- PostgreSQL 호스트 접근 가능 (`host.docker.internal:5432` 또는 외부 호스트)
- DNS: `note.matchhub.co.kr` → 서버 IP

### Jenkins Credentials (markdownnote- prefix)

| Credential ID | Value 예시 |
|---|---|
| `markdownnote-spring-profile-active` | `prod` |
| `markdownnote-tomcat-port` | `8097` |
| `markdownnote-jwt-secret` | (256bit 이상 랜덤 문자열) |
| `markdownnote-encryption-secret` | (위와 **다른** 256bit 랜덤 문자열) |
| `markdownnote-db-url` | `jdbc:postgresql://host.docker.internal:5432/markdownnote` |
| `markdownnote-db-username` | `markdownnote_user` |
| `markdownnote-db-password` | (DB 비밀번호) |

Discord 웹훅(`discord-webhook-build-success/failure`)은 다른 프로젝트와 공유.

### PostgreSQL 초기 셋업

```sql
CREATE DATABASE markdownnote;
CREATE USER markdownnote_user WITH PASSWORD '...';
GRANT ALL PRIVILEGES ON DATABASE markdownnote TO markdownnote_user;
```

## API 요약

| Method | Path | 인증 | 설명 |
|---|---|---|---|
| POST | `/api/auth/register` | - | 회원가입 |
| POST | `/api/auth/login` | - | 로그인 (JWT 반환) |
| GET  | `/api/users/me` | JWT | 프로필 |
| PUT  | `/api/users/me/github` | JWT | GitHub PAT/repo 저장 |
| GET  | `/api/notes` | JWT | 노트 목록 |
| GET  | `/api/notes/{filename}` | JWT | 노트 조회 |
| POST | `/api/notes` | JWT | 노트 생성 |
| PUT  | `/api/notes/{filename}` | JWT | 노트 수정 |
| DELETE | `/api/notes/{filename}` | JWT | 노트 삭제 |

## 보안 노트

- **AES/GCM (인증 암호화)** 사용 — IV는 매 암호화마다 새로 생성, 128-bit 태그
- **JWT secret과 암호화 secret 분리** — 키 재사용 회피
- **Stateless JWT 세션** — 7일 만료
- **CSRF disabled** — JWT 기반 API이므로 불필요
- **AuthenticationEntryPoint = 401** — REST 표준에 맞춰 미인증 시 명시적 401 반환 (기본 동작인 403 대신)
- **CORS 화이트리스트** — `/api/**` 경로만, `CORS_ALLOWED_ORIGINS` 환경변수로 origin 제어
- **Frame-options sameOrigin** — H2 console 개발 편의

## 트러블슈팅

| 증상 | 원인 / 해결 |
|---|---|
| 백엔드 시작 시 `EncryptionUtil self-test 실패` | `app.encryption.secret`이 너무 짧음 → 256bit(32바이트) 이상 권장 |
| `/api/notes` 호출 시 400 + "GitHub 설정을 먼저..." | 설정 페이지에서 GitHub PAT + `owner/repo` 저장 필요 |
| `/api/notes` 호출 시 404 + "저장소를 찾을 수 없음" | PAT 권한 부족(Contents Read & Write 필요) 또는 repo 이름 오타 |
| Jenkins 빌드는 성공하는데 외부 HTTPS가 503 | Traefik 라벨의 `Host()` 도메인과 DNS A 레코드 불일치 확인 |
| `port 8097 already in use` | `lsof -i :8097` 로 점유 프로세스 확인 후 종료 |
| H2 console 로그인 실패 | JDBC URL: `jdbc:h2:mem:markdownnote;MODE=PostgreSQL;DB_CLOSE_DELAY=-1`, User: `sa`, 비밀번호 비움 |
| 프론트 빌드 후 PWA 아이콘 깨짐 | `frontend/public/pwa-192x192.png`, `pwa-512x512.png` 존재 확인 |
| 운영에서 CORS 차단 | `CORS_ALLOWED_ORIGINS=https://note.matchhub.co.kr` 환경변수 설정 |

