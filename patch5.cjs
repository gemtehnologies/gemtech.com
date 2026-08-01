const fs = require('fs');
let code = fs.readFileSync('src/components/Portfolio.tsx', 'utf-8');
const searchString = `              className="fixed inset-0 z-[100] bg-slate-950/95 backdrop-blur-md flex items-center justify-center p-3 sm:p-6"
              onClick={() => setModalProject(null)}
            >
              {/* Global Close Button (Desktop Only) */}
              <button
                onClick={() => setModalProject(null)}
                className="hidden sm:flex absolute top-6 right-6 z-[110] w-12 h-12 bg-white/10 hover:bg-rose-600 text-white rounded-full items-center justify-center transition-colors cursor-pointer backdrop-blur-sm border border-white/20 shadow-xl"
                title="Close preview (Esc)"
              >
                <X size={24} />
              </button>

              <div 
                className="relative max-w-5xl w-full bg-slate-900 rounded-3xl overflow-hidden shadow-2xl border border-slate-800 flex flex-col max-h-[92vh]"
                onClick={e => e.stopPropagation()}
              >`;

const replaceString = `              className="fixed inset-0 z-[40] bg-slate-950/95 backdrop-blur-md flex items-start justify-center p-3 sm:p-6 pt-28 sm:pt-36"
              onClick={() => setModalProject(null)}
            >
              {/* Global Close Button (Desktop Only) */}
              <button
                onClick={() => setModalProject(null)}
                className="hidden sm:flex absolute top-28 sm:top-36 right-6 z-[50] w-12 h-12 bg-white/10 hover:bg-rose-600 text-white rounded-full items-center justify-center transition-colors cursor-pointer backdrop-blur-sm border border-white/20 shadow-xl"
                title="Close preview (Esc)"
              >
                <X size={24} />
              </button>

              <div 
                className="relative max-w-5xl w-full bg-slate-900 rounded-3xl overflow-hidden shadow-2xl border border-slate-800 flex flex-col max-h-[calc(100vh-8rem)] sm:max-h-[calc(100vh-11rem)]"
                onClick={e => e.stopPropagation()}
              >`;

if (code.includes(searchString)) {
  code = code.replace(searchString, replaceString);
  fs.writeFileSync('src/components/Portfolio.tsx', code);
  console.log("Patched successfully.");
} else {
  console.log("String not found!");
}
