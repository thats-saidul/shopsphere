// Normal input
export const inputClass =
  "w-full border border-line rounded-lg px-3 py-2.5 outline-none focus:border-primary focus:ring-2 focus:ring-primary/30 disabled:opacity-60 disabled:cursor-not-allowed";

// The same input with a red border (used when the field has an error).
// It is a whole separate string, because mixing border-line and border-danger
// in one element does not decide which one wins.
export const inputErrorClass =
  "w-full border border-danger rounded-lg px-3 py-2.5 outline-none focus:border-danger focus:ring-2 focus:ring-danger/30 disabled:opacity-60 disabled:cursor-not-allowed";