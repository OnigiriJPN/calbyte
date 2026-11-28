'use client';

import { ReactNode, useState, useRef, useEffect } from 'react';
import { X, GripHorizontal } from 'lucide-react';
import { detectOS, OSPlatform } from '@/utils/detectOS';

export interface DialogAction {
  label: string;
  onClick: () => void;
  variant?: 'primary' | 'danger' | 'secondary' | 'sky';
  icon?: ReactNode;
}

interface CustomDialogProps {
  isOpen: boolean;
  title: string;
  description: string;
  actions: DialogAction[];
  onClose: () => void;
  layout?: 'row' | 'col';
  useOSChrome?: boolean;
}

export function CustomDialog({
  isOpen,
  title,
  description,
  actions,
  onClose,
  layout = 'row',
  useOSChrome = true,
}: CustomDialogProps) {
  const [os, setOs] = useState<OSPlatform>('apple');
  const [offset, setOffset] = useState({ x: 0, y: 0 });
  const [isDragging, setIsDragging] = useState(false);
  const dragStartRef = useRef({ x: 0, y: 0 });

  useEffect(() => {
    setOs(detectOS());
  }, []);

  useEffect(() => {
    if (isOpen) {
      setOffset({ x: 0, y: 0 });
      setIsDragging(false);
    }
  }, [isOpen]);

  useEffect(() => {
    if (!isDragging) return;

    const handleMove = (clientX: number, clientY: number) => {
      setOffset({
        x: clientX - dragStartRef.current.x,
        y: clientY - dragStartRef.current.y,
      });
    };

    const onMouseMove = (e: MouseEvent) => handleMove(e.clientX, e.clientY);
    const onTouchMove = (e: TouchEvent) => {
      if (e.touches.length > 0) {
        if (e.cancelable) e.preventDefault();
        handleMove(e.touches[0].clientX, e.touches[0].clientY);
      }
    };
    const onEnd = () => setIsDragging(false);

    window.addEventListener('mousemove', onMouseMove);
    window.addEventListener('mouseup', onEnd);
    window.addEventListener('touchmove', onTouchMove, { passive: false });
    window.addEventListener('touchend', onEnd);
    window.addEventListener('touchcancel', onEnd);

    return () => {
      window.removeEventListener('mousemove', onMouseMove);
      window.removeEventListener('mouseup', onEnd);
      window.removeEventListener('touchmove', onTouchMove);
      window.removeEventListener('touchend', onEnd);
      window.removeEventListener('touchcancel', onEnd);
    };
  }, [isDragging]);

  if (!isOpen) return null;

  const effectiveChrome = useOSChrome ? os : 'unified';

  const startMouseDrag = (e: React.MouseEvent<HTMLDivElement>) => {
    if ((e.target as HTMLElement).closest('button')) return;
    setIsDragging(true);
    dragStartRef.current = {
      x: e.clientX - offset.x,
      y: e.clientY - offset.y,
    };
  };

  const startTouchDrag = (e: React.TouchEvent<HTMLDivElement>) => {
    if ((e.target as HTMLElement).closest('button')) return;
    if (e.touches.length > 0) {
      setIsDragging(true);
      dragStartRef.current = {
        x: e.touches[0].clientX - offset.x,
        y: e.touches[0].clientY - offset.y,
      };
    }
  };

  const getButtonStyle = (variant: DialogAction['variant'] = 'secondary') => {
    switch (variant) {
      case 'primary':
        return 'bg-cyan-500 hover:bg-cyan-400 active:bg-cyan-600 text-slate-950 font-bold shadow-lg shadow-cyan-500/20';
      case 'danger':
        return 'bg-rose-500 hover:bg-rose-400 active:bg-rose-600 text-white font-bold shadow-lg shadow-rose-500/20';
      case 'sky':
        return 'bg-sky-500 hover:bg-sky-400 active:bg-sky-600 text-slate-950 font-bold shadow-lg shadow-sky-500/20';
      case 'secondary':
      default:
        return 'bg-slate-800 hover:bg-slate-700 active:bg-slate-600 text-slate-200 font-semibold';
    }
  };

  const containerStyle =
    effectiveChrome === 'apple'
      ? 'rounded-[20px] bg-slate-900/95 backdrop-blur-xl border border-slate-700/80'
      : effectiveChrome === 'windows'
      ? 'rounded-xl bg-gradient-to-br from-slate-800 via-slate-900 to-cyan-950 backdrop-blur-2xl border border-slate-700/70'
      : 'rounded-2xl bg-slate-900 border border-slate-700';

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-sm"
      onClick={onClose}
    >
      <div
        style={{
          transform: `translate3d(${offset.x}px, ${offset.y}px, 0)`,
          WebkitTransform: `translate3d(${offset.x}px, ${offset.y}px, 0)`,
        }}
        onClick={(e) => e.stopPropagation()}
        className={`w-full max-w-sm overflow-hidden shadow-2xl ${containerStyle} ${
          isDragging ? 'ring-2 ring-cyan-400/60' : ''
        }`}
      >
        {/* タイトルバー分岐 */}
        {effectiveChrome === 'apple' && (
          <div
            onMouseDown={startMouseDrag}
            onTouchStart={startTouchDrag}
            onDoubleClick={() => setOffset({ x: 0, y: 0 })}
            className="relative flex items-center justify-center h-11 px-4 bg-slate-800/70 border-b border-slate-700/70 cursor-grab active:cursor-grabbing select-none touch-none"
          >
            <div className="absolute left-3 flex items-center gap-1.5 group">
              <button
                onClick={onClose}
                aria-label="Close"
                className="p-1 flex items-center justify-center"
              >
                <span className="w-3.5 h-3.5 rounded-full bg-[#FF5F56] border border-[#E0443E] flex items-center justify-center text-[9px] text-black/80 font-bold">
                  <span className="opacity-80 sm:opacity-0 sm:group-hover:opacity-100 transition-opacity">
                    ×
                  </span>
                </span>
              </button>
              <span className="w-3.5 h-3.5 rounded-full bg-[#FFBD2E]/40 border border-slate-600/50" />
              <span className="w-3.5 h-3.5 rounded-full bg-[#27C93F]/40 border border-slate-600/50" />
            </div>

            <div className="flex items-center gap-1.5 pointer-events-none">
              <span className="text-[10px] font-black px-1.5 py-0.5 rounded bg-cyan-500/20 text-cyan-300">
                CB
              </span>
              <h3 className="text-[13px] font-semibold text-slate-100 tracking-tight truncate max-w-[180px]">
                {title}
              </h3>
            </div>
          </div>
        )}

        {effectiveChrome === 'windows' && (
          <div
            onMouseDown={startMouseDrag}
            onTouchStart={startTouchDrag}
            onDoubleClick={() => setOffset({ x: 0, y: 0 })}
            className="flex items-center justify-between h-10 pl-3.5 pr-0 bg-gradient-to-r from-cyan-500/15 via-slate-800/80 to-slate-900/90 border-b border-slate-700/70 cursor-grab active:cursor-grabbing select-none touch-none"
          >
            <div className="flex items-center gap-2 pointer-events-none">
              <span className="bg-cyan-500 text-slate-950 font-black px-1.5 py-0.5 rounded-[4px] text-[10px] tracking-wider">
                CB
              </span>
              <h3 className="text-xs font-medium text-slate-200 truncate max-w-[200px]">
                {title}
              </h3>
            </div>

            <button
              onClick={onClose}
              aria-label="Close"
              className="h-full px-4 flex items-center justify-center text-slate-300 hover:bg-[#C42B1C] active:bg-[#B02215] hover:text-white transition-colors"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        )}

        {effectiveChrome === 'unified' && (
          <div
            onMouseDown={startMouseDrag}
            onTouchStart={startTouchDrag}
            onDoubleClick={() => setOffset({ x: 0, y: 0 })}
            className="flex items-center justify-between px-4 py-3 bg-slate-800 border-b border-slate-700 cursor-grab active:cursor-grabbing select-none touch-none"
          >
            <div className="flex items-center gap-2 pointer-events-none">
              <span className="bg-cyan-500 text-slate-950 font-black px-1.5 py-0.5 rounded text-[10px]">
                CB
              </span>
              <h3 className="text-sm font-bold text-white truncate max-w-[180px]">
                {title}
              </h3>
            </div>
            <div className="flex items-center gap-1.5">
              <GripHorizontal className="w-4 h-4 text-slate-500" />
              <button
                onClick={onClose}
                aria-label="Close"
                className="text-slate-400 hover:text-white p-1 rounded-lg transition"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
          </div>
        )}

        {/* コンテンツ本体 */}
        <div className="p-5 space-y-5">
          <p className="text-sm text-slate-200 leading-relaxed whitespace-pre-line">
            {description}
          </p>

          <div
            className={`flex gap-2.5 ${
              layout === 'col' ? 'flex-col' : 'flex-row justify-end flex-wrap'
            }`}
          >
            {actions.map((action, index) => (
              <button
                key={index}
                onClick={action.onClick}
                className={`px-4 py-2.5 text-sm flex items-center justify-center gap-2 transition ${
                  effectiveChrome === 'apple' ? 'rounded-xl' : 'rounded-md'
                } ${layout === 'col' ? 'w-full' : ''} ${getButtonStyle(
                  action.variant
                )}`}
              >
                {action.icon}
                {action.label}
              </button>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
