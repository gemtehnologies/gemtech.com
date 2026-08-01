const fs = require('fs');
let code = fs.readFileSync('src/components/LiveChatWidget.tsx', 'utf-8');
code = code.replace(
  '<button\n                  type="submit"\n                  disabled={loading}\n                  className="w-full py-3 bg-secondary hover:bg-secondary/90 text-white font-bold rounded-xl text-xs sm:text-sm shadow-md transition-all flex items-center justify-center gap-2 cursor-pointer disabled:opacity-60 mt-2"\n                >\n                  {loading ? <RefreshCw size={14} className="animate-spin" /> : <Send size={14} />}\n                  <span>{loading ? \'Starting Live Chat...\' : \'Start Live Chat\'}</span>\n                </button>',
  `<div className="flex gap-2 mt-2">
                  <button
                    type="submit"
                    disabled={loading}
                    className="flex-1 py-3 bg-secondary hover:bg-secondary/90 text-white font-bold rounded-xl text-xs sm:text-sm shadow-md transition-all flex items-center justify-center gap-2 cursor-pointer disabled:opacity-60"
                  >
                    {loading ? <RefreshCw size={14} className="animate-spin" /> : <Send size={14} />}
                    <span>{loading ? 'Starting Live Chat...' : 'Start Live Chat'}</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setIsOpen(false)}
                    className="hidden sm:flex px-5 py-3 bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-300 font-bold rounded-xl text-xs sm:text-sm shadow-sm transition-all items-center justify-center cursor-pointer"
                  >
                    Close
                  </button>
                </div>`
);
fs.writeFileSync('src/components/LiveChatWidget.tsx', code);
console.log("Patched!");
