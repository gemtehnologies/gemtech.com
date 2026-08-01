const fs = require('fs');
let file = fs.readFileSync('src/pages/admin/Login.tsx', 'utf-8');

file = file.replace(/setSuccessMsg\(''\);/g, "");
file = file.replace(/setSuccessMsg\(`A 6-digit reset code has been sent\/generated for \$\{resetEmail\}\.`\);/g, "showToast(`A 6-digit reset code has been sent/generated for ${resetEmail}.`, 'success');");
file = file.replace(/setSuccessMsg\(data.message \|\| 'Password successfully updated!'\);/g, "showToast(data.message || 'Password successfully updated!', 'success');");
file = file.replace(/const \[successMsg, setSuccessMsg\] = useState\(''\);/g, "");

file = file.replace(
  /\{\s*successMsg\s*&&\s*\(\s*<div[^>]+className="[^"]*bg-emerald-50[^"]*"[^>]*>[\s\S]*?<\/div>\s*\)\s*\}/,
  ""
);

fs.writeFileSync('src/pages/admin/Login.tsx', file);
