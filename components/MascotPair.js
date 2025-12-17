import React, { useMemo } from "react";
import { Dimensions } from "react-native";
import Svg, { G, Ellipse, Circle, Path, Rect, Text as SvgText, Defs, LinearGradient, Stop } from "react-native-svg";

// 1. Fixed the syntax error here (removed the colon)
function mulberry32(a) {
    return function () {
        let t = (a += 0x6d2b79f5);
        t = Math.imul(t ^ (t >>> 15), t | 1);
        t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
        return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
}

export function MascotPair({ variant, seed, size = 200, style }) {
    const { width: W, height: H } = Dimensions.get("window");

    const randomStyle = useMemo(() => {
        const seedValue = seed ?? Math.floor(Math.random() * 1e9);
        const r = mulberry32(seedValue);

        // Keep inside screen with padding
        const padding = 20;
        const maxLeft = W - size - padding;
        const maxTop = H - size - padding;

        const safeLeft = Math.max(0, maxLeft);
        const safeTop = Math.max(0, maxTop);

        const left = padding + r() * safeLeft;
        const top = padding + r() * safeTop;

        const rotate = (r() * 20 - 10).toFixed(2); // -10deg to 10deg
        const scale = (0.8 + r() * 0.4).toFixed(2); // 0.8x to 1.2x

        return {
            position: "absolute",
            left,
            top,
            transform: [{ rotate: `${rotate}deg` }, { scale: Number(scale) }],
            pointerEvents: "none", // don’t block taps
        };
    }, [seed, W, H, size]);

    // Pink Mascot (Reusable)
    const PinkMascot = ({ x, y }) => (
        <G transform={`translate(${x}, ${y})`}>
            <Ellipse cx="35" cy="35" rx="40" ry="42" fill="#ff6b9dff" stroke="#1A1AA7" strokeWidth="3" />
            <Circle cx="25" cy="30" r="6" fill="white" stroke="#1A1AA7" strokeWidth="2" />
            <Circle cx="45" cy="30" r="6" fill="white" stroke="#1A1AA7" strokeWidth="2" />
            <Circle cx="27" cy="29" r="3" fill="#1A1AA7" />
            <Circle cx="47" cy="29" r="3" fill="#1A1AA7" />
            <Path d="M 25 45 Q 35 52 45 45" stroke="#1A1AA7" strokeWidth="2.5" fill="none" strokeLinecap="round" />
            <Circle cx="15" cy="40" r="4" fill="#FF4081" opacity="0.5" />
            <Circle cx="55" cy="40" r="4" fill="#eb0707ff" opacity="0.5" />
        </G>
    );

    // Blue Cloud Mascot (Reusable)
    const BlueMascot = ({ x, y }) => (
        <G transform={`translate(${x}, ${y})`}>
            <Path
                d="M 20 35 Q 15 25 25 20 Q 35 15 45 20 Q 55 15 65 25 Q 70 35 65 45 Q 55 50 45 48 Q 35 50 25 45 Q 15 45 20 35 Z"
                fill="#0fa0c8ff"
                stroke="#1A1AA7"
                strokeWidth="3"
            />
            <Circle cx="35" cy="32" r="6" fill="white" stroke="#1A1AA7" strokeWidth="2" />
            <Circle cx="55" cy="32" r="6" fill="white" stroke="#1A1AA7" strokeWidth="2" />
            <Circle cx="37" cy="31" r="3" fill="#1A1AA7" />
            <Circle cx="57" cy="31" r="3" fill="#1A1AA7" />
            <Path d="M 32 43 Q 45 50 58 43" stroke="#1A1AA7" strokeWidth="2.5" fill="none" strokeLinecap="round" />
            <Circle cx="25" cy="38" r="4" fill="#ff4a5fff" opacity="0.5" />
            <Circle cx="65" cy="38" r="4" fill="#ff0000ff" opacity="0.5" />
        </G>
    );

    return (
        <Svg width={size} height={size} viewBox="0 0 200 150" style={[randomStyle, style]}>

            {/* VARIANT 1: HUGGING (Holding a coupon together) */}
            {variant === "hugging" && (
                <>
                    <PinkMascot x={20} y={40} />
                    <BlueMascot x={90} y={40} />
                    {/* The shared coupon */}
                    <G transform="translate(65, 30) rotate(-5)">
                        <Rect x="10" y="10" width="40" height="25" rx="4" fill="#079213ff" stroke="#1A1AA7" strokeWidth="2" />
                        <SvgText x="30" y="27" fontSize="12" fill="#a71a1aff" fontWeight="bold" textAnchor="middle">♥</SvgText>
                    </G>
                </>
            )}

            {/* VARIANT 2: SENDING (Paper Plane) */}
            {variant === "sending" && (
                <>
                    <PinkMascot x={10} y={50} />
                    {/* Paper Plane Path */}
                    <Path d="M 60 50 Q 100 20 130 50" stroke="#1A1AA7" strokeWidth="2" strokeDasharray="4,4" fill="none" />
                    {/* The Plane */}
                    <G transform="translate(90, 25) rotate(15)">
                        <Path d="M 0 0 L 20 10 L 0 20 L 5 10 Z" fill="#E3F40C" stroke="#1A1AA7" strokeWidth="2" />
                    </G>
                    <BlueMascot x={110} y={50} />
                </>
            )}

            {/* VARIANT 3: CREATING (Pencil and Gear) */}

            {/* VARIANT 4: REDEEMING (Checkmark) */}
            {variant === "redeeming" && (
                <>
                    <PinkMascot x={20} y={45} />
                    <BlueMascot x={100} y={45} />
                    {/* Big Checkmark Bubble */}
                    <G transform="translate(75, 20)">
                        <Circle cx="20" cy="20" r="25" fill="#fff" stroke="#1A1AA7" strokeWidth="2" />
                        <Path d="M 10 20 L 18 28 L 30 12" stroke="#E3F40C" strokeWidth="4" strokeLinecap="round" fill="none" />
                        <Path d="M 10 20 L 18 28 L 30 12" stroke="#1A1AA7" strokeWidth="1" strokeLinecap="round" fill="none" />
                    </G>
                </>
            )}

        </Svg>
    );
}