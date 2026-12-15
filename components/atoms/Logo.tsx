// Huruf T: palang panjang (tautan panjang) bertemu batang pendek, dengan titik klik berpendar di ujungnya.
export default function Logo({ size = 22 }: { size?: number }) {
  return (
    <>
      <svg width={size} height={size} viewBox="0 0 32 32" aria-hidden>
        <rect width="32" height="32" rx="8" fill="#5e6ad2" />
        <rect x=".5" y=".5" width="31" height="31" rx="7.5" fill="none" stroke="#fff" strokeOpacity=".18" />
        <rect x="7" y="8" width="18" height="4.5" rx="2.25" fill="#fff" />
        <rect x="13.75" y="8" width="4.5" height="11" rx="2.25" fill="#fff" />
        <circle cx="16" cy="24.5" r="4.6" fill="none" stroke="#fff" strokeOpacity=".3" />
        <circle cx="16" cy="24.5" r="2.2" fill="#fff" fillOpacity=".7" />
      </svg>
      Tautik
    </>
  );
}
