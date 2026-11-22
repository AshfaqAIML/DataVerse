p = 0.20                      # posterior P(vulnerability is exploitable)
cost_release, cost_exploit = 35, 280
el_release = cost_release                     # the release cost is certain, either way
el_wait = p * cost_exploit                    # 0 if harmless, 280 if exploited
print(f'ship the fix now:  expected loss {el_release:>5.1f}')
print(f'wait for Monday:   expected loss {el_wait:>5.1f}')
verdict = 'ship now' if el_release < el_wait else 'wait'
print(f'decision: {verdict}')
print(f'waiting would win only if P(exploitable) <= {cost_release / cost_exploit:.3f}')
