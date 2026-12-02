/** Letters of the Spanish DNI and NIE check, in the order of the remainder of the number divided by 23. */
const controlLetters = "TRWAGMYFPDXBNJZSQVHLCKE";

/** A DNI (8 digits and a letter) or a NIE (X, Y or Z, 7 digits and a letter) with the right check letter. */
export function isPersonalTaxId(value: string): boolean {
  const match = /^([XYZ]?)(\d{7,8})([A-Z])$/.exec(value);
  if (!match) {
    return false;
  }
  const [, prefix, digits, letter] = match;
  if ((prefix === "" && digits.length !== 8) || (prefix !== "" && digits.length !== 7)) {
    return false;
  }
  const number = Number(`${prefix === "" ? "" : "XYZ".indexOf(prefix)}${digits}`);
  return controlLetters[number % 23] === letter;
}
