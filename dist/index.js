/**
 * Shared CSV helpers for reading and writing individual CSV fields.
 *
 * These handle the RFC 4180 quoting rules (fields with commas, quotes, or
 * newlines are wrapped in double-quotes; embedded quotes are doubled).
 */
/** Escape a single CSV field: wrap in double-quotes if it contains comma, quote, or newline. */
export function csvEscapeField(value) {
    if (/[,"\r\n]/.test(value)) {
        return `"${value.replace(/"/g, '""')}"`;
    }
    return value;
}
/**
 * Parse a single CSV line into fields, respecting quoted fields.
 * Does NOT handle multi-line quoted fields (newlines inside quotes).
 */
export function csvSplitLine(line) {
    const fields = [];
    let i = 0;
    while (i <= line.length) {
        if (i === line.length) {
            fields.push('');
            break;
        }
        if (line[i] === '"') {
            // Quoted field
            let value = '';
            i++; // skip opening quote
            while (i < line.length) {
                if (line[i] === '"') {
                    if (i + 1 < line.length && line[i + 1] === '"') {
                        value += '"';
                        i += 2;
                    }
                    else {
                        i++; // skip closing quote
                        break;
                    }
                }
                else {
                    value += line[i];
                    i++;
                }
            }
            fields.push(value);
            if (i < line.length && line[i] === ',')
                i++; // skip delimiter
            else
                break;
        }
        else {
            // Unquoted field
            const commaIdx = line.indexOf(',', i);
            if (commaIdx === -1) {
                fields.push(line.slice(i));
                break;
            }
            fields.push(line.slice(i, commaIdx));
            i = commaIdx + 1;
        }
    }
    return fields;
}
/** Serialize an array of field values into a properly-escaped CSV line. */
export function csvSerializeLine(fields) {
    return fields.map(csvEscapeField).join(',');
}
//# sourceMappingURL=index.js.map