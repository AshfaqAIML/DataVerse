import math
from math import erf, sqrt
from statistics import mean

def t_p(t, df):
    lg = math.lgamma((df + 1) / 2) - math.lgamma(df / 2) - 0.5 * math.log(df * math.pi)
    def pdf(x):
        return math.exp(lg - (df + 1) / 2 * math.log(1 + x * x / df))
    h = abs(t) / 3000
    s = pdf(abs(t)) + sum((4 if i % 2 else 2) * pdf(i * h) for i in range(1, 3000))
    return 2 * (0.5 - (pdf(0) + s) * h / 3)

def phi(x):
    return 0.5 * (1 + erf(x / sqrt(2)))

chat = [5.1, 3.8, 9.4, 4.4, 2.9, 6.7, 4.1, 7.5, 3.3, 5.9, 4.8, 6.1, 2.6, 8.2, 5.4, 4.7,
        6.9, 3.5, 7.1, 4.3, 5.6, 8.8, 3.9, 6.3, 4.6, 2.2, 7.8, 5.0, 6.5, 4.9, 3.1, 5.7,
        7.3, 4.2, 9.1, 5.3, 3.6, 6.8, 4.5, 7.7]
email = [7.9, 12.3, 5.6, 9.8, 4.4, 11.1, 6.8, 8.5, 3.9, 10.2, 7.2, 5.1, 9.4, 6.6, 8.9, 4.8,
         11.6, 7.4, 5.9, 9.1, 6.3, 8.2, 4.1, 10.7, 7.8, 5.4, 9.6, 6.9, 8.0, 11.4, 7.1, 5.7,
         10.5, 6.4, 8.7, 4.6, 9.9, 7.5, 5.2, 12.8]
na, nb = len(chat), len(email)
sa, sb = (sum((x - mean(chat)) ** 2 for x in chat) / (na - 1)) ** 0.5, (sum((x - mean(email)) ** 2 for x in email) / (nb - 1)) ** 0.5
sp = (((na - 1) * sa ** 2 + (nb - 1) * sb ** 2) / (na + nb - 2)) ** 0.5
d = (mean(email) - mean(chat)) / sp
t = (mean(chat) - mean(email)) / (sa ** 2 / na + sb ** 2 / nb) ** 0.5
print(f'chat {mean(chat):.1f} min (s = {sa:.1f}) vs email {mean(email):.1f} min (s = {sb:.1f})')
print(f"pooled s = {sp:.1f}  ->  d = ({mean(email):.1f} - {mean(chat):.1f})/{sp:.1f} = {d:.2f}")
print(f'Welch t = {t:.2f}  p = {t_p(t, na + nb - 2):.3f}  overlap at this d: {2 * phi(-d / 2):.0%}')
for want in (0.3, 0.5):
    print(f'80% power at d = {want}: n = 2*(1.96+0.84)^2/{want}^2 = {2 * 2.8 ** 2 / want ** 2:.0f} per group')
