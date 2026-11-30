import React from 'react'

interface BrandLogoProps {
  size?: number
}

export const BrandLogo: React.FC<BrandLogoProps> = ({ size = 20 }) => {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 64 64"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      style={{ flexShrink: 0, display: 'block' }}
    >
      <rect x="3" y="3" width="58" height="58" rx="14" fill="#101216" stroke="#22252D" strokeWidth="1.5" />
      <path
        d="M36.5 14.2C26.4 15.1 18.6 23.6 18.6 33.8C18.6 44.6 27.4 53.3 38.2 53.3C43.7 53.3 48.7 51.0 52.2 47.3C49.9 48.2 47.4 48.7 44.8 48.7C34.8 48.7 26.7 40.6 26.7 30.6C26.7 23.3 30.9 17.1 36.5 14.2Z"
        fill="#FFFFFF"
      />
    </svg>
  )
}
