from math import ceil

z = 1.96
print("council poll, ±4 points at 95%:")
print(f"  worst case (p-hat = 0.5):  n = (1.96/0.04)^2 x 0.25 = {(z/0.04)**2*0.25:.2f} -> {ceil((z/0.04)**2*0.25)}")
print(f"  street-survey estimate 22%: n = (1.96/0.04)^2 x 0.1716 = {(z/0.04)**2*0.22*0.78:.2f} -> {ceil((z/0.04)**2*0.22*0.78)}")
print("the upgrade bill:")
for pts in (0.04, 0.02):
    print(f"  ±{pts*100:.0f} points worst case -> n = {ceil((z/pts)**2*0.25):,}")
