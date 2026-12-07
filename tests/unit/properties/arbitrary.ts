/**
 * Zero-dependency deterministic property-testing helpers for Vitest.
 * Uses a seeded Mulberry32 PRNG so every randomized counterexample is 100% reproducible in CI.
 */

export interface Rng {
    next(): number
    int(min: number, max: number): number
    bool(probability?: number): boolean
    pick<T>(items: readonly T[]): T
    subset<T>(items: readonly T[]): T[]
    string(alphabet: string, minLen: number, maxLen: number): string
    array<T>(gen: (rng: Rng) => T, minLen: number, maxLen: number): T[]
}

export function createRng(seed: number): Rng {
    let state = seed >>> 0
    const next = (): number => {
        state = (state + 0x6d2b79f5) >>> 0
        let t = Math.imul(state ^ (state >>> 15), 1 | state)
        t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t
        return ((t ^ (t >>> 14)) >>> 0) / 4294967296
    }

    const int = (min: number, max: number): number => {
        if (max < min) throw new RangeError(`Invalid int range [${min}, ${max}]`)
        return min + Math.floor(next() * (max - min + 1))
    }

    const bool = (probability = 0.5): boolean => next() < probability

    const pick = <T>(items: readonly T[]): T => {
        if (items.length === 0) throw new RangeError('Cannot pick from empty array')
        return items[int(0, items.length - 1)]
    }

    const subset = <T>(items: readonly T[]): T[] => items.filter(() => bool(0.5))

    const string = (alphabet: string, minLen: number, maxLen: number): string => {
        const len = int(minLen, maxLen)
        let out = ''
        for (let i = 0; i < len; i++) {
            out += alphabet[int(0, alphabet.length - 1)]
        }
        return out
    }

    const array = <T>(gen: (r: Rng) => T, minLen: number, maxLen: number): T[] => {
        const len = int(minLen, maxLen)
        const out: T[] = []
        for (let i = 0; i < len; i++) {
            out.push(gen(rng))
        }
        return out
    }

    const rng: Rng = { next, int, bool, pick, subset, string, array }
    return rng
}

export function forAll<T>(
    options: { seed: number; runs?: number; label?: string },
    generate: (rng: Rng) => T,
    assertProperty: (sample: T, runIndex: number) => void
): void {
    const runs = options.runs ?? 100
    const rng = createRng(options.seed)
    for (let i = 0; i < runs; i++) {
        const sample = generate(rng)
        try {
            assertProperty(sample, i)
        } catch (err) {
            const prefix = options.label ? `[${options.label}] ` : ''
            const detail = `${prefix}Property failed on seed=${options.seed}, run=${i}, sample=${JSON.stringify(sample)}`
            if (err instanceof Error) {
                err.message = `${detail}\n${err.message}`
                throw err
            }
            throw new Error(`${detail}\n${String(err)}`, { cause: err })
        }
    }
}
