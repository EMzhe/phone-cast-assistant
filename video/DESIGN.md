# Design Spec — 投屏助手 Demo Video

## Style
Technical / Dark canvas. Clean, precise, and modern.

## Colors
| Role | Hex |
|------|-----|
| Background | #0D1117 |
| Surface | #161B22 |
| Border | #30363D |
| Primary (Blue) | #58A6FF |
| Success (Green) | #3FB950 |
| Error (Red) | #F85149 |
| Text | #E6EDF3 |
| Text Secondary | #8B949E |

## Typography
- **Headlines**: Inter, 800 weight, #E6EDF3
- **Body**: Inter, 400 weight, #8B949E
- **Code/Data**: JetBrains Mono, 500 weight, #58A6FF

## Motion
- Easing: expo.out for entrances, power2.in for exits
- Duration: 0.5-0.7s entrances, 0.3-0.4s exits
- Stagger: 100-150ms between elements
- First animation offset: 0.2s

## What NOT to Do
- No gradients on dark backgrounds (banding)
- No neon glows or bokeh effects
- No emoji in compositions (use SVG icons)
- No fonts under 20px for rendered video
