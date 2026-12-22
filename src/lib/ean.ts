/** EAN-13. Sample products use the GS1 200-299 range, reserved for in-store codes. */
export function ean13CheckDigit(first12: string): number {
  const sum = [...first12].reduce((total, digit, i) => total + Number(digit) * (i % 2 ? 3 : 1), 0);
  return (10 - (sum % 10)) % 10;
}

export const isEan13 = (code: string) =>
  /^\d{13}$/.test(code) && ean13CheckDigit(code.slice(0, 12)) === Number(code[12]);

export function inStoreEan(sequence: number): string {
  const body = `2${String(sequence).padStart(11, "0")}`;
  return `${body}${ean13CheckDigit(body)}`;
}
