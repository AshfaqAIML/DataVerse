import statistics

flow_a = [42, 55, 61, 68, 72, 78, 84, 90, 97, 108, 125, 152]
flow_b = [31, 38, 44, 49, 54, 58, 63, 67, 74, 82, 95, 141]
b_clean = [x for x in flow_b if x != 141]  # the colleague's silent deletion
print(f"claim 1 check: mean A = {statistics.mean(flow_a):.1f}s, mean B = {statistics.mean(flow_b):.1f}s, fall = {statistics.mean(flow_a) - statistics.mean(flow_b):.1f}s")
print(f"claim 2 check: B without the flagged 141: mean = {statistics.mean(b_clean):.1f}s, total fall = {statistics.mean(flow_a) - statistics.mean(b_clean):.1f}s")
print(f"what the deletion moved: mean {statistics.mean(flow_b):.1f} -> {statistics.mean(b_clean):.1f} ({statistics.mean(b_clean) - statistics.mean(flow_b):+.1f}s),")
print(f"                    median {statistics.median(flow_b)} -> {statistics.median(b_clean)} ({statistics.median(b_clean) - statistics.median(flow_b):+.1f}s),")
print(f"                    sd {statistics.stdev(flow_b):.1f} -> {statistics.stdev(b_clean):.1f}s")
print(f"the honest headline pair: medians {statistics.median(flow_a)} -> {statistics.median(flow_b)}s, with the 141s session flagged, not deleted")
