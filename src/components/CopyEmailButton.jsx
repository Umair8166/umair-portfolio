import React, { useState } from 'react';
import { Check, Copy } from 'lucide-react';

export default function CopyEmailButton({
  email = 'umairyounas986@gmail.com',
  label = '',
  variant = 'outline',
  className = '',
}) {
  const [copied, setCopied] = useState(false);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(email);
      setCopied(true);
      setTimeout(() => setCopied(false), 2200);
    } catch {
      window.location.href = `mailto:${email}`;
    }
  };

  const baseStyles =
    variant === 'solid'
      ? 'bg-amberAccent text-[var(--accent-amber-on)] hover:brightness-110 border border-transparent font-semibold'
      : 'bg-elevated text-ink border border-border-subtle hover:border-border-strong hover:bg-surface font-medium';

  return (
    <button
      type="button"
      onClick={handleCopy}
      aria-live="polite"
      className={`inline-flex items-center gap-2 rounded-lg px-4 py-2.5 text-xs transition-colors ${baseStyles} ${className}`}
    >
      {copied ? (
        <>
          <Check className="h-3.5 w-3.5 shrink-0 text-emeraldAccent" aria-hidden="true" />
          <span>Copied {email}</span>
        </>
      ) : (
        <>
          <Copy className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
          <span>{label || email}</span>
        </>
      )}
    </button>
  );
}

