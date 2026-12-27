"use client";

import type { ComponentProps, SyntheticEvent } from "react";

import { amountText, emptyAmount, parseAmount } from "@/lib/money";

type PriceInputProps = Omit<ComponentProps<"input">, "defaultValue" | "value" | "type"> & { amount?: number | null };

/** Text field that starts as ",00" with the caret in front, so only the lira part has to be typed. */
export function PriceInput({ amount, ...props }: PriceInputProps) {
  const caretToStart = (event: SyntheticEvent<HTMLInputElement>) => {
    const input = event.currentTarget;
    if (input.value === emptyAmount) requestAnimationFrame(() => input.setSelectionRange(0, 0));
  };
  return (
    <input
      autoComplete="off"
      inputMode="decimal"
      maxLength={12}
      {...props}
      defaultValue={amountText(amount)}
      onBlur={(event) => {
        const minor = parseAmount(event.currentTarget.value);
        if (minor === null || !Number.isNaN(minor)) event.currentTarget.value = amountText(minor);
      }}
      onClick={caretToStart}
      onFocus={caretToStart}
      type="text"
    />
  );
}
