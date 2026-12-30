// Expand a gzip pack. Bytes go straight to the decompressor without an intermediate blob.
export async function unzip(packed) {
  const { readable, writable } = new DecompressionStream('gzip')
  const writer = writable.getWriter()
  const written = writer.write(packed).then(() => writer.close())
  const [data] = await Promise.all([new Response(readable).arrayBuffer(), written])
  return data
}
