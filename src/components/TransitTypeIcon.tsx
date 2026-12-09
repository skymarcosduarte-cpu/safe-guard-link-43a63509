import React from 'react';
import { Bike, BusFront, Car, Plane } from 'lucide-react';

const iconProps = {
  xmlns: 'http://www.w3.org/2000/svg',
  viewBox: '0 0 24 24',
  fill: 'none',
  stroke: 'currentColor',
  strokeWidth: 2,
  strokeLinecap: 'round',
  strokeLinejoin: 'round',
  'aria-hidden': true,
} as const;

const HelicopterIcon: React.FC<{ className?: string }> = ({ className }) => (
  <svg {...iconProps} className={className}>
    <path d="M3 3h18M12 3v7M5 10h14l-2 4H7l-2-4zM7 14v3a2 2 0 002 2h6a2 2 0 002-2v-3M9 19v2M15 19v2" />
  </svg>
);

const MotorcycleIcon: React.FC<{ className?: string }> = ({ className }) => (
  <svg {...iconProps} className={className}>
    <circle cx="5" cy="17" r="3" />
    <circle cx="19" cy="17" r="3" />
    <path d="M5 17l4-8h4l3 8M9 9L7 5H4M13 9l2-4h3M9 17h6l-3-6H9L5 17M15 5l4 12" />
  </svg>
);

interface TransitTypeIconProps {
  type: string | null | undefined;
  className?: string;
}

export const TransitTypeIcon: React.FC<TransitTypeIconProps> = ({ type, className }) => {
  switch (type) {
    case 'FLIGHT':
      return <Plane className={className} aria-hidden="true" />;
    case 'HELICOPTER':
      return <HelicopterIcon className={className} />;
    case 'BICYCLE':
      return <Bike className={className} aria-hidden="true" />;
    case 'MOTORCYCLE':
      return <MotorcycleIcon className={className} />;
    case 'BUS':
      return <BusFront className={className} aria-hidden="true" />;
    default:
      return <Car className={className} aria-hidden="true" />;
  }
};
