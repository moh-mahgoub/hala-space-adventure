export declare const AUDIO_SHA: RegExp
export declare function fingerprint(bytes: Uint8Array): string
export declare function fingerprintProblems(
  entries: { id: string; file: string; duration?: number; audioSha?: string }[],
  publicDir: string,
): string[]
