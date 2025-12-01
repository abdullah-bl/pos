import { Button } from "react-native";
import { Uniwind, useUniwind } from "uniwind";




export default function ThemeSwitcher() {
    const { theme, hasAdaptiveThemes } = useUniwind()

    return (
        <Button
            title={theme === 'dark' ? '🌞' : '🌙'}
            onPress={() => Uniwind.setTheme(theme === 'dark' ? 'light' : 'dark')}
        />
    )
}