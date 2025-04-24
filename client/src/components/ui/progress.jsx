import React from "react";

export const Progress = ({ value, max, className = "" }) => {
  const percentage = (value / max) * 100;
  return (
    <div className={`w-full bg-gray-200 rounded ${className}`}>
      <div style={{ width: `${percentage}%` }} className="bg-blue-500 h-2 rounded"></div>
    </div>
  );
};

export default Progress;
