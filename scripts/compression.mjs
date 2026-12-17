import * as zlib from 'node:zlib';

export function measureCompression(code) {
  return {
    min: code.length,
    gzip: zlib.gzipSync(code, { level: 9 }).length,
    brotli: zlib.brotliCompressSync(code, {
      params: { [zlib.constants.BROTLI_PARAM_QUALITY]: 11 }
    }).length,
    deflate: zlib.deflateSync(code, { level: 9 }).length,
    zstd: typeof zlib.zstdCompressSync === 'function' ? zlib.zstdCompressSync(code).length : 'n/a'
  };
}
