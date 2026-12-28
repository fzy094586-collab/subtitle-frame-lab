# Frame grid · 分数帧率

Case key framegrid. Ask the editor for the exact export rate. At
30000/1001 fps the sample at index 30000 is exactly 1001000 ms. At
30 fps it occurs at 1000000 ms. Keep the fraction intact throughout.
SRT stores elapsed clock milliseconds. It does not label drop-frame
timecode. Decimal 29.97 and 30000/1001 are distinct rates.

This lab assumes a zero-offset constant grid with no edit mapping,
preroll, renderer latency, frame-centre sampling or variable frame times.
For variable-rate exports inspect actual presentation timestamps. For
burned-in output compare the video frames as a second check.

帧率须用准确分数。若导出采用可变帧率，应核查实际显示时间戳。
