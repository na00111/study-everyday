"""CS 픽셀 모험책의 학습 기록(JSON)을 날짜별 마크다운으로 만들고 커밋한다.

사용법: python3 cs-log/update.py 기록.json [커밋 메시지 꼬리말 파일]
        python3 cs-log/update.py --check   (push 전 보안 검사만)
맞힌 퀴즈마다 커밋을 하나씩 만든다(푼 시각이 커밋 시각). 퀴즈 말고 다른 기록만 바뀌었으면
그날 커밋 하나를 만들고, 바뀐 것이 없으면 아무것도 하지 않는다.
"""
import datetime as dt, json, os, re, subprocess, sys
from pathlib import Path

ROOT = Path(__file__).resolve().parent
REPO = ROOT.parent
KST = dt.timezone(dt.timedelta(hours=9))
# 진짜 이메일 대신 GitHub 비공개 이메일을 쓴다. 잔디는 똑같이 집계된다.
AUTHOR = ("na00111", "207137931+na00111@users.noreply.github.com")
# 커밋에 들어가도 되는 파일과 꼬리말. 여기 없는 것은 올라가지 않는다.
ALLOWED_FILE = re.compile(r"cs-log/(README\.md|days/\d{4}-\d\d-\d\d\.md)")
ALLOWED_TAIL = re.compile(r"Co-Authored-By: [\w .]+ <noreply@anthropic\.com>|Claude-Session: https://claude\.ai/code/[\w/-]+")
ALLOWED_EMAIL = {AUTHOR[1], "noreply@anthropic.com", "noreply@github.com"}
SECRET = {
    "이메일": r"[\w.%+-]+@[\w-]+\.[A-Za-z]{2,}",
    "전화번호": r"(?<!\d)01[016-9][-. ]?\d{3,4}[-. ]?\d{4}(?!\d)",
    "주민등록번호": r"(?<!\d)\d{6}[- ]?[1-8]\d{6}(?!\d)",
    "카드번호": r"(?<!\d)(?:\d{4}[- ]?){3}\d{4}(?!\d)",
    "개인 키": r"-----BEGIN [A-Z ]*PRIVATE KEY",
    "API 키·토큰": r"AKIA[0-9A-Z]{16}|gh[pousr]_\w{20,}|github_pat_\w{20,}|sk-[\w-]{20,}|AIza[\w-]{30,}|xox[abprs]-[\w-]{10,}|eyJ[\w-]{10,}\.[\w-]{10,}",
    "비밀번호": r"(?i)(?:password|passwd|pwd|secret|api[_-]?key|token|비밀번호|패스워드)\s*[:=]\s*\S+",
    "접속 주소": r"(?i)(?:jdbc:|mysql://|mongodb(?:\+srv)?://|redis://)\S+|(?<![\d.])(?:10|127|172|192)(?:\.\d{1,3}){3}",
    "내 컴퓨터 경로": r"(?i)[a-z]:\\users\\|/users/\w+/|/home/\w+/",
}
KIND = [("c", "완료한 개념", "개"), ("q", "맞힌 퀴즈", "문제"), ("t", "따라친 코드", "개"), ("i", "노트·면접 답변", "개")]
CHAPTER = {"ca": "컴퓨터 구조", "os": "운영체제", "net": "네트워크", "ds": "자료구조", "al": "알고리즘", "db": "데이터베이스",
           "java": "자바·객체지향", "sp": "스프링·JPA", "web": "웹·보안", "sys": "인프라·설계", "dev": "개발 실무"}


def git(*args, **env):
    return subprocess.run(["git", "-C", str(REPO), *args], check=True, text=True, capture_output=True,
                          env={**os.environ, **env}).stdout


def num(x):
    return x if isinstance(x, int) and not isinstance(x, bool) and 0 <= x < 100000 else 0


QUIZ = json.loads((ROOT / "quiz.json").read_text(encoding="utf-8"))
MAX_PER_DAY = 300


