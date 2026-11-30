import re
BEATS = [
 ("Hook", "Can you show your board today how deep your bench really is?"),
 ("Stakes", "If you can't, it's costing you real money in your P&L, just not on a line of its own."),
 ("Turn", "CraftArc shows you how deep your bench is, without drowning your leaders in process."),
 ("Define", "Define. Bring your own leadership framework, or start from a proven one. The CraftArc Agent applies it in every conversation, in every language."),
 ("Assess", "Assess. Each leader reflects on the year with the agent, which pulls their work from email. Then it interviews their colleagues, and tags each fact as seen first-hand, heard from others, or opinion. It drafts a frank version for your executive committee, and one for the leader in the tone they prefer, with the same substance. The evaluator approves both, because people make every call."),
 ("Plan", "Plan. Ask how many leaders are below target at each level, and the agent answers with the evidence. Your leadership team chooses the focus, and the agent keeps your board updated."),
 ("Grow", "Grow. Each leader gets a path to the next role, and an assistant that finds the right mentor, books the time and follows up. If someone starts to drift, the agent alerts their evaluator early, while it's easy to correct."),
 ("Proof", "A private equity firm with more than $5 billion in assets under management tried to build its own AI assistant. It stopped, because the safeguards and the agent's training take years. Now it has a four-year commitment to CraftArc, and its evaluators spend dramatically less time on assessment."),
 ("Close", "Your data never trains AI models. Request a discovery call, and get ready to show your board how deep your bench really is."),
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
