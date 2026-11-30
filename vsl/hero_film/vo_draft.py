import re
BEATS = [
 ("Hook", "Can you show your board today how deep your bench really is?"),
 ("Stakes", "A thin bench costs real money in your P&L, just not on a line of its own. It hides in off-track leaders moved too late, and strong ones lost to blind spots."),
 ("Turn", "CraftArc gives you that answer, without drowning your leaders in process. Here is how it works."),
 ("Define", "Define. Start from a proven leadership framework and make it your own. The CraftArc Agent then carries that one standard into every conversation, in every language."),
 ("Assess", "Assess. Each leader reflects on the year with the agent, which pulls their work together from email. Then it interviews the colleagues who saw that work, and tags each fact as seen first-hand, heard from others, or opinion. It drafts two versions: a frank one for your executive committee, and one for the leader. The evaluator approves both."),
 ("Plan", "Plan. Ask where your bench stands, and every answer opens with the agent's read and the evidence. Your leadership team picks the focus, and the agent tracks whether the gap is closing."),
 ("Grow", "Grow. Each leader gets a path to the next role, and an assistant that books the time and follows up. When someone starts to drift, the agent tells their evaluator early, while it's easy to correct."),
 ("Proof", "A private equity firm with more than $5 billion under management tried to build this itself, and stopped. Then it committed to CraftArc for four years."),
 ("Close", "People make every call. Request a discovery call, and get ready to show your board how deep your bench really is."),
]
WPM = 170
t = 0.0
total = 0
for name, vo in BEATS:
    n = len(re.findall(r"[\w$'&%]+", vo))
    d = n / WPM * 60
    sents = [s for s in re.split(r"(?<=[.?])\s+", vo) if s]
    longest = max(len(re.findall(r"[\w$'&%]+", s)) for s in sents)
    print(f"{name:7} {t:5.1f}s to {t+d:5.1f}s  {n:3} words  longest sentence {longest}")
    t += d; total += n
print(f"TOTAL {total} words, {t:.1f}s at {WPM} wpm, {total/155*60:.1f}s at 155 wpm")
how = sum(len(re.findall(r"[\w$'&%]+", v)) for k, v in BEATS if k in ("Define","Assess","Plan","Grow"))
print(f"How it works: {how} words, {how/total:.0%} of the film")
