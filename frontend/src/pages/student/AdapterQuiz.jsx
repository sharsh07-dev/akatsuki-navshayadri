import React, { memo } from 'react';

/**
 * AdapterQuiz Component
 * We use React.memo with a custom comparator that always returns true.
 * This ensures the iframe never reloads even when the parent DashboardLayout
 * re-renders (which happens frequently due to Attention Tracking updates).
 */
const AdapterQuiz = React.memo(function AdapterQuiz() {
  console.log('[AdapterQuiz] Stable iframe container mounted');
  return (
    <div className="w-full h-full bg-white rounded-2xl border border-black/[0.05] overflow-hidden shadow-sm">
      <iframe 
        src="/adapterquiz/index.html" 
        title="Adapter Quiz"
        className="w-full h-[calc(100vh-160px)] border-none"
      />
    </div>
  );
}, () => true);

export default AdapterQuiz;
