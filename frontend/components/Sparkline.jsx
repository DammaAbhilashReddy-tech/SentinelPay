import React from "react";

export function Sparkline({ values, color = "#4373df", filled = true }) {
  const width = 420;
  const height = 114;
  const max = Math.max(...values);
  const min = Math.min(...values);
  const points = values.map((value, index) => {
    const x = (index / (values.length - 1)) * width;
    const y = height - 8 - ((value - min) / (max - min || 1)) * (height - 18);
    return `${x},${y}`;
  }).join(" ");
  const area = `0,${height} ${points} ${width},${height}`;
  return (
    <svg className="sparkline" viewBox={`0 0 ${width} ${height}`} preserveAspectRatio="none" role="img" aria-label="Risk screening activity trend chart">
      <defs><linearGradient id="trend-fill" x1="0" x2="0" y1="0" y2="1"><stop offset="0%" stopColor={color} stopOpacity=".18" /><stop offset="100%" stopColor={color} stopOpacity="0" /></linearGradient></defs>
      {[25, 55, 85].map((y) => <line key={y} x1="0" x2={width} y1={y} y2={y} className="chart-gridline" />)}
      {filled && <polygon points={area} fill="url(#trend-fill)" />}
      <polyline points={points} fill="none" stroke={color} strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" vectorEffect="non-scaling-stroke" />
      {values.map((value, index) => index === values.length - 1 && <circle key={index} cx={(index / (values.length - 1)) * width} cy={height - 8 - ((value - min) / (max - min || 1)) * (height - 18)} r="4" fill="#fff" stroke={color} strokeWidth="2" vectorEffect="non-scaling-stroke" />)}
    </svg>
  );
}
