"""Build an Android 8+ personal APK without remote dependencies (Python 3.9+, JDK 17+, SDK 36).

By default, builds the current version without modifying tracked files. Pass --bump to increment
versionCode and versionName in app/build.gradle and app/src/main/assets/app.js before building.
"""
from pathlib import Path
import argparse,re,subprocess,os,zipfile,hashlib,secrets,tempfile,shutil
parser=argparse.ArgumentParser(description='Build signed Cadence Live Android APK.')
parser.add_argument('--bump',action='store_true',help='Increment versionCode and versionName in app/build.gradle and app.js before building')
args=parser.parse_args()
root=Path(__file__).resolve().parent
os.chdir(root)
jdk=Path(os.environ['JAVA_HOME'])/'bin'
sdk=Path(os.environ.get('ANDROID_HOME') or os.environ['ANDROID_SDK_ROOT'])
tools=sdk/'build-tools'/os.environ.get('BUILD_TOOLS','35.0.0')
_plat=sdk/'platforms'/'android-36'/'android.jar'
android=_plat if _plat.exists() else sorted((sdk/'platforms').glob('android-*/android.jar'))[-1]
exe='.exe' if os.name=='nt' else ''
java=jdk/('java'+exe)
def run(*cmd):
    print('>',Path(cmd[0]).name,str(cmd[1])[:55],flush=True)
    subprocess.run([str(x) for x in cmd],check=True)
src=root/'app/src/main'
libs_dir=root/'app/libs'
aars=sorted(libs_dir.glob('*.aar'),key=lambda p:(0 if 'sherpa' in p.name.lower() else 1,p.name))
if not aars:
    raise FileNotFoundError('No .aar libraries found in '+str(libs_dir))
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
settings_path=root/'app/build.gradle'
app_js_path=src/'assets/app.js'
orig_settings_bytes=settings_path.read_bytes()
orig_app_js_bytes=app_js_path.read_bytes()
orig_settings=orig_settings_bytes.decode('utf8')
orig_app_js=orig_app_js_bytes.decode('utf8')
package=re.search(r"applicationId '([^']+)'",orig_settings)[1]
old_version_name=re.search(r"versionName '([^']+)'",orig_settings)[1]
old_version_code=re.search(r"versionCode (\d+)",orig_settings)[1]
old_ver_marker='Cadence Live · Android · '+old_version_name
if package!='app.cadence.coach.live' or old_ver_marker not in orig_app_js:
    raise ValueError('Check the Live package and the version displayed in Settings')
def bump_version_name(name):
    parts=name.split('.')
    if not parts[-1].isdigit():
        raise ValueError('Cannot auto-bump non-numeric versionName: '+name)
    parts[-1]=str(int(parts[-1])+1)
    return '.'.join(parts)
bumped=False
if args.bump:
    version_name=bump_version_name(old_version_name)
    version_code=str(int(old_version_code)+1)
    new_settings=re.sub(r"(versionCode )\d+",rf"\g<1>{version_code}",orig_settings,count=1)
    new_settings=re.sub(r"(versionName ')[^']+(')",rf"\g<1>{version_name}\g<2>",new_settings,count=1)
    new_app_js=orig_app_js.replace(old_ver_marker,'Cadence Live · Android · '+version_name,1)
    settings_path.write_bytes(new_settings.encode('utf8'))
    try:
        app_js_path.write_bytes(new_app_js.encode('utf8'))
    except BaseException:
        settings_path.write_bytes(orig_settings_bytes)
        raise
    bumped=True
    print(f'Version bumped: {old_version_name} ({old_version_code}) -> {version_name} ({version_code})',flush=True)
else:
    version_name=old_version_name
    version_code=old_version_code
    print(f'Building current version: {version_name} ({version_code}) (pass --bump to increment)',flush=True)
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
    run(aapt,'link','-0','mp3','-0','onnx','-0','zip','-o',d/'app.apk','-I',android,'--manifest',d/'AndroidManifest.xml','--min-sdk-version','26','--target-sdk-version','36','--version-code',version_code,'--version-name',version_name,'-A',src/'assets',d/'resources.zip')
    # Write known local sizes and CRCs before zipalign, keeping resource compression and fixed timestamps intact.
    with zipfile.ZipFile(d/'app.apk') as linked, zipfile.ZipFile(d/'with-code.apk','w') as a:
        for entry in linked.infolist():
            info=zipfile.ZipInfo(entry.filename,date_time=FIXED_TIME)
            info.compress_type=entry.compress_type
            info.external_attr=entry.external_attr
            info.internal_attr=entry.internal_attr
            info.create_system=entry.create_system
            a.writestr(info,linked.read(entry),compress_type=entry.compress_type)
        # Duplicate native runtimes must satisfy both ZIPA/VAD and Sherpa JNI.
        ort_versions={}
        seen_so=set()
        for aar in aars:
            with zipfile.ZipFile(aar) as runtime:
                for name in runtime.namelist():
                    if name.startswith('jni/') and name.endswith('.so'):
                        dest_so='lib/'+name[4:]
                        if name.endswith(('/libonnxruntime.so','/libonnxruntime4j_jni.so','/libsherpa-onnx-jni.so','/libsherpa-onnx-c-api.so')):
                            abi=name.split('/')[1]
                            version=re.search(rb'VERS_\d+\.\d+\.\d+\x00',runtime.read(name))
                            if version and ort_versions.setdefault(abi,version[0])!=version[0]:
                                raise ValueError(f'Incompatible ONNX Runtime libraries for {abi}: {aar.name} {name}')
                        if dest_so in seen_so:
                            print(f'Skipping duplicate {dest_so} from {aar.name} (ensure sherpa-onnx and onnxruntime-android versions match)',flush=True)
                            continue
                        seen_so.add(dest_so)
                        a.writestr(zipfile.ZipInfo(dest_so,date_time=FIXED_TIME),runtime.read(name),compress_type=zipfile.ZIP_DEFLATED)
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

try:
    with tempfile.TemporaryDirectory(dir=build) as t:
        d=Path(t)
        classes=d/'classes';classes.mkdir()
        aar_jars=[]
        for idx,aar in enumerate(aars):
            with zipfile.ZipFile(aar) as runtime:
                if 'classes.jar' in runtime.namelist():
                    jar_out=d/f'aar_{idx}.jar'
                    jar_out.write_bytes(runtime.read('classes.jar'))
                    aar_jars.append(jar_out)
        cp=os.pathsep.join(str(j) for j in aar_jars)
        run(jdk/('javac'+exe),'-source','8','-target','8','-Xlint:-options','-encoding','UTF-8','-classpath',cp,'-bootclasspath',str(android)+os.pathsep+str(tools/'core-lambda-stubs.jar'),'-d',classes,*sorted((src/'java').rglob('*.java')),*sorted((src.parent/'sdk'/'java').rglob('*.java')))
        run(java,'-cp',tools/'lib/d8.jar','com.android.tools.r8.D8','--min-api','26','--lib',android,'--output',d,*aar_jars,*sorted(classes.rglob('*.class')))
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
        keep_zips=3
        for old_zip in sorted(build.glob('Cadence-Live-*-source.zip'),key=lambda p:p.stat().st_mtime,reverse=True)[keep_zips:]:
            old_zip.unlink(missing_ok=True)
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
except BaseException:
    if bumped:
        settings_path.write_bytes(orig_settings_bytes)
        app_js_path.write_bytes(orig_app_js_bytes)
        print(f'Build failed; restored version to {old_version_name} ({old_version_code})',flush=True)
    raise
