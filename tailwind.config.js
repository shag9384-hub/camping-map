/** @type {import('tailwindcss').Config} */
module.exports = {
  content: ["./app/**/*.{ts,tsx}", "./components/**/*.{ts,tsx}", "./lib/**/*.{ts,tsx}"],
  theme: {
    extend: {
      colors: {
        // 숲 그늘 — 헤더·히어로 배경
        deep: {
          950: "#0a2019",
          900: "#12352a",
          800: "#1a4a38",
          700: "#225c45",
          100: "#d9ead9",
        },
        // 이끼·풀잎 — 링크·포인트
        mint: {
          700: "#2c6a45",
          600: "#3b8455",
          500: "#4f9b63",
          300: "#a9d6b2",
          200: "#c9e7cd",
          100: "#e3f2e6",
          50: "#f1f8f2",
        },
        // 모닥불·장작 — 강조 배지
        volt: {
          700: "#8a5a24",
          600: "#a5712f",
          500: "#c08a3e",
          200: "#f0dcbd",
          50: "#fbf5ea",
        },
        ink: {
          900: "#141a17",
          700: "#3a423d",
          500: "#6b7670",
          300: "#d3d9d4",
          100: "#eef1ee",
        },
      },
      fontFamily: {
        sans: [
          "-apple-system",
          "BlinkMacSystemFont",
          "Apple SD Gothic Neo",
          "Pretendard",
          "Noto Sans KR",
          "Malgun Gothic",
          "맑은 고딕",
          "system-ui",
          "sans-serif",
        ],
      },
    },
  },
  plugins: [],
};