def solved(d):
    """'ca2.0@1705,...'를 푼 시각 순서의 [(문제 번호, 시, 분)]으로 바꾼다. 모르는 문제는 버린다."""
    found, seen = [], set()
    for part in str(d.get("quiz") or "").split(","):
        m = re.fullmatch(r"([a-z]+\d+\.\d+)@([01]\d|2[0-3])([0-5]\d)", part)
        if m and m[1] in QUIZ and m[1] not in seen:
            seen.add(m[1])
            found.append((m[1], m[2], m[3]))
    return found[:MAX_PER_DAY]


def recorded(page):
    """이미 커밋한 문제들을 {번호: 줄}로 읽는다."""
    if not page.exists():
        return {}
    return {m[1]: m[0] for m in re.finditer(r"^- .*<!-- (\S+) -->$", page.read_text(encoding="utf-8"), re.M)}


def quiz_line(key, hh, mm):
    title, question = (re.sub(r"([\\`*_\[\]<>|])", r"\\\1", x) for x in QUIZ[key])
    return f"- {hh}:{mm} **{title}** {question} <!-- {key} -->"


def leaks(text):
    """개인정보로 보이는 것의 종류만 돌려준다. 값은 로그에도 남기지 않는다."""
    rest = []
    for line in text.split("\n"):
        m = re.fullmatch(r"- (\d\d):(\d\d) .*<!-- (\S+) -->", line)
        # 문제집 원문과 글자까지 똑같은 줄(예시 IP 등)만 검사에서 뺀다
        if not (m and m[3] in QUIZ and line == quiz_line(m[3], m[1], m[2])):
            rest.append(line)
    return [name for name, rule in SECRET.items() if re.search(rule, "\n".join(rest))]


def check():
    """push 직전 마지막 검사: 아직 안 올린 커밋을 모두 본다. 하나라도 걸리면 push하면 안 된다."""
    bad = []
    for c in git("rev-list", "origin/master..HEAD").split():
        files = git("-c", "core.quotepath=off", "diff-tree", "--no-commit-id", "--name-only", "-r", "-m", c).split("\n")
        bad += [f"{c[:7]}: 허용되지 않은 파일" for f in files if f and not ALLOWED_FILE.fullmatch(f)]
        bad += [f"{c[:7]}: 공개하면 안 되는 이메일" for e in git("show", "-s", "--format=%ae%n%ce", c).split() if e not in ALLOWED_EMAIL]
        body = "\n".join(x for x in git("show", "-s", "--format=%B", c).split("\n") if not ALLOWED_TAIL.fullmatch(x.strip()))
        added = "\n".join(x[1:] for x in git("show", "--format=", c).split("\n") if x.startswith("+"))
        bad += [f"{c[:7]}: {name} 의심" for name in leaks(body + "\n" + added)]
    if bad:
        sys.exit("보안 검사 실패. push하지 마세요.\n" + "\n".join(sorted(set(bad))))
    print("보안 검사 통과")


def day_page(date, d, lines=()):
    out = [f"# {date} CS 공부 기록", ""]
    out += [f"- {name}: {num(d.get(k))}{unit}" for k, name, unit in KIND if num(d.get(k))]
    # 개념 이름은 문제집에 있는 것만 통과한다. 직접 쓴 글은 어떤 경우에도 들어갈 수 없다.
    titles = {v[0] for v in QUIZ.values()}
    done = [t for t in d.get("done") or [] if isinstance(t, str) and t in titles]
    if done:
        out += ["", "## 오늘 완료한 개념", ""] + [f"- {t}" for t in done]
    if lines:
        out += ["", "## 맞힌 퀴즈", "", *lines]
    return "\n".join(out) + "\n"


