export function formatDate(value: string | null | undefined, withTime: boolean = false): string {
    if (value === null || value === undefined || value === "") {
        return "-";
    }
    const date = new Date(value);
    if (Number.isNaN(date.getTime())) {
        return value;
    }
    const options: Intl.DateTimeFormatOptions = { year: "numeric", month: "2-digit", day: "2-digit" };
    if (withTime === true) {
        options.hour = "2-digit";
        options.minute = "2-digit";
    }
    return date.toLocaleString("fr-FR", options);
}

export function capitalize(text: string): string {
    return text.charAt(0).toUpperCase() + text.slice(1);
}

export function humanize(code: string): string {
    return capitalize(code.replace(/-/g, " "));
}

export function plural(count: number, word: string): string {
    return `${count} ${word}${count > 1 ? "s" : ""}`;
}
