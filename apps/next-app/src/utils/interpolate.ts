export const interpolate = (a: number, b: number, interpolation: number) => {
  return a * interpolation + b * (1 - interpolation);
};
