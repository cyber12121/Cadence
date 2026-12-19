"""Build an Android 8+ personal APK without remote dependencies (Python 3.9+, JDK 17+, SDK 36)."""
from pathlib import Path
import argparse,re,subprocess,os,zipfile,hashlib,secrets,tempfile
parser=argparse.ArgumentParser(description=__doc__)
variants=parser.add_mutually_exclusive_group()
variants.add_argument('--side-by-side',action='store_true',help='Build Cadence Live with a separate application ID and data directory')
variants.add_argument('--all',action='store_true',help=argparse.SUPPRESS)
args=parser.parse_args()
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
build=root/'build'
build.mkdir(exist_ok=True)
# Signing material is private to this build host. Never include it with the source.
keys=Path(os.environ.get('CADENCE_SIGNING_DIR') or root/'.cadence-signing').resolve()
keys.mkdir(exist_ok=True,mode=0o700)
keyfile=keys/'personal.p12'
password=keys/'pass.txt'
if not keyfile.exists():
    password.write_text(secrets.token_urlsafe(32),encoding='ascii')
    if os.name!='nt':password.chmod(0o600)
    run(jdk/('keytool'+exe),'-genkeypair','-keystore',keyfile,'-storepass:file',password,'-alias','cadence','-keyalg','RSA','-keysize','3072','-validity','10000','-dname','CN=Cadence Personal Android')

aapt=tools/('aapt2'+exe)
settings=(root/'app/build.gradle').read_text(encoding='utf8')
package=re.search(r"applicationId '([^']+)'",settings)[1]
version_name=re.search(r"versionName '([^']+)'",settings)[1]
version_code=re.search(r"versionCode (\d+)",settings)[1]
if package!='app.cadence.coach.live' or ('Cadence Live · Android · '+version_name) not in (src/'assets/app.js').read_text(encoding='utf8'):
    raise ValueError('Check the Live package and the version displayed in Settings')
def package_apk(d):
    manifest=(src/'AndroidManifest.xml').read_text(encoding='utf8').replace('<manifest ',f'<manifest package="{package}" ',1)
    (d/'AndroidManifest.xml').write_text(manifest,encoding='utf8')
    run(aapt,'link','-0','mp3','-o',d/'app.apk','-I',android,'--manifest',d/'AndroidManifest.xml','--min-sdk-version','26','--target-sdk-version','36','--version-code',version_code,'--version-name',version_name,'-A',src/'assets',d/'resources.zip')
    # Write known local sizes and CRCs before zipalign, keeping resource compression intact.
    with zipfile.ZipFile(d/'app.apk') as linked, zipfile.ZipFile(d/'with-code.apk','w') as a:
        for entry in linked.infolist():
            a.writestr(entry.filename,linked.read(entry),compress_type=entry.compress_type)
        a.write(d/'classes.dex','classes.dex',compress_type=zipfile.ZIP_DEFLATED)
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
    run(jdk/('javac'+exe),'-source','8','-target','8','-Xlint:-options','-encoding','UTF-8','-bootclasspath',str(android)+os.pathsep+str(tools/'core-lambda-stubs.jar'),'-d',classes,*sorted((src/'java').rglob('*.java')),*sorted((src.parent/'sdk'/'java').rglob('*.java')))
    run(java,'-cp',tools/'lib/d8.jar','com.android.tools.r8.D8','--min-api','26','--lib',android,'--output',d,*sorted(classes.rglob('*.class')))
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
    print(out,hashlib.sha256(out.read_bytes()).hexdigest())
