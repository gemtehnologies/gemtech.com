const fs = require('fs');
let file = fs.readFileSync('src/components/Footer.tsx', 'utf-8');

file = file.replace(
  "import { Facebook, Instagram, Twitter, CheckCircle2, Loader2, AlertCircle } from 'lucide-react';",
  "import { Facebook, Instagram, Twitter, CheckCircle2, Loader2, AlertCircle } from 'lucide-react';\nimport { useToast } from '../context/ToastContext';"
);

file = file.replace(
  "const [statusMsg, setStatusMsg] = useState<{ type: 'success' | 'error'; text: string } | null>(null);",
  "const { showToast } = useToast();"
);

// We need to replace setStatusMsg({ type: 'error', text: 'Please enter a valid email address.' });
file = file.replace(/setStatusMsg\(\{\s*type:\s*'([^']+)',\s*text:\s*'([^']+)'\s*\}\);/g, "showToast('$2', '$1');");
file = file.replace(/setStatusMsg\(null\);/g, "");

file = file.replace(
  /\{\s*statusMsg\s*&&\s*\(\s*<div[^>]+>[\s\S]*?<\/div>\s*\)\s*\}/,
  ""
);

fs.writeFileSync('src/components/Footer.tsx', file);
