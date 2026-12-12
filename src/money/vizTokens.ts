/**
 * Chart style tokens, shared by every chart on /money (dashboard and market insights).
 * Editorial style: muted categories, one strong highlight, quiet grey for context.
 * SERIES order validated with the dataviz validator (light mode, white surface): passes lightness,
 * chroma, adjacent CVD and normal-vision gates. Slot 4 is under 3:1 on white, so it always has a visible label.
 */
export const SERIES = ['#2160a8', '#d0632a', '#0f8a76', '#e0a020', '#a2488f', '#4f8a2a', '#7a6ad8', '#c23b4b'];
/** Context and "Other": quiet grey (4.8:1 on white). */
export const MUTED = '#6b7280';
/** The one thing a chart wants you to look at. */
export const HIGHLIGHT = '#2160a8';
/** Losses, always with "Down" or "Loss" in words beside them. */
export const LOSS = '#b0283a';

/** Whole pounds, for headlines and labels: £138,493. */
const gbp0 = new Intl.NumberFormat('en-GB', { style: 'currency', currency: 'GBP', maximumFractionDigits: 0 });
export const fmt0 = (p: number) => gbp0.format(Math.round(p / 100));
