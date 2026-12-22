// Tạo bộ cài Windows. Trên Linux không có Wine thì dùng cách tạo file gỡ cài đặt thuần JavaScript của electron-builder (vốn dành cho macOS).
if (process.platform === 'linux') require('app-builder-lib/out/util/macosVersion').isMacOsCatalina = () => true;
require('fs').copyFileSync(__dirname + '/../DungVideo.html', __dirname + '/app.html');
const { build, Platform, Arch } = require('electron-builder');
build({ targets: Platform.WINDOWS.createTarget('nsis', Arch.x64), publish: 'never', config: { extraMetadata: { version: require('../package.json').version } } }).then(f => console.log(f.join('\n')), e => { console.error(e); process.exit(1); });
