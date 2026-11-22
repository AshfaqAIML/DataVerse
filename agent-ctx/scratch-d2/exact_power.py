from math import exp, erf, sqrt, lgamma, log, pi, factorial

def phi(x): return 0.5*(1+erf(x/sqrt(2)))

def t_cdf(x, df, m=4000):
    lg = lgamma((df+1)/2) - lgamma(df/2) - 0.5*log(df*pi)
    def tpdf(t): return exp(lg - (df+1)/2*log(1+t*t/df))
    h = x/m
    s = tpdf(x) + sum((4 if i%2 else 2)*tpdf(i*h) for i in range(1, m))
    return 0.5 + (tpdf(0)+s)*h/3

def t_star(df, q=0.975):
    lo, hi = 0.0, 100.0
    for _ in range(60):
        mid = (lo+hi)/2
        lo, hi = (mid, hi) if t_cdf(mid, df) < q else (lo, mid)
    return (lo+hi)/2

def exact_t_power(dz, n, alpha=0.05, m=8000):
    df = n - 1
    k = df // 2
    f = lambda v: v**(k-1)*exp(-v/2)/(2**k*factorial(k-1))
    tstar = t_star(df, 1-alpha/2)
    lam = abs(dz)*sqrt(n)
    def h(v):
        s = tstar*sqrt(v/df)
        return f(v)*(phi(lam - s) + phi(-s - lam))
    a, b = 0.0, 120.0
    hh = (b-a)/m
    s = h(a) + h(b) + sum((4 if i%2 else 2)*h(a+i*hh) for i in range(1, m))
    return s*hh/3

print(f"n=5  at own effect d_z=0.971: power = {exact_t_power(5.2/5.3572, 5):.3f}")
for n in (15, 16, 17):
    print(f"n={n} at d_z=0.747: power = {exact_t_power(4.0/5.3572, n):.3f}")
# two-sample sanity: d=0.5, n=64/group
def two_sample_power(d, n, alpha=0.05):
    return exact_t_power(d*(n/2)**0.5/ (n)**0.5 * (n)**0.5, 2*n-1, alpha)  # placeholder not used
