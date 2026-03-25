// themes.js
import { DarkTheme, DefaultTheme } from '@react-navigation/native';

export const AppLightTheme = {
    ...DefaultTheme,
    colors: {
        ...DefaultTheme.colors,
        // You can customize colors here to match your Uniwind configuration
        // primary: 'rgb(0, 45, 85)',
        background: 'rgb(242, 242, 242)',
        card: 'rgb(255, 255, 255)',
        text: 'rgb(28, 28, 30)',
        border: 'rgb(199, 199, 204)',
        notification: 'rgb(255, 69, 58)',
    },
};

export const AppDarkTheme = {
    ...DarkTheme,
    colors: {
        ...DarkTheme.colors,
        // Customize dark colors
        // primary: 'rgb(1, 32, 255)',
        background: 'rgb(1, 1, 1)',
        card: 'rgb(18, 18, 18)',
        text: 'rgb(229, 229, 229)',
        border: 'rgb(39, 39, 41)',
        notification: 'rgb(255, 69, 58)',
    },
};
