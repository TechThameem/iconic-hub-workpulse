import React from 'react';
import { X } from 'lucide-react';

export default function Modal({ open, onClose, title, children, maxWidth = 'max-w-lg' }) {
  if (!open) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#123F46]/40 p-4 backdrop-blur-sm">
      <div className={`glass-card w-full ${maxWidth} bg-white/95 p-6 shadow-aqua`}>
        <div className="mb-4 flex items-center justify-between border-b border-[#20CFCB]/20 pb-3">
          <h3 className="text-lg font-semibold text-[#183438]">{title}</h3>
          <button
            onClick={onClose}
            className="rounded-lg p-1.5 text-[#718589] transition-colors hover:bg-[#E8FAF9] hover:text-[#123F46]"
          >
            <X className="h-5 w-5" />
          </button>
        </div>
        {children}
      </div>
    </div>
  );
}
