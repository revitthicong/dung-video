const fs = require('fs'), path = require('path'), root = path.join(process.env.LOCALAPPDATA, 'Programs');
exports.exe = () => { for (const d of fs.readdirSync(root)) { const f = path.join(root, d, 'Dung Video Du An.exe'); if (fs.existsSync(f)) return f; } throw new Error('Không thấy app đã cài trong ' + root); };
