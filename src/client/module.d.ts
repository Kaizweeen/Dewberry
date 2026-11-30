declare module '*.png' {
  const content: string;
  export default content;
}

declare module '*.jpg' {
  const content: string;
  export default content;
}

// spectral.js 3.0.0 ships no types. Only what the game uses is declared.
declare module 'spectral.js' {
  class Color {
    constructor(value: string);
    /** How hard this pigment pulls a mix toward itself. 1 by default. */
    tintingStrength: number;
    /** '#RRGGBB', uppercase. */
    toString(): string;
  }
  const spectral: {
    Color: typeof Color;
    /** Kubelka-Munk mix. Only the proportions of the factors matter. */
    mix: (...colors: [Color, number][]) => Color;
  };
  export default spectral;
}
