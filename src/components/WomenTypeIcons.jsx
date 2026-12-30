import React from 'react';

export const WOMEN_EDIT_TYPES = [
  { id: 'all', en: 'All Women', bn: 'সব পোশাক', badgeEn: '' },
  { id: 'Hand embroidery', en: 'Hand Embroidery', bn: 'হাতের কাজ', badgeEn: 'Signature', badgeBn: 'সিগনেচার' },
  { id: 'Three piece', en: 'Three Piece', bn: 'থ্রি-পিস' },
  { id: 'Saree', en: 'Saree', bn: 'শাড়ি' },
  { id: 'Co-ords', en: 'Co-ords', bn: 'কো-অর্ডস' },
  { id: 'Shrug set', en: 'Shrug Sets', bn: 'শ্রাগ সেট' },
  { id: 'Kurti', en: 'Kurti', bn: 'কুর্তি' },
  { id: 'Tops', en: 'Tops', bn: 'টপস' },
  { id: 'Midi & frock', en: 'Midi & Frock', bn: 'মিডি ও ফ্রক' },
  { id: 'Kaftan', en: 'Kaftan', bn: 'কাফতান' },
  { id: 'Pant', en: 'Pants', bn: 'প্যান্ট' },
  { id: 'Unstitched', en: 'Unstitched', bn: 'আনস্টিচড', badgeEn: 'Any Size', badgeBn: 'যেকোনো সাইজ' },
];

export function WomenTypeIcon({ id, className = 'w-6 h-6' }) {
  const props = {
    viewBox: '0 0 24 24',
    fill: 'none',
    stroke: 'currentColor',
    strokeWidth: '1.5',
    strokeLinecap: 'round',
    strokeLinejoin: 'round',
    className,
    'aria-hidden': 'true',
  };

  switch (id) {
    case 'all':
      return (
        <svg {...props}>
          <rect x="3.5" y="3.5" width="6.5" height="6.5" rx="1.5" />
          <rect x="14" y="3.5" width="6.5" height="6.5" rx="1.5" />
          <rect x="3.5" y="14" width="6.5" height="6.5" rx="1.5" />
          <rect x="14" y="14" width="6.5" height="6.5" rx="1.5" />
        </svg>
      );
    case 'Hand embroidery':
      return (
        <svg {...props}>
          <path d="M4 20 17.5 6.5" />
          <ellipse cx="18.8" cy="5.2" rx="1.1" ry="1.9" transform="rotate(45 18.8 5.2)" />
          <path d="M18 6c2 3 1 6-2 7s-5 3-3 6" />
          <circle cx="8" cy="9" r="1.2" />
          <path d="M8 6.2v1.5M8 10.3v1.5M5.2 9h1.5M9.3 9h1.5" />
        </svg>
      );
    case 'Three piece':
      return (
        <svg {...props}>
          <path d="M9 3l3 2 3-2 4 3-2 3-2-1v13H9V8L7 9 5 6z" />
          <path d="M9 8.5c2.2 2.2 4.5 5.5 6 11.5" />
        </svg>
      );
    case 'Saree':
      return (
        <svg {...props}>
          <path d="M7.5 21 9 9l3-5 3 5 1.5 12z" />
          <path d="M10.5 14v7M12 13v8M13.5 14v7" />
          <path d="M12 4c3 1.5 5.5 4.5 6 9" />
        </svg>
      );
    case 'Co-ords':
      return (
        <svg {...props}>
          <path d="M9 2.5l3 1.5 3-1.5 3.5 2.5-1.5 2-1.5-.8V11H8.5V6.2L7 7 5.5 5z" />
          <path d="M8.5 13h7l1 8.5h-3L12 16l-1.5 5.5h-3z" />
        </svg>
      );
    case 'Shrug set':
      return (
        <svg {...props}>
          <path d="M9.5 3 5 5l-1 6 3 .8V21h3.5V6" />
          <path d="M14.5 3 19 5l1 6-3 .8V21h-3.5V6" />
          <path d="M10.5 6c.5 1 2.5 1 3 0" />
        </svg>
      );
    case 'Kurti':
      return (
        <svg {...props}>
          <path d="M9 3l3 2 3-2 4 3-2 3-2-1v13H9V8L7 9 5 6z" />
          <path d="M12 5v4M9 17.5h6" />
        </svg>
      );
    case 'Tops':
      return (
        <svg {...props}>
          <path d="M9 4l3 2 3-2 4 3-2 3-2-1v8.5H9V9L7 10 5 7z" />
          <path d="M12 6v2.5" />
        </svg>
      );
    case 'Midi & frock':
      return (
        <svg {...props}>
          <path d="M9.5 3.5 12 5l2.5-1.5 2 2.5-1.5 3L18.5 20h-13L9 9 7.5 6z" />
          <path d="M9 9.5h6" />
        </svg>
      );
    case 'Kaftan':
      return (
        <svg {...props}>
          <path d="M9 3h6l7 6-3 2.5-3-2V21H8V9.5l-3 2L2 9z" />
          <path d="M12 3v4" />
        </svg>
      );
    case 'Pant':
      return (
        <svg {...props}>
          <path d="M7 3h10l1.2 18H14l-2-11-2 11H5.8z" />
          <path d="M7 6.5h10" />
        </svg>
      );
    case 'Unstitched':
      return (
        <svg {...props}>
          <circle cx="6.5" cy="17.5" r="2.5" />
          <circle cx="17.5" cy="17.5" r="2.5" />
          <path d="M8.3 15.7 18 4M15.7 15.7 6 4" />
        </svg>
      );
    default:
      return null;
  }
}
