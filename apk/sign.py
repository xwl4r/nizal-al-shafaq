"""Aligned zip writer + APK Signature Scheme v2 (and v3) signer."""
import struct,zlib,hashlib,datetime,os
from cryptography import x509
from cryptography.x509.oid import NameOID
from cryptography.hazmat.primitives import hashes,serialization as se
from cryptography.hazmat.primitives.asymmetric import rsa,padding
def key(path):
    if not os.path.exists(path):
        k=rsa.generate_private_key(65537,2048);n=x509.Name([x509.NameAttribute(NameOID.COMMON_NAME,'Nizal Al-Shafaq')]);t=datetime.datetime(2026,1,1)
        c=x509.CertificateBuilder().subject_name(n).issuer_name(n).public_key(k.public_key()).serial_number(x509.random_serial_number()).not_valid_before(t).not_valid_after(t+datetime.timedelta(days=365*40)).sign(k,hashes.SHA256())
        open(path,'wb').write(k.private_bytes(se.Encoding.PEM,se.PrivateFormat.PKCS8,se.NoEncryption())+c.public_bytes(se.Encoding.PEM))
    b=open(path,'rb').read();return se.load_pem_private_key(b,None),x509.load_pem_x509_certificate(b[b.index(b'-----BEGIN CERT'):])
def zipa(entries):
    "entries=[(name,data,store)] -> (locals,central,count)"
    o=b'';c=b'';T,DT=0,(2026-1980)<<9|1<<5|1
    for n,d,st in entries:
        n=n.encode();z=d
        if not st:k=zlib.compressobj(9,8,-15);z=k.compress(d)+k.flush()
        m=0 if st else 8;x=b''
        if st:
            p=(-(len(o)+30+len(n)+6))%4;x=struct.pack('<HHH',0xd935,2+p,4)+b'\0'*p
        crc=zlib.crc32(d)&0xffffffff;off=len(o);o+=struct.pack('<IHHHHHIIIHH',0x04034b50,20,0,m,T,DT,crc,len(z),len(d),len(n),len(x))+n+x+z
        c+=struct.pack('<IHHHHHHIIIHHHHHII',0x02014b50,20,20,0,m,T,DT,crc,len(z),len(d),len(n),0,0,0,0,0,off)+n
    return o,c,len(entries)
eocd=lambda n,cs,co:struct.pack('<IHHHHIIH',0x06054b50,0,0,n,n,cs,co,0)
lp=lambda b:struct.pack('<I',len(b))+b
def digest(parts):
    h=[]
    for p in parts:
        for i in range(0,len(p),1<<20):q=p[i:i+(1<<20)];h.append(hashlib.sha256(b'\xa5'+struct.pack('<I',len(q))+q).digest())
    return hashlib.sha256(b'\x5a'+struct.pack('<I',len(h))+b''.join(h)).digest()
def sign(entries,keyfile,mn=24):
    k,c=key(keyfile);o,cd,n=zipa(entries);dg=digest([o,cd,eocd(n,len(cd),len(o))]);A=0x0103;der=c.public_bytes(se.Encoding.DER);pub=k.public_key().public_bytes(se.Encoding.DER,se.PublicFormat.SubjectPublicKeyInfo)
    sg=lambda d:lp(lp(struct.pack('<I',A)+lp(k.sign(d,padding.PKCS1v15(),hashes.SHA256()))))
    base=lp(lp(struct.pack('<I',A)+lp(dg)))+lp(lp(der))
    s2=base+lp(b'');v2=lp(lp(lp(s2)+sg(s2)+lp(pub)))
    r=struct.pack('<II',28,0x7fffffff);s3=base+r+lp(b'');v3=lp(lp(lp(s3)+r+sg(s3)+lp(pub)))
    prs=b''.join(struct.pack('<QI',len(v)+4,i)+v for i,v in((0x7109871a,v2),(0xf05368c0,v3)));sz=len(prs)+24;blk=struct.pack('<Q',sz)+prs+struct.pack('<Q',sz)+b'APK Sig Block 42'
    return o+blk+cd+eocd(n,len(cd),len(o)+len(blk))
