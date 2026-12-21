"""Build an Android 8+ personal APK without remote dependencies (Python 3.9+, JDK 17+, SDK 36)."""
from pathlib import Path
import re,subprocess,os,zipfile,hashlib,secrets,tempfile,shutil
root=Path(__file__).resolve().parent
os.chdir(root)
jdk=Path(os.environ['JAVA_HOME'])/'bin'
sdk=Path(os.environ.get('ANDROID_HOME') or os.environ['ANDROID_SDK_ROOT'])
tools=sdk/'build-tools'/os.environ.get('BUILD_TOOLS','35.0.0')
android=sdk/'platforms'/'android-36'/'android.jar'
exe='.exe' if os.name=='nt' else ''
java=jdk/('java'+exe)
def run(*cmd):
    print('>',Path(cmd[0]).name,str(cmd[1])[:55],flush=True)
    subprocess.run([str(x) for x in cmd],check=True)
src=root/'app/src/main'
ort=root/'app/libs/onnxruntime-android-1.22.0.aar'
build=root/'build'
build.mkdir(exist_ok=True)
# Signing material is private to this build host. Never include it with the source.
keys=Path(os.environ.get('CADENCE_SIGNING_DIR') or root/'.cadence-signing').resolve()
keys.mkdir(exist_ok=True,mode=0o700)
keyfile=keys/'personal.p12'
password=keys/'pass.txt'
if not keyfile.exists():
    password.write_text(secrets.token_urlsafe(32),encoding='ascii')
    # On Windows, chmod(0o600) is POSIX-only; restrict NTFS ACLs on .cadence-signing/ to the build user only.
    if os.name!='nt':password.chmod(0o600)
    run(jdk/('keytool'+exe),'-genkeypair','-keystore',keyfile,'-storepass:file',password,'-alias','cadence','-keyalg','RSA','-keysize','3072','-validity','10000','-dname','CN=Cadence Personal Android')

aapt=tools/('aapt2'+exe)
settings=(root/'app/build.gradle').read_text(encoding='utf8')
package=re.search(r"applicationId '([^']+)'",settings)[1]
version_name=re.search(r"versionName '([^']+)'",settings)[1]
version_code=re.search(r"versionCode (\d+)",settings)[1]
if package!='app.cadence.coach.live' or ('Cadence Live · Android · '+version_name) not in (src/'assets/app.js').read_text(encoding='utf8'):
    raise ValueError('Check the Live package and the version displayed in Settings')
FIXED_TIME=(1980,1,1,0,0,0)
EXCLUDED_DIRS={'.git','.cadence-signing','build','.gradle','__pycache__','node_modules'}
EXCLUDED_SUFFIXES={'.p12','.jks','.keystore','.key','.apk','.aab','.zip','.log'}
def should_exclude_source(rel,full,signing_dir):
    if signing_dir and (full==signing_dir or signing_dir in full.parents):
        return True
    parts=rel.parts
    if any(p in EXCLUDED_DIRS for p in parts):
        return True
    if parts[:2]==('app','build'):
        return True
    name=rel.name.lower()
    if name in {'local.properties','.ds_store','pass.txt','.env'} or name.startswith('.env.'):
        return True
    return rel.suffix.lower() in EXCLUDED_SUFFIXES
def write_source_zip(dest,version,signing_dir):
    prefix=f'Cadence-Live-{version}/'
    files=[]
    for path in sorted(root.rglob('*')):
        if not path.is_file():
            continue
        rel=path.relative_to(root)
        if should_exclude_source(rel,path.resolve(),signing_dir):
            continue
        files.append((path,prefix+rel.as_posix()))
    with zipfile.ZipFile(dest,'w') as z:
        for path,arcname in files:
            info=zipfile.ZipInfo(arcname,date_time=FIXED_TIME)
            ctype=zipfile.ZIP_STORED if path.suffix.lower()=='.mp3' else zipfile.ZIP_DEFLATED
            info.compress_type=ctype
            z.writestr(info,path.read_bytes(),compress_type=ctype)
    with zipfile.ZipFile(dest) as z:
        for name in z.namelist():
            parts=Path(name).parts
            if (any(p in EXCLUDED_DIRS for p in parts) or Path(name).name.lower() in {'pass.txt','.env','local.properties'}
                    or Path(name).name.lower().startswith('.env.') or Path(name).suffix.lower() in EXCLUDED_SUFFIXES):
                raise ValueError('Refusing to ship excluded file in source zip: '+name)
    return len(files)
def copy_atomic(source,target):
    target.parent.mkdir(parents=True,exist_ok=True)
    with tempfile.NamedTemporaryFile(dir=target.parent,prefix='.'+target.name+'.',suffix='.tmp',delete=False) as tmp:
        tmp_path=Path(tmp.name)
    try:
        shutil.copy2(source,tmp_path)
        tmp_path.replace(target)
    except Exception:
        tmp_path.unlink(missing_ok=True)
        raise
