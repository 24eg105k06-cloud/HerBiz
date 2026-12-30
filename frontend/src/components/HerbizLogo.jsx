export default function HerbizLogo({ light = false, size = 36 }) {
  return (
    <span className="d-inline-flex align-items-center gap-2 text-decoration-none">
      <svg
        width={size}
        height={size}
        viewBox="0 0 48 48"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        aria-hidden="true"
      >
        <rect
          width="48"
          height="48"
          rx="14"
          fill={light ? '#F8F5EC' : '#145C46'}
        />
        <path
          d="M24 35C24 35 12 28.5 12 19.2C12 14.2 16 11 20 12.2C22 12.8 23.4 14.3 24 16C24.6 14.3 26 12.8 28 12.2C32 11 36 14.2 36 19.2C36 28.5 24 35 24 35Z"
          fill={light ? '#145C46' : '#F8F5EC'}
          fillOpacity="0.16"
          stroke={light ? '#145C46' : '#F8F5EC'}
          strokeWidth="2.4"
          strokeLinejoin="round"
        />
        <path
          d="M24 32V17"
          stroke="#C89D3C"
          strokeWidth="2.6"
          strokeLinecap="round"
        />
        <path
          d="M24 23C24 20 27.5 18 30.5 18.5C30 22 27.5 24 24 23Z"
          fill="#C89D3C"
        />
        <path
          d="M24 26.5C24 23.5 20.5 21.5 17.5 22C18 25.5 20.5 27.5 24 26.5Z"
          fill="#C89D3C"
        />
      </svg>
      <span className="d-flex flex-column lh-1">
        <span
          className="font-heading fw-bold"
          style={{
            fontSize: '1.22rem',
            letterSpacing: '0.03em',
            color: light ? '#FFFFFF' : '#145C46',
          }}
        >
          HER<span style={{ color: '#C89D3C' }}>BIZ</span>
        </span>
        <span
          style={{
            fontSize: '0.6rem',
            letterSpacing: '0.09em',
            textTransform: 'uppercase',
            color: light ? 'rgba(248,245,236,0.78)' : '#5C6F67',
            fontWeight: 600,
          }}
        >
          Growth Platform
        </span>
      </span>
    </span>
  )
}
