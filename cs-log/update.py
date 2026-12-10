"""CS 픽셀 모험책의 학습 기록(JSON)을 날짜별 마크다운으로 만들고 커밋한다.

사용법: python3 cs-log/update.py 기록.json [커밋 메시지 꼬리말 파일]
공부한 날마다 커밋 하나를 만들고, 바뀐 것이 없으면 아무것도 하지 않는다.
"""
import datetime as dt, json, os, re, subprocess, sys
from pathlib import Path

ROOT = Path(__file__).resolve().parent
REPO = ROOT.parent
KST = dt.timezone(dt.timedelta(hours=9))
AUTHOR = ("na00111", "angela715@naver.com")
KIND = [("c", "완료한 개념", "개"), ("q", "맞힌 퀴즈", "문제"), ("t", "따라친 코드", "개"), ("i", "노트·면접 답변", "개")]
CHAPTER = {"ca": "컴퓨터 구조", "os": "운영체제", "net": "네트워크", "ds": "자료구조", "al": "알고리즘", "db": "데이터베이스",
           "java": "자바·객체지향", "sp": "스프링·JPA", "web": "웹·보안", "sys": "인프라·설계", "dev": "개발 실무"}


def git(*args, **env):
    return subprocess.run(["git", "-C", str(REPO), *args], check=True, text=True, capture_output=True,
                          env={**os.environ, **env}).stdout


def num(x):
    return x if isinstance(x, int) and not isinstance(x, bool) and 0 <= x < 100000 else 0


def day_page(date, d):
    out = [f"# {date} CS 공부 기록", ""]
    out += [f"- {name}: {num(d.get(k))}{unit}" for k, name, unit in KIND if num(d.get(k))]
    done = [re.sub(r"[\[\]<>`\n|]", " ", str(t))[:60] for t in d.get("done") or []]
    if done:
        out += ["", "## 오늘 완료한 개념", ""] + [f"- {t}" for t in done]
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
    tail = Path(sys.argv[2]).read_text(encoding="utf-8").strip() if len(sys.argv) > 2 else ""
    today = dt.datetime.now(KST).date().isoformat()
    folder = ROOT / "days"
    folder.mkdir(exist_ok=True)
    changed = []
    for date, d in sorted((log.get("days") or {}).items()):
        if not re.fullmatch(r"\d{4}-\d\d-\d\d", date) or date > today or not any(num(d.get(k)) for k, *_ in KIND):
            continue
        page, text = folder / f"{date}.md", day_page(date, d)
        if not page.exists() or page.read_text(encoding="utf-8") != text:
            page.write_text(text, encoding="utf-8")
            changed.append((date, d))
    if not changed:
        print("새로 공부한 기록이 없어 커밋하지 않았습니다.")
        return
    (ROOT / "README.md").write_text(readme(log, {p.stem for p in folder.glob("*.md")}), encoding="utf-8")
    for n, (date, d) in enumerate(changed):
        git("add", f"cs-log/days/{date}.md", *(["cs-log/README.md"] if n == len(changed) - 1 else []))
        what = ", ".join(f"{name} {num(d.get(k))}{unit}" for k, name, unit in KIND if num(d.get(k)))
        when = dt.datetime.now(KST).isoformat(timespec="seconds") if date == today else f"{date}T23:50:00+09:00"
        git("commit", "-m", f"study: {date} CS 공부 ({what})" + (f"\n\n{tail}" if tail else ""),
            GIT_AUTHOR_NAME=AUTHOR[0], GIT_AUTHOR_EMAIL=AUTHOR[1], GIT_AUTHOR_DATE=when)
        print("커밋:", date, what)


main()
