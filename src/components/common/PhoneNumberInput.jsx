import { useEffect, useMemo, useRef, useState } from "react";
import { ChevronDown, Search } from "lucide-react";
import { DEFAULT_PHONE_COUNTRY, getCountryFlag, getCountryForDialCode, PHONE_COUNTRIES } from "../../common/phoneCountries.js";
import "./PhoneNumberInput.css";

const codeValue = (value) => `+${String(value || "").replace(/\D/g, "")}`;

function CountryFlag({ country }) {
  if (country.iso === "IN") {
    return (
      <svg className="phone-number-input__india-flag" viewBox="0 0 24 16" role="img" aria-label="India flag">
        <rect width="24" height="5.34" fill="#FF9933" />
        <rect y="5.33" width="24" height="5.34" fill="#FFFFFF" />
        <rect y="10.66" width="24" height="5.34" fill="#138808" />
        <circle cx="12" cy="8" r="2.05" fill="none" stroke="#000080" strokeWidth="0.42" />
        <circle cx="12" cy="8" r="0.32" fill="#000080" />
        <path d="M12 6.04v3.92M10.04 8h3.92m-3.34-1.38 2.76 2.76m0-2.76-2.76 2.76" stroke="#000080" strokeWidth="0.24" />
      </svg>
    );
  }
  return <>{getCountryFlag(country.iso)}</>;
}

function splitLegacyValue(value, selectedCode) {
  const raw = String(value || "").trim();
  if (!raw.startsWith("+")) return { digits: raw.replace(/\D/g, ""), country: null };
  const allDigits = raw.replace(/\D/g, "");
  const candidates = [...PHONE_COUNTRIES].sort((a, b) => b.dialCode.length - a.dialCode.length);
  const matched = candidates.find((country) => allDigits.startsWith(country.dialCode));
  if (!matched) return { digits: allDigits, country: null };
  const selectedDigits = String(selectedCode || "").replace(/\D/g, "");
  const actual = selectedDigits && allDigits.startsWith(selectedDigits)
    ? PHONE_COUNTRIES.find((country) => country.dialCode === selectedDigits) || matched
    : matched;
  return { digits: allDigits.slice(actual.dialCode.length), country: actual };
}

export default function PhoneNumberInput({
  id,
  value = "",
  countryCode,
  onValueChange,
  onCountryCodeChange,
  required = false,
  disabled = false,
  autoComplete = "tel-national",
  maxLength = 15,
  placeholder = "Enter your mobile number",
  ariaLabel = "Phone number",
  className = "",
}) {
  const rootRef = useRef(null);
  const searchRef = useRef(null);
  const [open, setOpen] = useState(false);
  const [search, setSearch] = useState("");
  const [selectedIso, setSelectedIso] = useState("");
  const currentCode = String(countryCode || `+${DEFAULT_PHONE_COUNTRY.dialCode}`);
  const parsed = useMemo(() => splitLegacyValue(value, countryCode), [value, countryCode]);
  const selectedCountry = PHONE_COUNTRIES.find((country) => country.iso === selectedIso && `+${country.dialCode}` === currentCode)
    || (countryCode ? getCountryForDialCode(currentCode) || parsed.country : parsed.country)
    || DEFAULT_PHONE_COUNTRY;
  const filteredCountries = useMemo(() => {
    const term = search.trim().toLowerCase();
    if (!term) return PHONE_COUNTRIES;
    return PHONE_COUNTRIES.filter(({ name, iso, dialCode }) =>
      name.toLowerCase().includes(term) || iso.toLowerCase().includes(term) || `+${dialCode}`.includes(term)
    );
  }, [search]);

  useEffect(() => {
    const raw = String(value || "");
    if (raw && parsed.digits !== raw.replace(/\D/g, "")) onValueChange?.(parsed.digits);
    if (raw.trim().startsWith("+") && parsed.country) {
      const detectedCode = `+${parsed.country.dialCode}`;
      if (detectedCode !== currentCode) onCountryCodeChange?.(detectedCode);
    }
  }, [currentCode, onCountryCodeChange, onValueChange, parsed.country, parsed.digits, value]);

  useEffect(() => {
    if (!open) return undefined;
    const close = (event) => {
      if (!rootRef.current?.contains(event.target)) setOpen(false);
      if (event.key === "Escape") setOpen(false);
    };
    document.addEventListener("pointerdown", close);
    document.addEventListener("keydown", close);
    searchRef.current?.focus();
    return () => {
      document.removeEventListener("pointerdown", close);
      document.removeEventListener("keydown", close);
    };
  }, [open]);

  const chooseCountry = (country) => {
    setSelectedIso(country.iso);
    onCountryCodeChange?.(`+${country.dialCode}`);
    onValueChange?.(parsed.digits);
    setOpen(false);
    setSearch("");
  };

  return (
    <div className={`phone-number-input ${className}`.trim()} ref={rootRef}>
      <div className="phone-number-input__control">
        <button
          type="button"
          className="phone-number-input__country-button"
          onClick={() => setOpen((previous) => !previous)}
          aria-label={`Country calling code ${selectedCountry.name} +${selectedCountry.dialCode}`}
          aria-expanded={open}
          aria-haspopup="listbox"
          disabled={disabled}
        >
          <span className="phone-number-input__flag" aria-hidden="true"><CountryFlag country={selectedCountry} /></span>
          <span>+{selectedCountry.dialCode}</span>
          <ChevronDown size={16} aria-hidden="true" />
        </button>
        <input
          id={id}
          type="tel"
          inputMode="numeric"
          pattern="[0-9]*"
          autoComplete={autoComplete}
          maxLength={maxLength}
          value={parsed.digits.slice(0, maxLength)}
          onChange={(event) => onValueChange?.(event.target.value.replace(/\D/g, "").slice(0, maxLength))}
          placeholder={placeholder}
          aria-label={ariaLabel}
          required={required}
          disabled={disabled}
        />
      </div>
      {open && (
        <div className="phone-number-input__popover">
          <label className="phone-number-input__search">
            <Search size={16} aria-hidden="true" />
            <input
              ref={searchRef}
              type="search"
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              placeholder="Search country or code"
              aria-label="Search country or calling code"
            />
          </label>
          <div className="phone-number-input__country-list" role="listbox" aria-label="Countries">
            {filteredCountries.length ? filteredCountries.map((country) => (
              <button
                key={country.iso}
                type="button"
                role="option"
                aria-selected={country.iso === selectedCountry.iso}
                className="phone-number-input__country-option"
                onClick={() => chooseCountry(country)}
              >
                <span className="phone-number-input__option-flag" aria-hidden="true"><CountryFlag country={country} /></span>
                <span className="phone-number-input__iso">{country.iso}</span>
                <span className="phone-number-input__country-name">{country.name}</span>
                <span className="phone-number-input__dial-code">+{country.dialCode}</span>
              </button>
            )) : <p className="phone-number-input__empty">No country found</p>}
          </div>
        </div>
      )}
    </div>
  );
}
