import React from 'react';

interface TableProps {
  children: React.ReactNode;
  className?: string;
}

export function Table({ children, className = '' }: TableProps) {
  return (
    <div className={`relative w-full overflow-auto ${className}`}>
      <table className="w-full caption-bottom text-sm">{children}</table>
    </div>
  );
}

export function TableHeader({ children, className = '' }: TableProps) {
  return <thead className={`[&_tr]:border-b ${className}`}>{children}</thead>;
}

export function TableBody({ children, className = '' }: TableProps) {
  return <tbody className={`[&_tr:last-child]:border-0 ${className}`}>{children}</tbody>;
}

export function TableRow({ children, className = '' }: TableProps) {
  return <tr className={`border-b transition-colors hover:bg-zinc-50/50 data-[state=selected]:bg-zinc-100 dark:hover:bg-zinc-800/50 dark:data-[state=selected]:bg-zinc-800 ${className}`}>{children}</tr>;
}

export function TableHead({ children, className = '' }: TableProps) {
  return <th className={`h-12 px-4 text-left align-middle font-medium text-zinc-500 dark:text-zinc-400 ${className}`}>{children}</th>;
}

export function TableCell({ children, className = '' }: TableProps) {
  return <td className={`p-4 align-middle ${className}`}>{children}</td>;
}
