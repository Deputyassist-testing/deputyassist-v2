/**
 * Passport number, any country: 6 to 9 letters or digits, no spaces or
 * symbols. This is the same loose rule the iFAMS mock uses. There is no
 * checksum, because formats differ by country.
 *
 * Singapore passports are E or K, 7 digits, 1 letter (for example K1234567A),
 * and older ones reuse the holder's NRIC number; both fit this rule. We do
 * not enforce the Singapore format because a person may hold a foreign passport.
 */
export function isValidPassport(value: string): boolean {
	return /^[A-Z0-9]{6,9}$/.test(value.trim().toUpperCase());
}
