export const duneSeven = "M12 7H100L92 29C62 41 45 66 40 93H5C20 57 43 42 62 30H2Z M53 93C57 74 71 54 90 44Q68 71 100 93";

type LogoProps = { size?: number; className?: string };

export default function Logo({ size = 32, className = "mark" }: LogoProps) {
  return (
    <svg className={className} width={size} height={size} viewBox="0 0 100 100" aria-hidden="true">
      <path d={duneSeven} fill="currentColor" />
    </svg>
  );
}

export function Wordmark({ size = 39, className }: LogoProps) {
  return (
    <svg className={className} width={size * 5.18} height={size} viewBox="0 0 518 100" role="img" aria-label="Dhafra7">
      <path d={duneSeven} fill="var(--sun)" />
      <g fill="currentColor" fillRule="evenodd" transform="translate(114 20.5) scale(0.59) matrix(1 0 -0.17 1 17 0)">
        <path d="M0 0H40C71 0 85 13 85 47V53C85 86 71 100 40 100H0ZM29 24V76H39C51 76 55 71 55 54V46C55 29 51 24 39 24Z" />
        <path transform="translate(94 0)" d="M0 0H29V37H53V0H82V100H53V62H29V100H0Z" />
        <path transform="translate(182 0)" d="M0 100L30 0H70L99 100H69L65 83H33L29 100ZM39 61H60L50 22Z" />
        <path transform="translate(287 0)" d="M0 0H72L68 24H29V41H65V65H29V100H0Z" />
        <path transform="translate(366 0)" d="M0 0H45Q82 0 82 33Q82 56 64 64L85 100H53L35 69H29V100H0ZM29 23V47H40Q53 47 53 35Q53 23 40 23Z" />
        <path transform="translate(457 0)" d="M0 100L30 0H70L99 100H69L65 83H33L29 100ZM39 61H60L50 22Z" />
      </g>
      <path fill="var(--sun)" transform="translate(441 8.5) scale(0.71) matrix(1 0 -0.17 1 17 0)" d="M5 0H83L81 23Q45 54 40 100H6Q14 54 49 25H0Z" />
    </svg>
  );
}
