# gift.html is index.html with its own title and preview. Run after every change of index.html: python3 make_gift.py
s=open('index.html',encoding='utf-8').read()
T='קיבלתם לוגו לחתונה במתנה · KETA'; D='כותבים שמות, בוחרים עיצוב, והלוגו שלכם מגיע לוואטסאפ: סרטון למסכים וקבצים שקופים.'
def r(a,b,n):
    global s; assert s.count(a)==n,(a,s.count(a)); s=s.replace(a,b)
r('KETA · בחירת פתיחים',T,2); r('בוחרים את הדמויות, השמות והלוגו לפתיחים של האירוע שלכם. כמה דקות, והכול אצלנו.',D,2)
r('https://ketaai.github.io/keta-order/"','https://ketaai.github.io/keta-order/gift"',2)
open('gift.html','w',encoding='utf-8').write(s)
