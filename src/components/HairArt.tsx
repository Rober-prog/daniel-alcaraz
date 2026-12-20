import { useId } from 'react';

// Original tapered hair strokes, inspired by the reference's flowing movement.
// This is an ornament, separate from the salon's supplied monogram.
const locks = [
  'M166 104C384-38 735 55 781 252C711 134 581 92 430 112C311 129 235 151 166 104Z',
  'M115 154C300 87 450 155 591 270C756 404 778 518 729 647C756 457 594 371 389 296C256 248 153 232 115 154Z',
  'M98 303C274 302 535 387 645 515C759 645 704 846 604 959C687 755 630 642 493 544C333 426 181 408 98 303Z',
  'M84 390C213 460 420 513 498 634C578 757 526 922 390 1044C481 864 459 739 357 631C244 535 135 492 84 390Z',
  'M114 501C217 595 300 671 322 776C346 896 276 1010 124 1065C250 876 248 766 193 673C158 613 134 552 114 501Z',
  'M674 131C896 368 858 654 742 835C712 885 675 931 619 966C793 686 786 445 674 131Z',
  'M547 81C755 152 833 285 818 411C780 230 668 140 547 81Z',
  'M164 642C205 820 145 967 31 999C124 898 130 792 111 709C129 701 150 674 164 642Z',
  'M366 136C481 129 613 190 673 266C579 208 462 188 384 195C300 204 237 185 198 157C257 169 313 141 366 136Z',
];

export function HairArt({ label, tone = 'dark' }: { label: string; tone?: 'dark' | 'light' }) {
  const id = `hair-${useId().replace(/:/g, '')}`;
  const light = tone === 'light';
  return (
    <svg
      className="hair-art"
      data-tone={tone}
      viewBox="0 0 900 1100"
      width="900"
      height="1100"
      role="img"
      aria-label={label}
      xmlns="http://www.w3.org/2000/svg"
    >
      <defs>
        <linearGradient id={id} x1="160" y1="70" x2="670" y2="1080" gradientUnits="userSpaceOnUse">
          <stop stopColor={light ? '#806d4d' : '#cbbd98'} stopOpacity=".7" />
          <stop offset=".48" stopColor={light ? '#746446' : '#bdaa7d'} />
          <stop offset="1" stopColor={light ? '#8b7959' : '#bba989'} stopOpacity=".35" />
        </linearGradient>
      </defs>
      <g fill={`url(#${id})`}>
        {locks.map((path) => (
          <path key={path} d={path} />
        ))}
      </g>
      <g fill="none" stroke={`url(#${id})`} strokeWidth="1" strokeLinecap="round">
        <path d="M174 122C385 18 670 104 752 276" />
        <path d="M146 182C317 135 483 267 615 343C733 412 780 532 733 664" />
        <path d="M125 322C327 366 516 459 603 576C695 700 637 852 586 919" />
        <path d="M105 424C230 496 386 554 453 663C516 765 479 916 407 997" />
        <path d="M139 547C246 674 303 811 229 958" />
        <path d="M719 214C845 448 789 727 688 870" />
      </g>
    </svg>
  );
}
