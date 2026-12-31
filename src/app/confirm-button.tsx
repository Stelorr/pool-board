"use client";

export function ConfirmButton({ message, label, children }: { message: string; label: string; children: string }) {
  return (
    <button
      type="submit"
      aria-label={label}
      onClick={(event) => {
        if (!window.confirm(message)) event.preventDefault();
      }}
    >
      {children}
    </button>
  );
}
