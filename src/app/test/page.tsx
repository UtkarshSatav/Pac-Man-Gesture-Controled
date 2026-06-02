export default function TestPage() {
  return (
    <div className="min-h-screen bg-[#080808] flex items-center justify-center p-8">
      <div className="max-w-md mx-auto flex flex-col gap-6">
        <div className="bg-[#141414] border-2 border-[#F5C518] rounded-2xl p-8">
          <h1 className="text-2xl font-bold text-[#F5C518] mb-4">CSS Test Page</h1>
          <p className="text-[#888] text-sm mb-6">If you see this card with yellow border, rounded corners, and proper padding — Tailwind CSS is working.</p>
          <div className="flex gap-3">
            <div className="w-12 h-12 bg-[#F5C518] rounded-full"></div>
            <div className="w-12 h-12 bg-[#FF2D78] rounded-xl"></div>
            <div className="w-12 h-12 bg-[#00E5FF] rounded-lg"></div>
          </div>
        </div>
        <div className="bg-[#1a1a1a] border border-[#333] rounded-xl p-6 text-center">
          <p className="text-white text-xs tracking-widest uppercase">If this box has padding and rounded corners, CSS works!</p>
          <p className="text-[#555] text-[10px] mt-3">Try hard-refreshing the play page: Cmd+Shift+R (Mac) or Ctrl+Shift+R (Windows)</p>
        </div>
      </div>
    </div>
  );
}
