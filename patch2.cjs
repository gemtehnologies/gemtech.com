const fs = require('fs');
let code = fs.readFileSync('server.ts', 'utf-8');
const start = code.indexOf("const supabaseUrl = process.env.SUPABASE_URL || '';");
const end = code.indexOf("const supabase = createClient(supabaseUrl, supabaseKey);");
if (start !== -1 && end !== -1) {
    const newCode = code.substring(0, start) + 
      "let supabaseUrl = process.env.SUPABASE_URL || '';\nif (supabaseUrl.includes('/rest/v1')) supabaseUrl = supabaseUrl.split('/rest/v1')[0];\nconst supabaseKey = process.env.SUPABASE_SERVICE_ROLE_KEY || '';\n\nif (!supabaseUrl || !supabaseKey) {\n  console.warn('⚠️ Missing SUPABASE_URL or SUPABASE_SERVICE_ROLE_KEY. The backend will fail to connect.');\n}\n\n" + 
      code.substring(end);
    fs.writeFileSync('server.ts', newCode);
    console.log("Patched successfully");
} else {
    console.log("Could not find start or end");
}
