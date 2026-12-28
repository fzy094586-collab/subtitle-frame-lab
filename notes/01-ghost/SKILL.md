# Ghost cue · 消失的字幕

Case key ghostcue. A positive SRT duration can contain zero sampled frames.
Choose a constant rate P/Q and samples at frame starts n × 1000Q/P ms,
starting with frame zero. Use half-open time [start, end). The displayed
indices form [ceil(start × P / 1000Q), ceil(end × P / 1000Q)).
Count the integer indices. Never round each duration on its own.

At 25 fps, [41, 79) ms has no sample. The equally long [44, 82) has one
at 80 ms. A one-frame caption still warrants a reading check. If no frame
survives, locate both neighbours before extending any endpoint. Report the
first sample and exclusive stop, even when they coincide.

正时长未必可见。先选定帧率与采样点，再检查左右邻居。零帧字幕要单独标出。
