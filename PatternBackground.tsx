import React from "react";
import { StyleSheet } from "react-native";
import Svg, { Defs, Pattern, Rect, Circle, Path } from "react-native-svg";

export function PatternBackground() {
    return (
        <Svg style={StyleSheet.absoluteFill} width="100%" height="100%">
            <Defs>
                {/* Dots pattern */}
                <Pattern id="dots" width="28" height="28" patternUnits="userSpaceOnUse">
                    <Rect width="28" height="28" fill="#e9f7e6ff" opacity={0.5} />
                    <Circle cx="6" cy="6" r="3" fill="#20ad00ae" opacity={1} />
                    <Circle cx="10" cy="10" r="3" fill="#FA0646" opacity={0.12} />
                </Pattern>

                {/* Stripes pattern */}
                <Pattern id="stripes" width="8" height="18" patternUnits="objectBoundingBox">
                    <Rect width="18" height="18" fill="transparent" />
                    <Path d="M0 18 L18 0" stroke="#1b90eaff" strokeWidth="1" opacity={0.4} />
                </Pattern>

                {/* Squiggle pattern */}
                <Pattern id="squiggle" width="80" height="40" patternUnits="userSpaceOnUse">
                    <Rect width="80" height="40" fill="transparent" />
                    <Path
                        d="M0 20 C10 5, 30 35, 40 20 S70 5, 80 20"
                        stroke="#0062ad"
                        strokeWidth="4"
                        fill="none"
                        opacity={0.16}
                        strokeLinecap='square'
                    />
                </Pattern>
            </Defs>

            {/* url(#dots) / url(#stripes) / url(#squiggle) */}
            <Rect x="0" y="0" width="100%" height="100%" fill="url(#stripes)" />
        </Svg>
    );
}
