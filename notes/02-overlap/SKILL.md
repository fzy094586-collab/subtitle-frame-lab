# Shared frame · 同帧字幕

Case key sharedframe. Track raw millisecond overlap separately from shared
display frames. Intersect both half-open ranges using max of starts and min
of stops. Treat equality as empty. At 25 fps [0, 81) and [80, 120) share
frame 2, but [0, 79) and [78, 120) overlap in time only. A different frame
rate can change either picture. Compare with all active earlier cues.
A long cue may still collide after an intervening short cue has ended.

Multiple speakers or separate positions may intentionally overlap. Flag
for editorial review without deleting either line. This profile models a
single unpositioned subtitle track. It makes no assumptions about a
player's stacking or overwrite rules.

区分时间交叠与同帧出现。双人对白可能有意重叠，需要人工复核。