def readme(log, dates):
    n, day = 0, dt.datetime.now(KST).date()
    if day.isoformat() not in dates:
        day -= dt.timedelta(days=1)
    while day.isoformat() in dates:
        n, day = n + 1, day - dt.timedelta(days=1)
    ch, size = log.get("ch") or {}, log.get("size") or {}
    out = ["# CS 공부 기록", "", "CS 픽셀 모험책으로 공부한 내용을 자동으로 기록합니다.", "",
           f"- 공부한 날: {len(dates)}일 (연속 {n}일)", f"- 경험치: {num(log.get('xp'))} XP",
           f"- 완료한 개념: {sum(num(ch.get(k)) for k in CHAPTER)} / {sum(num(size.get(k)) for k in CHAPTER)}개", "",
           "| 과목 | 완료 |", "|---|---|"]
    out += [f"| {v} | {num(ch.get(k))} / {num(size.get(k))} |" for k, v in CHAPTER.items()]
    out += ["", "## 최근 기록", ""] + [f"- [{d}](days/{d}.md)" for d in sorted(dates, reverse=True)[:14]]
    return "\n".join(out) + "\n"


def main():
    log = json.loads(Path(sys.argv[1]).read_text(encoding="utf-8"))
    tail = Path(sys.argv[2]).read_text(encoding="utf-8")if len(sys.argv) > 2 else ""
    tail = "\n".join(x.strip() for x in tail.split("\n") if ALLOWED_TAIL.fullmatch(x.strip()))
    today = dt.datetime.now(KST).date().isoformat()
    folder = ROOT / "days"
    folder.mkdir(exist_ok=True)
    jobs = []  # (날짜, 파일 내용, 커밋 제목, 커밋 시각)
    for date, d in sorted((log.get("days") or {}).items()):
        if not re.fullmatch(r"\d{4}-\d\d-\d\d", date) or date > today or not any(num(d.get(k)) for k, *_ in KIND):
            continue
        page = folder / f"{date}.md"
        lines, text = recorded(page), page.read_text(encoding="utf-8") if page.exists() else ""
        fresh = [q for q in solved(d) if q[0] not in lines]
        for key, hh, mm in fresh:
            lines[key] = quiz_line(key, hh, mm)
            text = day_page(date, d, lines.values())
            jobs.append((date, text, f"quiz: {QUIZ[key][0]} ({key})", f"{date}T{hh}:{mm}:00+09:00"))
        if not fresh and text != day_page(date, d, lines.values()):
            what = ", ".join(f"{name} {num(d.get(k))}{unit}" for k, name, unit in KIND if num(d.get(k)))
            when = dt.datetime.now(KST).isoformat(timespec="seconds") if date == today else f"{date}T23:50:00+09:00"
            jobs.append((date, day_page(date, d, lines.values()), f"study: {date} CS 공부 ({what})", when))
    if not jobs:
        print("새로 공부한 기록이 없어 커밋하지 않았습니다.")
        return
    found = leaks("\n".join(text + title for _, text, title, _ in jobs))
    if found:
        sys.exit("개인정보로 보이는 내용이 있어 커밋하지 않았습니다: " + ", ".join(found))
    for n, (date, text, title, when) in enumerate(jobs):
        (folder / f"{date}.md").write_text(text, encoding="utf-8")
        git("add", f"cs-log/days/{date}.md")
        if n == len(jobs) - 1:
            (ROOT / "README.md").write_text(readme(log, {p.stem for p in folder.glob("*.md")}), encoding="utf-8")
            git("add", "cs-log/README.md")
        git("commit", "-m", title + (f"\n\n{tail}" if tail else ""),
            GIT_AUTHOR_NAME=AUTHOR[0], GIT_AUTHOR_EMAIL=AUTHOR[1], GIT_AUTHOR_DATE=when)
    print(f"커밋 {len(jobs)}개:", ", ".join(sorted({j[0] for j in jobs})))


if "--check" in sys.argv:
    check()
else:
    main()
    check()
