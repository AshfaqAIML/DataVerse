import math

def t_p(t, df):
    """Two-sided p under t(df): Simpson-integrate the density from 0 to |t|, double the tail."""
    lg = math.lgamma((df + 1) / 2) - math.lgamma(df / 2) - 0.5 * math.log(df * math.pi)
    def pdf(x):
        return math.exp(lg - (df + 1) / 2 * math.log(1 + x * x / df))
    a = abs(t)
    h = a / 3000
    s = pdf(a) + sum((4 if i % 2 else 2) * pdf(i * h) for i in range(1, 3000))
    central = (pdf(0) + s) * h / 3          # area from 0 to |t|
    return 2 * (0.5 - central)              # both tails
