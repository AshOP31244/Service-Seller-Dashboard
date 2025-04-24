import React from "react";

export function DropdownMenu({ children }) {
  return <div className="relative inline-block">{children}</div>;
}

export function DropdownMenuTrigger({ children }) {
  return <div>{children}</div>;
}

export function DropdownMenuContent({ children, align = "end" }) {
  return (
    <div className="absolute right-0 mt-2 w-48 rounded-md bg-white shadow-lg ring-1 ring-black ring-opacity-5">
      {children}
    </div>
  );
}

export function DropdownMenuItem({ children, onClick }) {
  return (
    <div onClick={onClick} className="cursor-pointer px-4 py-2 hover:bg-gray-100">
      {children}
    </div>
  );
}

export function DropdownMenuSeparator() {
  return <div className="my-1 h-px bg-gray-200" />;
}

export function DropdownMenuLabel({ children, className = "" }) {
  return (
    <div className={`px-4 py-2 text-sm text-gray-500 ${className}`}>
      {children}
    </div>
  );
}