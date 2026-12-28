const tintColorLight = '#2f95dc';
const tintColorDark = '#fff';

export default {
  light: {
    text: '#000',
    subtitle: '#666',
    background: '#fff',
    upperButtonGradient: '#93A7B1',
    lowerButtonGradient: '#BACAC1',
    midButtonGradient: '#9DB0B5',
    correct: '#92A56E',
    correctText: '#5F7340', // Darker green, readable as text on white
    incorrect: '#9D491B',
    button: "#A8BABA",
    tint: tintColorLight,
    tabIconDefault: '#fff',
    tabIconSelected: tintColorLight,
    backgroundGrey: '#e0e0e0',
    darkBackground: '#4C595B',
  },
  dark: {
    text: '#fff',
    background: '#000',
    button: "#A8BABA",
    tint: tintColorDark,
    tabIconDefault: '#fff',
    tabIconSelected: tintColorLight,
  },
};
