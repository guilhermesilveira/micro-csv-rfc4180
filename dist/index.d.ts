/**
 * Shared CSV helpers for reading and writing individual CSV fields.
 *
 * These handle the RFC 4180 quoting rules (fields with commas, quotes, or
 * newlines are wrapped in double-quotes; embedded quotes are doubled).
 */
/** Escape a single CSV field: wrap in double-quotes if it contains comma, quote, or newline. */
export declare function csvEscapeField(value: string): string;
/**
 * Parse a single CSV line into fields, respecting quoted fields.
 * Does NOT handle multi-line quoted fields (newlines inside quotes).
 */
export declare function csvSplitLine(line: string): string[];
/** Serialize an array of field values into a properly-escaped CSV line. */
export declare function csvSerializeLine(fields: string[]): string;
//# sourceMappingURL=index.d.ts.map