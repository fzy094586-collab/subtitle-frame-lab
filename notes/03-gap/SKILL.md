# Empty frame · 闪空

Case key flashgap. For the union of nonempty frame spans, retain the
furthest exclusive stop. A next start exactly one above that stop exposes
a single uncovered frame. Ignore zero-frame cues when computing coverage.
Treat leading and trailing blank video separately. A natural pause is
allowed. A one-frame gap alone cannot determine the editor's intention.

At 25 fps, [0, 80) then [81, 200) leaves frame 2 empty. Starting the
second cue at exactly 80 ms fills it. Do not patch source timing
automatically. Ask whether a cut, speaker change or deliberate pause
explains the gap.

先合并所有可见区间，检查它们之间的单帧空白。不要把正常停顿当作错误。
