import React from "react";

export const Input = (props) => {
  return (
    <input
      {...props}
      className={`border rounded px-3 py-2 focus:outline-none focus:ring-2 ${props.className || ""}`}
    />
  );
};
