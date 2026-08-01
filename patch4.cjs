const fs = require('fs');
let code = fs.readFileSync('src/components/LiveChatWidget.tsx', 'utf-8');
const searchString = `<button
                    type="submit"
                    disabled={sendingFollowUp || !followUpText.trim()}
                    className="p-2.5 bg-secondary hover:bg-secondary/90 text-white rounded-xl shadow-xs transition-colors cursor-pointer disabled:opacity-40"
                    title="Send Message"
                  >
                    <Send size={15} />
                  </button>
                </div>`;
const replaceString = `<button
                    type="submit"
                    disabled={sendingFollowUp || !followUpText.trim()}
                    className="p-2.5 bg-secondary hover:bg-secondary/90 text-white rounded-xl shadow-xs transition-colors cursor-pointer disabled:opacity-40"
                    title="Send Message"
                  >
                    <Send size={15} />
                  </button>
                  <button
                    type="button"
                    onClick={() => setIsOpen(false)}
                    className="hidden sm:flex px-4 py-2.5 bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-300 font-bold rounded-xl text-xs shadow-sm transition-all items-center justify-center cursor-pointer"
                    title="Close Chat"
                  >
                    Close
                  </button>
                </div>`;
                
if (code.includes(searchString)) {
  code = code.replace(searchString, replaceString);
  fs.writeFileSync('src/components/LiveChatWidget.tsx', code);
  console.log("Patched successfully.");
} else {
  console.log("String not found!");
}
