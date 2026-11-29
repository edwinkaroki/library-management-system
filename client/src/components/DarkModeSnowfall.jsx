import { useTheme } from '../context/ThemeContext.jsx';

const flakes = Array.from({ length: 20 }, (_, index) => ({
  left: `${(index * 47 + 11) % 100}%`,
  delay: `${(index % 10) * -1.7}s`,
  duration: `${13 + (index % 7) * 2}s`,
  size: `${9 + (index % 4) * 3}px`,
  drift: `${((index % 5) - 2) * 22}px`,
}));

export default function DarkModeSnowfall() {
  const { isDark } = useTheme();
  if (!isDark) return null;

  return <div className="dark-mode-snowfall" aria-hidden="true">
    {flakes.map((flake, index) => <span key={index} style={{
      left: flake.left,
      animationDelay: flake.delay,
      animationDuration: flake.duration,
      fontSize: flake.size,
      '--snow-drift': flake.drift,
    }}>❄</span>)}
  </div>;
}
