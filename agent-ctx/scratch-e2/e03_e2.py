# se-03 e2 check: the hotfix decision
p = 0.20                      # posterior P(vulnerability exploitable in the wild)
cost_release, cost_exploit = 35, 280
el_release = cost_release                     # certain cost, either way
el_wait = p * cost_exploit
print(f'ship the fix now: expected loss {el_release:.0f}')
print(f'wait for the Monday release: expected loss {el_wait:.1f}')
print(f'verdict: {chr(39)}ship now{chr(39)}' if el_release < el_wait else 'wait')
print(f'waiting would win only if P(exploitable) <= {cost_release / cost_exploit:.3f}')
