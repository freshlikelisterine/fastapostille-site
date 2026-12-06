// a chevron that grows a shaft on hover: › becomes →. styles in globals.css (.arrow)
export function Arrow({ back = false }: { back?: boolean }) {
  return (
    <svg className={`arrow${back ? " arrow-back" : ""}`} viewBox="0 0 16 16" aria-hidden="true">
      <path className="arrow-line" d="M2.5 8h10" />
      <path className="arrow-head" d="M8.5 3.5 13 8l-4.5 4.5" />
    </svg>
  );
}
