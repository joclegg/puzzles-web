export function SolitaireIcon() {
  return (
    <span
      className="relative block size-11 text-[0.6rem] leading-none font-bold"
      aria-hidden
    >
      <span className="absolute top-0.5 left-0.5 h-[38px] w-[27px] rounded-sm border border-sol-card-edge bg-sol-card-face text-sol-black-suit">
        <span className="absolute top-px left-[3px]">K</span>
        <span className="absolute inset-0 flex items-center justify-center pt-[6px] text-[0.92rem] font-normal">
          ♠
        </span>
      </span>
      <span className="absolute top-[5px] left-4 h-[38px] w-[27px] rounded-sm border border-sol-card-edge bg-sol-card-face text-sol-red-suit">
        <span className="absolute top-px left-[3px]">A</span>
        <span className="absolute inset-0 flex items-center justify-center pt-[6px] text-[0.92rem] font-normal">
          ♥
        </span>
      </span>
    </span>
  )
}
