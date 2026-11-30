import {
  useEffect,
  useRef,
  useState,
  type KeyboardEvent as ReactKeyboardEvent,
  type ReactNode,
} from 'react';
import { Icon, type IconName } from './Icon';

// ------------------------------------------------------------------ Modal

interface ModalProps {
  title: ReactNode;
  onClose: () => void;
  children: ReactNode;
  footer?: ReactNode;
  wide?: boolean;
  flush?: boolean;
  headerExtra?: ReactNode;
}

export function Modal({
  title,
  onClose,
  children,
  footer,
  wide,
  flush,
  headerExtra,
}: ModalProps) {
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.stopPropagation();
        onClose();
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [onClose]);

  return (
    <div className="overlay" onMouseDown={(e) => e.target === e.currentTarget && onClose()}>
      <div
        className={`modal${wide ? ' modal--wide' : ''}`}
        role="dialog"
        aria-modal="true"
        onMouseDown={(e) => e.stopPropagation()}
      >
        <div className="modal__head">
          <div className="modal__title">{title}</div>
          {headerExtra}
          <button className="icon-btn" onClick={onClose} title="关闭 (Esc)">
            <Icon name="x" />
          </button>
        </div>
        <div className={`modal__body${flush ? ' modal__body--flush' : ''}`}>{children}</div>
        {footer && <div className="modal__foot">{footer}</div>}
      </div>
    </div>
  );
}

// ------------------------------------------------------------------ Switch

interface SwitchProps {
  checked: boolean;
  onChange: (v: boolean) => void;
  label?: ReactNode;
  id?: string;
}

export function Switch({ checked, onChange, label, id }: SwitchProps) {
  return (
    <label className="switch" htmlFor={id}>
      <input
        id={id}
        type="checkbox"
        checked={checked}
        onChange={(e) => onChange(e.target.checked)}
      />
      <span className="switch__track">
        <span className="switch__thumb" />
      </span>
      {label != null && <span>{label}</span>}
    </label>
  );
}

// ------------------------------------------------------------------ 下拉选择

export interface SelectOption {
  value: string;
  label: string;
}

interface SelectProps {
  value: string;
  onChange: (value: string) => void;
  options: SelectOption[];
  /** 未选择时的灰色提示 */
  placeholder?: string;
  /** 再次点击已选项会清空；用于「可以不选」的变量 */
  clearable?: boolean;
  id?: string;
  autoFocus?: boolean;
  disabled?: boolean;
  /** 紧凑尺寸，用于列表头等窄位置 */
  small?: boolean;
  title?: string;
  ariaLabel?: string;
}

/**
 * 自绘下拉。原生 select 的弹层样式跟随系统，且没法「再点一次取消选择」，
 * 所以这里接管弹层：点击已选项即回到未选择状态。
 */
