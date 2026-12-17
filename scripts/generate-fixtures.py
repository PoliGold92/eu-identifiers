# Generates test fixtures for eu-identifiers using python-stdnum as an independent oracle.
# python-stdnum is only used to CLASSIFY numbers; none of its code is copied.
import json, random, string, sys
from stdnum.eu import vat as V
from stdnum import eu
import stdnum
random.seed(20261217)
D=string.digits; L=string.ascii_uppercase
def d(n): return ''.join(random.choice(D) for _ in range(n))
def l(n): return ''.join(random.choice(L) for _ in range(n))
def an(n): return ''.join(random.choice(D+L) for _ in range(n))
GEN={
 'AT':[lambda:'U'+d(8)],
 'BE':[lambda:random.choice('01')+d(9)],
 'BG':[lambda:d(9),lambda:d(10)],
 'CY':[lambda:d(8)+l(1)],
 'CZ':[lambda:d(8),lambda:d(9),lambda:d(10)],
 'DE':[lambda:d(9)],
 'DK':[lambda:d(8)],
 'EE':[lambda:d(9)],
 'EL':[lambda:d(9)],
 'ES':[lambda:l(1)+d(7)+an(1),lambda:d(8)+l(1),lambda:random.choice('XYZ')+d(7)+l(1),lambda:random.choice('ABCDEFGHJNPQRSUVW')+d(7)+random.choice(D+L)],
 'FI':[lambda:d(8)],
 'FR':[lambda:d(11),lambda:an(2)+d(9)],
 'HR':[lambda:d(11)],
 'HU':[lambda:d(8)],
 'IE':[lambda:d(7)+l(1),lambda:d(7)+l(2),lambda:d(1)+random.choice(L+'+*')+d(5)+l(1)],
 'IT':[lambda:d(11),lambda:d(7)+random.choice(['001','050','100','120','121','888','999','000','101'])+d(1)],
 'LT':[lambda:d(9),lambda:d(12)],
 'LU':[lambda:d(8)],
 'LV':[lambda:d(11)],
 'MT':[lambda:d(8)],
 'NL':[lambda:d(9)+'B'+d(2)],
 'PL':[lambda:d(10)],
 'PT':[lambda:d(9)],
 'RO':[lambda:d(random.randint(2,10))],
 'SE':[lambda:d(10)+'01'],
 'SI':[lambda:d(8)],
 'SK':[lambda:d(10)],
 'XI':[lambda:d(9),lambda:d(12),lambda:'GD'+d(3),lambda:'HA'+d(3)],
}
def ok(cc,n):
    try:
        V.validate(cc+n); return True
    except Exception:
        return False
out={}
for cc,gens in GEN.items():
    valid=set(); invalid=set()
    tries=0
    while (len(valid)<45 or len(invalid)<45) and tries<400000:
        tries+=1
        n=random.choice(gens)()
        (valid if ok(cc,n) else invalid).add(n)
        if len(valid)>=45 and len(invalid)>=45: break
    valid=sorted(valid)[:45]
    # near-miss invalids: change one char of a valid number
    near=set()
    for n in valid[:25]:
        i=random.randrange(len(n)); c=n[i]
        pool=D if c.isdigit() else L
        m=n[:i]+random.choice([x for x in pool if x!=c])+n[i+1:]
        if not ok(cc,m): near.add(m)
    invalid=sorted(set(sorted(invalid)[:45])|near)
    out[cc]={'valid':valid,'invalid':invalid}
    print(cc,len(valid),len(invalid),file=sys.stderr)
json.dump(out,open('/home/user/eu-identifiers/test-fixtures/vat.json','w'),indent=0,sort_keys=True)
