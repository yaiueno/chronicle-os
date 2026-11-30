import { Maximize2, Minimize2, Minus, X } from 'lucide-react';
import { useRef } from 'react';
import type { ReactNode } from 'react';
import type { LayoutMode, WindowId } from '../types/world';

export interface FloatingRect {
  x: number;
  y: number;
  w: number;
  h: number;
  z: number;
  maximized: boolean;
  minimized: boolean;
}

interface OSWindowProps {
  id: WindowId;
  title: string;
  subtitle?: string;
  icon: ReactNode;
  badgeText?: string;
  headerAction?: ReactNode;
  layoutMode: LayoutMode;
  isActive: boolean;
  rect?: FloatingRect;
  className?: string;
  children: ReactNode;
  onFocus: (id: WindowId) => void;
  onMove?: (id: WindowId, x: number, y: number) => void;
  onToggleMaximize?: (id: WindowId) => void;
  onMinimize?: (id: WindowId) => void;
  onClose?: (id: WindowId) => void;
}

export function OSWindow({
  id,
  title,
  subtitle,
  icon,
  badgeText,
  headerAction,
  layoutMode,
  isActive,
  rect,
  className = '',
  children,
  onFocus,
  onMove,
  onToggleMaximize,
  onMinimize,
  onClose,
}: OSWindowProps) {
  const dragRef = useRef<{
    startX: number;
    startY: number;
    origX: number;
    origY: number;
  } | null>(null);

  const handlePointerDownHeader = (e: React.PointerEvent<HTMLDivElement>) => {
    onFocus(id);
    if (layoutMode !== 'floating' || !rect || rect.maximized || !onMove) return;
    if ((e.target as HTMLElement).closest('button')) return;

    e.currentTarget.setPointerCapture(e.pointerId);
    dragRef.current = {
      startX: e.clientX,
      startY: e.clientY,
      origX: rect.x,
      origY: rect.y,
    };
  };

  const handlePointerMoveHeader = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!dragRef.current || !onMove) return;
    const dx = e.clientX - dragRef.current.startX;
    const dy = e.clientY - dragRef.current.startY;
    onMove(id, Math.max(0, dragRef.current.origX + dx), Math.max(0, dragRef.current.origY + dy));
  };

  const handlePointerUpHeader = () => {
    dragRef.current = null;
  };

  const floatingStyle =
    layoutMode === 'floating' && rect
      ? rect.maximized
        ? {
            position: 'absolute' as const,
            inset: '8px',
            zIndex: rect.z + 20,
          }
        : {
            position: 'absolute' as const,
            left: `${rect.x}px`,
            top: `${rect.y}px`,
            width: `${rect.w}px`,
            height: `${rect.h}px`,
            zIndex: rect.z,
          }
      : undefined;

  return (
    <section
      onMouseDown={() => onFocus(id)}
      style={{
        ...floatingStyle,
        backgroundColor: 'var(--bg-surface)',
        borderColor: isActive ? 'var(--accent-primary)' : 'var(--border-subtle)',
        boxShadow: layoutMode === 'floating' ? 'var(--shadow-window)' : undefined,
      }}
      className={`flex flex-col rounded-md border overflow-hidden min-h-0 ${className}`}
    >
      {/* Window Chrome Header */}
      <div
        onPointerDown={handlePointerDownHeader}
        onPointerMove={handlePointerMoveHeader}
        onPointerUp={handlePointerUpHeader}
        className={`h-9 shrink-0 flex items-center justify-between gap-2 px-3 border-b select-none ${
          layoutMode === 'floating' && !rect?.maximized ? 'cursor-grab active:cursor-grabbing' : ''
        }`}
        style={{
          backgroundColor: isActive ? 'var(--bg-chrome)' : 'var(--bg-subtle)',
          color: isActive ? 'var(--ink-on-chrome)' : 'var(--ink-primary)',
          borderColor: 'var(--border-subtle)',
        }}
      >
        <div className="flex items-center gap-2 min-w-0">
          <span className="shrink-0 opacity-85">{icon}</span>
          <h2 className="text-xs font-semibold truncate m-0">{title}</h2>
          {subtitle && (
            <span
              className="text-[11px] truncate hidden sm:inline"
              style={{
                color: isActive ? 'var(--ink-on-chrome-muted)' : 'var(--ink-muted)',
              }}
            >
              {subtitle}
            </span>
          )}
        </div>

        <div className="flex items-center gap-1.5 shrink-0">
          {headerAction}
          {badgeText && (
            <span
              className="px-1.5 py-0.5 rounded text-[10px] font-mono-tabular font-medium"
              style={{
                backgroundColor: isActive
                  ? 'rgba(255,255,255,0.14)'
                  : 'var(--accent-primary-soft)',
                color: isActive ? '#FFFFFF' : 'var(--accent-primary)',
              }}
            >
              {badgeText}
            </span>
          )}

          {layoutMode === 'floating' && (
            <div className="flex items-center gap-0.5 ml-1">
              {onMinimize && (
                <button
                  type="button"
                  onClick={() => onMinimize(id)}
                  aria-label="Minimize window"
                  className="p-1 rounded hover:bg-black/15 cursor-pointer"
                >
                  <Minus className="w-3 h-3" />
                </button>
              )}
              {onToggleMaximize && (
                <button
                  type="button"
                  onClick={() => onToggleMaximize(id)}
                  aria-label="Maximize window"
                  className="p-1 rounded hover:bg-black/15 cursor-pointer"
                >
                  {rect?.maximized ? (
                    <Minimize2 className="w-3 h-3" />
                  ) : (
                    <Maximize2 className="w-3 h-3" />
                  )}
                </button>
              )}
              {onClose && (
                <button
                  type="button"
                  onClick={() => onClose(id)}
                  aria-label="Close window"
                  className="p-1 rounded hover:bg-black/15 cursor-pointer"
                >
                  <X className="w-3 h-3" />
                </button>
              )}
            </div>
          )}
        </div>
      </div>

      {/* Window Content */}
      <div className="flex-1 min-h-0 overflow-hidden flex flex-col">{children}</div>
    </section>
  );
}
