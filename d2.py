import sys
from PIL import Image
def grid(names,out,cols,w,h):
    o=Image.new('RGB',(cols*w,((len(names)+cols-1)//cols)*h))
    for k,n in enumerate(names):o.paste(Image.open(f'tmp/{n}.png').resize((w,h)),((k%cols)*w,(k//cols)*h))
    o.save(out)
