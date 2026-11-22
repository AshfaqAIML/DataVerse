weeks = [95.8, 95.2, 94.7, 94.1, 93.3, 92.8, 91.9, 92.6, 93.8, 95.0, 95.9, 96.1]
deck = weeks[6:]  # weeks 7-12: the six weeks the slide shows
print(f"deck window  (weeks 7-12): {deck[0]} -> {deck[-1]}  = +{deck[-1] - deck[0]:.1f} points")
print(f"full window  (weeks 1-12): {weeks[0]} -> {weeks[-1]}  = +{weeks[-1] - weeks[0]:.1f} points")
print(f"the slide's baseline (week 7) sits {weeks[0] - weeks[6]:.1f} points BELOW week 1")
print(f"so {weeks[0] - weeks[6]:.1f} of the {weeks[-1] - weeks[6]:.1f} 'gain' is the metric re-climbing its own dip")
print(f"week 12 vs week 1, end to end: {weeks[-1] - weeks[0]:+.1f} points")
