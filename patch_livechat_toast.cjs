const fs = require('fs');
let file = fs.readFileSync('src/components/LiveChatWidget.tsx', 'utf-8');

file = file.replace(
  "import { MessageSquare, X, Send, User, MessageCircle, AlertCircle, RefreshCw, Phone, Clock, Mail, CheckCircle2, Loader2 } from 'lucide-react';",
  "import { MessageSquare, X, Send, User, MessageCircle, AlertCircle, RefreshCw, Phone, Clock, Mail, CheckCircle2, Loader2 } from 'lucide-react';\nimport { useToast } from '../context/ToastContext';"
);

file = file.replace(
  "const [errorMsg, setErrorMsg] = useState('');",
  "const { showToast } = useToast();"
);

file = file.replace(/setErrorMsg\(([^)]+)\);/g, "showToast($1, 'error');");
file = file.replace(/setErrorMsg\(''\);/g, "");
file = file.replace(/showToast\(''\);/g, "");
file = file.replace(/showToast\('', 'error'\);/g, "");

file = file.replace(
  /\{\s*errorMsg\s*&&\s*\(\s*<div[^>]+>[\s\S]*?<\/div>\s*\)\s*\}/,
  ""
);

fs.writeFileSync('src/components/LiveChatWidget.tsx', file);
