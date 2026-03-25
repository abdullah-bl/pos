import { icons } from 'lucide-react-native';
import { memo } from 'react';
import { useUniwind } from 'uniwind';

interface IconProps {
    name: keyof typeof icons;
    color?: string;
    size?: number;
    weight?: 'thin' | 'light' | 'regular' | 'medium' | 'semibold' | 'bold';
}

const Icon = memo<IconProps>(({
    name,
    color = '#000000',
    size = 20,
    weight = 'regular'
}) => {
    const LucideIcon = icons[name];
    const { theme } = useUniwind();

    // Make sure the icon exists
    if (!LucideIcon) {
        console.warn(`Icon '${name}' not found in lucide-react-native`);
        return null;
    }

    // Map weight to stroke width (Lucide doesn't have weight, so we approximate)
    const strokeWidth = {
        thin: 1,
        light: 1.5,
        regular: 2,
        medium: 2.5,
        semibold: 3,
        bold: 3.5,
    }[weight];

    return (
        <LucideIcon
            color={color || theme === 'dark' ? 'white' : 'black'}
            size={size}
            strokeWidth={strokeWidth}
        />
    );
});

Icon.displayName = 'Icon';

// Default export should match the named export
export default Icon;