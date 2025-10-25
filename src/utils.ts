export function firstOrUndefined<T>(result: T[] | undefined): T | undefined {
    return result && result.length > 0 ? result[0] : undefined;
}
