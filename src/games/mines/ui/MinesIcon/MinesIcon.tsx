export function MinesIcon() {
  return (
    <span className="grid grid-cols-2 gap-1" aria-hidden>
      <span className="flex size-5 items-center justify-center rounded-sm bg-mn-open text-xs font-bold text-mn-n1">
        1
      </span>
      <span className="flex size-5 items-center justify-center rounded-sm bg-mn-hidden">
        <svg
          viewBox="0 0 24 24"
          className="size-[12.5px] fill-none stroke-mn-flag stroke-[1.8]"
          strokeLinecap="round"
          strokeLinejoin="round"
        >
          <path d="M5 21V4M5 4h11l-2 4 2 4H5" />
        </svg>
      </span>
      <span className="flex size-5 items-center justify-center rounded-sm bg-mn-open text-xs font-bold text-mn-n2">
        2
      </span>
      <span className="size-5 rounded-sm bg-mn-hidden" />
    </span>
  )
}
