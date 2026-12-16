const digits = '零壹贰叁肆伍陆柒捌玖';
const groupNames = ['', '万', '亿', '万亿'];
function groupText(value: number): string {
  const units = ['仟', '佰', '拾', ''];
  const text = String(value).padStart(4, '0');
  let output = '';
  let zero = false;
  for (let i = 0; i < 4; i++) {
    const digit = Number(text[i]);
    if (digit) {
      if (zero && output) output += '零';
      output += digits[digit] + units[i];
      zero = false;
    } else if (output) zero = true;
  }
  return output;
}
/** Exact decimal input, at most 16 integer digits and two fractional digits. */
export function amountCapital(value: number | string): string {
  const text = String(value);
  if (!/^-?\d{1,16}(\.\d{1,2})?$/.test(text))
    throw new RangeError('Amount must have at most 16 integer digits and two decimal places');
  const negative = text.startsWith('-');
  const [whole, fraction = ''] = text.replace(/^-/, '').split('.');
  let integer = BigInt(whole);
  const groups: number[] = [];
  while (integer > 0n) {
    groups.push(Number(integer % 10000n));
    integer /= 10000n;
  }
  let output = '';
  let zero = false;
  for (let i = groups.length - 1; i >= 0; i--) {
    if (!groups[i]) {
      if (output) zero = true;
      continue;
    }
    if (output && (zero || groups[i] < 1000)) output += '零';
    output += groupText(groups[i]) + groupNames[i];
    zero = false;
  }
  output = (output || '零') + '元';
  const [jiao, fen] = fraction.padEnd(2, '0').split('').map(Number);
  if (!jiao && !fen) output += '整';
  else {
    if (jiao) output += digits[jiao] + '角';
    if (fen) output += (!jiao ? '零' : '') + digits[fen] + '分';
  }
  return (negative && BigInt(whole + fraction.padEnd(2, '0')) > 0n ? '负' : '') + output;
}
