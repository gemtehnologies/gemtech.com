const fs = require('fs');
let file = fs.readFileSync('src/components/Contact.tsx', 'utf-8');

file = file.replace(
  "import { MapPin, Phone, Mail, Clock, Send, Loader2 } from 'lucide-react';",
  "import { MapPin, Phone, Mail, Clock, Send, Loader2 } from 'lucide-react';\nimport { useToast } from '../context/ToastContext';"
);

file = file.replace(
  "const [status, setStatus] = useState('');",
  "const [status, setStatus] = useState('');\n  const { showToast } = useToast();"
);

file = file.replace(
  "setStatus('Your quote request was sent successfully! We will contact you soon.');",
  "setStatus('');\n        showToast('Your quote request was sent successfully! We will contact you soon.', 'success');"
);

file = file.replace(
  "setStatus(data.error || 'Failed to send request. Please try again later.');",
  "setStatus('');\n        showToast(data.error || 'Failed to send request. Please try again later.', 'error');"
);

file = file.replace(
  "setStatus('Network error. Please try again later.');",
  "setStatus('');\n      showToast('Network error. Please try again later.', 'error');"
);

file = file.replace(
  /\{\s*status\s*&&\s*status\s*!==\s*'Sending\.\.\.'\s*&&\s*\(\s*<div[^>]+>[\s\S]*?<\/div>\s*\)\s*\}/,
  ""
);

fs.writeFileSync('src/components/Contact.tsx', file);
