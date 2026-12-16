// Stops user input like ".*" from being treated as a regex pattern
export const escapeRegex = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');