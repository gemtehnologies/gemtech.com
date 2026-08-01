const fs = require('fs');

// Fix index.html
let html = fs.readFileSync('index.html', 'utf-8');
html = html.replace(
  '<meta name="viewport" content="width=device-width, initial-scale=1.0" />',
  '<meta name="viewport" content="width=device-width, initial-scale=1.0, maximum-scale=1.0, user-scalable=0" />'
);
fs.writeFileSync('index.html', html);

// Fix Contact.tsx
let contact = fs.readFileSync('src/components/Contact.tsx', 'utf-8');
contact = contact.replace(/text-sm/g, 'text-base md:text-sm');
fs.writeFileSync('src/components/Contact.tsx', contact);

// Fix LiveChatWidget.tsx
let chat = fs.readFileSync('src/components/LiveChatWidget.tsx', 'utf-8');
chat = chat.replace(/text-xs(.*?)focus:ring-2/g, 'text-base sm:text-xs$1focus:ring-2');
chat = chat.replace(/text-xs focus:ring-2/g, 'text-base sm:text-xs focus:ring-2'); // fallback
fs.writeFileSync('src/components/LiveChatWidget.tsx', chat);

console.log("Fixed inputs");