def package_apk(d):
    manifest=(src/'AndroidManifest.xml').read_text(encoding='utf8').replace('<manifest ',f'<manifest package="{package}" ',1)
    (d/'AndroidManifest.xml').write_text(manifest,encoding='utf8')
    run(aapt,'link','-0','mp3','-0','onnx','-o',d/'app.apk','-I',android,'--manifest',d/'AndroidManifest.xml','--min-sdk-version','26','--target-sdk-version','36','--version-code',version_code,'--version-name',version_name,'-A',src/'assets',d/'resources.zip')
    # Write known local sizes and CRCs before zipalign, keeping resource compression and fixed timestamps intact.
    with zipfile.ZipFile(d/'app.apk') as linked, zipfile.ZipFile(d/'with-code.apk','w') as a:
        for entry in linked.infolist():
            info=zipfile.ZipInfo(entry.filename,date_time=FIXED_TIME)
            info.compress_type=entry.compress_type
            info.external_attr=entry.external_attr
            info.internal_attr=entry.internal_attr
            info.create_system=entry.create_system
            a.writestr(info,linked.read(entry),compress_type=entry.compress_type)
        with zipfile.ZipFile(ort) as runtime:
            for name in runtime.namelist():
                if name.startswith('jni/') and name.endswith('.so'):
                    a.writestr(zipfile.ZipInfo('lib/'+name[4:],date_time=FIXED_TIME),runtime.read(name),compress_type=zipfile.ZIP_DEFLATED)
        dex_info=zipfile.ZipInfo('classes.dex',date_time=FIXED_TIME)
        dex_info.compress_type=zipfile.ZIP_DEFLATED
        a.writestr(dex_info,(d/'classes.dex').read_bytes(),compress_type=zipfile.ZIP_DEFLATED)
    run(tools/('zipalign'+exe),'-f','4',d/'with-code.apk',d/'aligned.apk')
    out=d/'Cadence-Live.apk'
    sign=[java,'-jar',tools/'lib/apksigner.jar']
    run(*sign,'sign','--ks',keyfile,'--ks-pass','file:'+str(password),'--v4-signing-enabled','false','--out',out,d/'aligned.apk')
    run(*sign,'verify','--verbose','--print-certs',out)
    run(tools/('zipalign'+exe),'-c','4',out)
    return out

with tempfile.TemporaryDirectory(dir=build) as t:
    d=Path(t)
    classes=d/'classes';classes.mkdir()
    with zipfile.ZipFile(ort) as runtime:
        runtime.extract('classes.jar',d)
    run(jdk/('javac'+exe),'-source','8','-target','8','-Xlint:-options','-encoding','UTF-8','-classpath',d/'classes.jar','-bootclasspath',str(android)+os.pathsep+str(tools/'core-lambda-stubs.jar'),'-d',classes,*sorted((src/'java').rglob('*.java')),*sorted((src.parent/'sdk'/'java').rglob('*.java')))
    run(java,'-cp',tools/'lib/d8.jar','com.android.tools.r8.D8','--min-api','26','--lib',android,'--output',d,d/'classes.jar',*sorted(classes.rglob('*.class')))
    run(aapt,'compile','--dir',src/'res','-o',d/'resources.zip')
    apk=package_apk(d)
    destination=build/apk.name
    if destination.exists():
        def signer(file):
            data=subprocess.check_output([java,'-jar',tools/'lib/apksigner.jar','verify','--print-certs',file],text=True)
            return re.search(r'certificate SHA-256 digest: ([a-fA-F0-9]{64})',data)[1]
        if signer(destination)!=signer(apk):
            raise ValueError('Signing certificate changed. The existing Live APK was preserved.')
    with zipfile.ZipFile(apk) as bundle:
        tracks = [v for v in bundle.infolist() if v.filename.startswith('assets/listening/') and v.filename.endswith('.mp3')]
        if len(tracks) != 96 or any(v.compress_type != zipfile.ZIP_STORED for v in tracks):
            raise ValueError('Offline playback requires 96 uncompressed listening files')
        for asset in (src/'assets').rglob('*'):
            if asset.is_file() and bundle.read(asset.relative_to(src).as_posix())!=asset.read_bytes():
                raise ValueError('Asset differs from project: '+asset.name)
    out=apk.replace(destination)
    apk_hash=hashlib.sha256(out.read_bytes()).hexdigest()
    print(out,apk_hash)
    source_zip=build/f'Cadence-Live-{version_name}-source.zip'
    staged_zip=d/source_zip.name
    source_count=write_source_zip(staged_zip,version_name,keys)
    zip_out=staged_zip.replace(source_zip)
    zip_hash=hashlib.sha256(zip_out.read_bytes()).hexdigest()
    print(zip_out,f'({source_count} files)',zip_hash)
    downloads=Path(os.environ['CADENCE_DOWNLOADS_DIR']).expanduser().resolve() if os.environ.get('CADENCE_DOWNLOADS_DIR') else Path.home()/'Downloads'
    dl_apk=downloads/out.name
    dl_zip=downloads/zip_out.name
    copy_atomic(out,dl_apk)
    copy_atomic(zip_out,dl_zip)
    if hashlib.sha256(dl_apk.read_bytes()).hexdigest()!=apk_hash:
        raise ValueError('Copied APK checksum mismatch: '+str(dl_apk))
    if hashlib.sha256(dl_zip.read_bytes()).hexdigest()!=zip_hash:
        raise ValueError('Copied source zip checksum mismatch: '+str(dl_zip))
    print('Copied to Downloads:',dl_apk,'and',dl_zip)
