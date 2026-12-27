/** Kept in this browser, and as data attributes on <html> for CSS to read. */
export type Choice = "sidebar" | "statusTheme";

const CHOICES: Choice[] = ["sidebar", "statusTheme"];

/** Runs before the first paint, so a saved choice never flashes in late. */
export const RESTORE_CHOICES = `try{for(const c of ${JSON.stringify(CHOICES)}){const v=localStorage.getItem(c);if(v)document.documentElement.dataset[c]=v}}catch{}`;
