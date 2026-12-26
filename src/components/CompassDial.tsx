import React from 'react';
import { StyleSheet, View } from 'react-native';
import Svg, { Circle, G, Line, Polygon, Text as SvgText } from 'react-native-svg';
import { useTheme } from '../theme/ThemeContext';

interface CompassDialProps {
  heading: number;
  size?: number;
}

export const CompassDial: React.FC<CompassDialProps> = ({ heading, size = 210 }) => {
  const { colors } = useTheme();

  return (
    <View style={[styles.container, { width: size, height: size }]}>
      <Svg width={size} height={size} viewBox="0 0 200 200">
        {/* Línea fija superior de lectura */}
        <Line
          x1="100"
          y1="2"
          x2="100"
          y2="16"
          stroke={colors.sosBright}
          strokeWidth="3"
          strokeLinecap="round"
        />

        {/* Rosa giratoria */}
        <G rotation={-heading} origin="100, 100">
          <Circle
            cx="100"
            cy="100"
            r="88"
            fill="none"
            stroke={colors.border}
            strokeWidth="2"
          />
          <Circle
            cx="100"
            cy="100"
            r="70"
            fill="none"
            stroke={colors.border}
            strokeWidth="1"
            strokeDasharray="3,5"
          />

          {/* Marcas cardinales */}
          <Line x1="100" y1="12" x2="100" y2="24" stroke={colors.sosBright} strokeWidth="3" />
          <Line x1="100" y1="176" x2="100" y2="188" stroke={colors.textMuted} strokeWidth="2" />
          <Line x1="12" y1="100" x2="24" y2="100" stroke={colors.textMuted} strokeWidth="2" />
          <Line x1="176" y1="100" x2="188" y2="100" stroke={colors.textMuted} strokeWidth="2" />

          <SvgText
            x="100"
            y="42"
            textAnchor="middle"
            fill={colors.sosBright}
            fontSize="16"
            fontWeight="700"
          >
            N
          </SvgText>
          <SvgText
            x="100"
            y="168"
            textAnchor="middle"
            fill={colors.textMuted}
            fontSize="14"
            fontWeight="600"
          >
            S
          </SvgText>
          <SvgText
            x="164"
            y="105"
            textAnchor="middle"
            fill={colors.textMuted}
            fontSize="14"
            fontWeight="600"
          >
            E
          </SvgText>
          <SvgText
            x="36"
            y="105"
            textAnchor="middle"
            fill={colors.textMuted}
            fontSize="14"
            fontWeight="600"
          >
            W
          </SvgText>

          {/* Aguja Norte / Sur */}
          <Polygon points="100,52 107,100 100,92 93,100" fill={colors.sosBright} />
          <Polygon points="100,148 107,100 100,108 93,100" fill={colors.primaryBright} />
          <Circle cx="100" cy="100" r="5" fill={colors.text} />
        </G>
      </Svg>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    alignItems: 'center',
    justifyContent: 'center',
  },
});