export function Select({
  value,
  onChange,
  options,
  placeholder = '未选择',
  clearable,
  id,
  autoFocus,
  disabled,
  small,
  title,
  ariaLabel,
}: SelectProps) {
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState(-1);
  const [dropUp, setDropUp] = useState(false);
  const wrapRef = useRef<HTMLDivElement>(null);
  const btnRef = useRef<HTMLButtonElement>(null);
  const menuRef = useRef<HTMLDivElement>(null);

  const currentIndex = options.findIndex((o) => o.value === value);
  const current = currentIndex >= 0 ? options[currentIndex] : null;

  const close = () => {
    setOpen(false);
    setActive(-1);
  };

  const openMenu = () => {
    const rect = btnRef.current?.getBoundingClientRect();
    if (rect) {
      const below = window.innerHeight - rect.bottom;
      setDropUp(below < 200 && rect.top > below);
    }
    setActive(currentIndex >= 0 ? currentIndex : 0);
    setOpen(true);
    requestAnimationFrame(() => {
      menuRef.current
        ?.querySelector<HTMLElement>('.select-option.is-active')
        ?.scrollIntoView({ block: 'nearest' });
    });
  };

  const pick = (opt: SelectOption) => {
    if (clearable && opt.value === value) {
      onChange('');
      close();
      return;
    }
    onChange(opt.value);
    close();
  };

  // 点击外部收起
  useEffect(() => {
    if (!open) return;
    const onDown = (e: MouseEvent) => {
      if (!wrapRef.current?.contains(e.target as Node)) setOpen(false);
    };
    document.addEventListener('mousedown', onDown);
    return () => document.removeEventListener('mousedown', onDown);
  }, [open]);

  const onKeyDown = (e: ReactKeyboardEvent) => {
    if (e.key === 'Escape') {
      if (open) {
        e.preventDefault();
        close();
        btnRef.current?.focus();
      }
      return;
    }
    if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
      e.preventDefault();
      if (!open) {
        openMenu();
        return;
      }
      const step = e.key === 'ArrowDown' ? 1 : -1;
      setActive((i) => Math.min(Math.max(i + step, 0), options.length - 1));
      requestAnimationFrame(() => {
        menuRef.current
          ?.querySelector<HTMLElement>('.select-option.is-active')
          ?.scrollIntoView({ block: 'nearest' });
      });
      return;
    }
    if (open && (e.key === 'Home' || e.key === 'End')) {
      e.preventDefault();
      setActive(e.key === 'Home' ? 0 : options.length - 1);
      return;
    }
    if (open && (e.key === 'Enter' || e.key === ' ')) {
      e.preventDefault();
      const opt = options[active];
      if (opt) pick(opt);
      return;
    }
    if (open && e.key === 'Tab') close();
  };

  return (
    <div
      className={`select-field${small ? ' select-field--sm' : ''}`}
      ref={wrapRef}
      onKeyDown={onKeyDown}
    >
      <button
        type="button"
        id={id}
        ref={btnRef}
        className={`select-btn${small ? ' select-btn--sm' : ''}`}
        disabled={disabled}
        title={title}
        aria-label={ariaLabel}
        aria-haspopup="listbox"
        aria-expanded={open}
        autoFocus={autoFocus}
        onClick={() => (open ? close() : openMenu())}
      >
        <span className={`select-btn__value${current ? '' : ' is-placeholder'}`}>
          {current ? current.label : placeholder}
        </span>
        <Icon name="chevronDown" size={13} className="select-btn__chevron" />
      </button>
      {open && (
        <div
          className={`select-menu${dropUp ? ' select-menu--up' : ''}`}
          role="listbox"
          ref={menuRef}
          tabIndex={-1}
        >
          {options.length === 0 && <div className="select-menu__empty">没有可选项</div>}
          {options.map((opt, i) => {
            const selected = opt.value === value;
            return (
              <button
                type="button"
                key={opt.value}
                role="option"
                tabIndex={-1}
                aria-selected={selected}
                className={
                  'select-option' +
                  (selected ? ' is-selected' : '') +
                  (i === active ? ' is-active' : '')
                }
                title={clearable && selected ? '再次点击取消选择' : undefined}
                onMouseDown={(e) => e.preventDefault()}
                onMouseEnter={() => setActive(i)}
                onClick={() => pick(opt)}
              >
                <span className="select-option__label">{opt.label}</span>
                <Icon name="check" size={13} className="select-option__check" />
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
}

// ------------------------------------------------------------------ 标签输入

interface TagInputProps {
  tags: string[];
  onChange: (tags: string[]) => void;
  placeholder?: string;
}

export function TagInput({ tags, onChange, placeholder = '输入标签后回车' }: TagInputProps) {
  const [draft, setDraft] = useState('');

  const commit = () => {
    const value = draft.trim();
    if (!value) return;
    if (!tags.includes(value)) onChange([...tags, value]);
    setDraft('');
  };

  return (
    <div className="tag-input">
      {tags.map((tag) => (
        <span className="tag-pill" key={tag}>
          {tag}
          <button
            className="icon-btn icon-btn--sm"
            onClick={() => onChange(tags.filter((t) => t !== tag))}
            title="移除标签"
          >
            <Icon name="x" size={11} />
          </button>
        </span>
      ))}
      <input
        value={draft}
        placeholder={tags.length ? '' : placeholder}
        onChange={(e) => setDraft(e.target.value)}
        onKeyDown={(e) => {
          if (e.key === 'Enter' || e.key === ',' || e.key === '，') {
            e.preventDefault();
            commit();
          } else if (e.key === 'Backspace' && !draft && tags.length) {
            onChange(tags.slice(0, -1));
          }
        }}
        onBlur={commit}
      />
    </div>
  );
}

// ------------------------------------------------------------------ 空状态

interface EmptyStateProps {
  icon?: IconName;
  title: string;
  desc?: ReactNode;
  action?: ReactNode;
}

export function EmptyState({ icon = 'inbox', title, desc, action }: EmptyStateProps) {
  return (
    <div className="empty">
      <div className="empty__icon">
        <Icon name={icon} size={20} />
      </div>
      <div className="empty__title">{title}</div>
      {desc && <div className="empty__desc">{desc}</div>}
      {action}
    </div>
  );
}

// ------------------------------------------------------------------ 内联重命名输入

interface InlineEditProps {
  value: string;
  onCommit: (v: string) => void;
  onCancel: () => void;
}

export function InlineEdit({ value, onCommit, onCancel }: InlineEditProps) {
  const [draft, setDraft] = useState(value);
  const ref = useRef<HTMLInputElement>(null);

  useEffect(() => {
    ref.current?.focus();
    ref.current?.select();
  }, []);

  return (
    <input
      ref={ref}
      className="input"
      style={{ height: 26, fontSize: 'var(--fs-base)' }}
      value={draft}
      onChange={(e) => setDraft(e.target.value)}
      onKeyDown={(e) => {
        if (e.key === 'Enter') onCommit(draft.trim() || value);
        if (e.key === 'Escape') onCancel();
      }}
      onBlur={() => onCommit(draft.trim() || value)}
    />
  );
}

// ------------------------------------------------------------------ 确认对话框

interface ConfirmProps {
  title: string;
  message: ReactNode;
  confirmText?: string;
  danger?: boolean;
  onConfirm: () => void;
  onCancel: () => void;
  /** 追加的第三个动作按钮（例如「覆盖导入」） */
  extra?: ReactNode;
}

export function ConfirmDialog({
  title,
  message,
  confirmText = '确认',
  danger,
  onConfirm,
  onCancel,
  extra,
}: ConfirmProps) {
  return (
    <Modal
      title={title}
      onClose={onCancel}
      footer={
        <>
          <button className="btn" onClick={onCancel}>
            取消
          </button>
          {extra}
          <button
            className={danger ? 'btn btn--primary' : 'btn btn--primary'}
            style={danger ? { background: 'var(--danger)', borderColor: 'var(--danger)' } : undefined}
            onClick={onConfirm}
          >
            {confirmText}
          </button>
        </>
      }
    >
      <div style={{ color: 'var(--text-secondary)' }}>{message}</div>
    </Modal>
  );
}
