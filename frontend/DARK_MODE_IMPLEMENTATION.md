# Dark Mode Implementation

## Overview

The SpamSafe Analyzer frontend now includes comprehensive dark mode support with automatic theme detection and manual toggle functionality.

## Features

### 🎨 Theme Management

- **Automatic Detection**: Detects system preference on first visit
- **Manual Toggle**: Users can switch between light and dark modes
- **Persistent Storage**: Theme preference is saved in localStorage
- **Smooth Transitions**: All theme changes include smooth color transitions

### 🌙 Dark Mode Styling

- **Complete Coverage**: All components support dark mode
- **Consistent Design**: Maintains visual hierarchy and readability
- **Accessibility**: Proper contrast ratios for all text and UI elements
- **Chart Support**: Charts automatically adapt to dark mode

## Implementation Details

### Theme Context (`src/contexts/ThemeContext.js`)

```javascript
// Theme state management
const [isDarkMode, setIsDarkMode] = useState(() => {
  const saved = localStorage.getItem("darkMode");
  if (saved !== null) {
    return JSON.parse(saved);
  }
  return window.matchMedia("(prefers-color-scheme: dark)").matches;
});
```

### Tailwind Configuration

- Added `darkMode: 'class'` to `tailwind.config.js`
- Extended color palette with dark mode variants
- Custom dark mode utilities for consistent styling

### Component Updates

All major components have been updated with dark mode classes:

#### Layout Component

- Sidebar: `dark:bg-gray-800 dark:border-gray-700`
- Navigation: `dark:text-gray-300 dark:hover:bg-gray-700`
- Theme toggle button with sun/moon icons

#### Authentication Pages

- Background: `dark:bg-gray-900`
- Form inputs: `dark:bg-gray-700 dark:border-gray-600`
- Text: `dark:text-white dark:text-gray-400`

#### Dashboard & Analysis

- Cards: `dark:bg-gray-800 dark:border-gray-700`
- Charts: Automatic dark mode adaptation
- Status indicators: Dark mode color variants

## Usage

### For Users

1. **Automatic**: Theme is automatically set based on system preference
2. **Manual Toggle**: Click the theme toggle button in the sidebar
3. **Persistent**: Your choice is remembered across sessions

### For Developers

#### Adding Dark Mode to New Components

```javascript
import { useTheme } from "../contexts/ThemeContext";

const MyComponent = () => {
  const { isDarkMode } = useTheme();

  return (
    <div className="bg-white dark:bg-gray-800 text-gray-900 dark:text-white">
      {/* Component content */}
    </div>
  );
};
```

#### Dark Mode CSS Classes

```css
/* Backgrounds */
.bg-white dark:bg-gray-800
.bg-gray-50 dark:bg-gray-900

/* Text */
.text-gray-900 dark:text-white
.text-gray-600 dark:text-gray-400

/* Borders */
.border-gray-200 dark:border-gray-700

/* Form Elements */
.border-gray-300 dark:border-gray-600
.bg-gray-700 dark:bg-gray-700
```

#### Chart Dark Mode Support

```javascript
const chartOptions = {
  plugins: {
    legend: {
      labels: {
        color: isDarkMode ? "#d1d5db" : "#374151",
      },
    },
    tooltip: {
      backgroundColor: isDarkMode
        ? "rgba(31, 41, 55, 0.95)"
        : "rgba(0, 0, 0, 0.8)",
    },
  },
};
```

## Color Palette

### Primary Colors

- Light: `#3b82f6` (blue-500)
- Dark: `#60a5fa` (blue-400)

### Background Colors

- Light: `#ffffff` (white)
- Dark: `#1f2937` (gray-800)

### Text Colors

- Primary: `#111827` → `#ffffff`
- Secondary: `#6b7280` → `#9ca3af`
- Muted: `#9ca3af` → `#6b7280`

### Border Colors

- Light: `#e5e7eb` (gray-200)
- Dark: `#374151` (gray-700)

## Accessibility

- **WCAG Compliance**: All color combinations meet AA contrast standards
- **Focus Indicators**: Maintained in both themes
- **Reduced Motion**: Respects user's motion preferences
- **Screen Reader**: Proper ARIA labels and semantic HTML

## Browser Support

- **Modern Browsers**: Full support for CSS custom properties
- **Fallbacks**: Graceful degradation for older browsers
- **System Integration**: Respects OS-level dark mode settings

## Testing

### Manual Testing Checklist

- [ ] Theme toggle works correctly
- [ ] Theme persists across page refreshes
- [ ] All components render properly in both themes
- [ ] Charts adapt to theme changes
- [ ] Form elements are readable in both themes
- [ ] Focus states are visible in both themes
- [ ] System preference detection works

### Automated Testing

```javascript
// Example test for theme context
test("theme toggle changes mode", () => {
  render(
    <ThemeProvider>
      <TestComponent />
    </ThemeProvider>
  );
  const toggle = screen.getByRole("button", { name: /dark mode/i });
  fireEvent.click(toggle);
  expect(document.documentElement).toHaveClass("dark");
});
```

## Future Enhancements

- **Custom Themes**: User-defined color schemes
- **Scheduled Themes**: Automatic switching based on time
- **High Contrast Mode**: Additional accessibility option
- **Theme Presets**: Pre-defined theme variations
