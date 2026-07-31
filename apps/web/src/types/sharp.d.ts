declare module 'sharp' {
  type SharpOptions = { failOn?: 'none' | 'truncated' | 'error' | 'warning'; limitInputPixels?: number | boolean };
  type ResizeOptions = { width?: number; height?: number; fit?: 'contain' | 'cover' | 'fill' | 'inside' | 'outside'; withoutEnlargement?: boolean };
  type WebpOptions = { quality?: number };
  type Metadata = { format?: string; pages?: number };
  type OutputInfo = { width: number; height: number };

  interface SharpPipeline {
    metadata(): Promise<Metadata>;
    rotate(): SharpPipeline;
    resize(options: ResizeOptions): SharpPipeline;
    webp(options?: WebpOptions): SharpPipeline;
    toBuffer(options: { resolveWithObject: true }): Promise<{ data: Buffer; info: OutputInfo }>;
  }

  function sharp(input?: Buffer | ArrayBuffer, options?: SharpOptions): SharpPipeline;
  export default sharp;
}
