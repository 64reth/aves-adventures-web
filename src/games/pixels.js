const cache = new Map()
export function pixel(ctx, name, x, y, w, h = w) {
 if (!cache.has(name)) {
 const img = new Image()
 img.src="/world/arcade/"+name+".png"
 cache.set(name, img)
 }
 const image = cache.get(name)
 if (!image.naturalWidth) return
 ctx.save()
 ctx.imageSmoothingEnabled = false
 ctx.drawImage(image,Math.round(x-w/2),Math.round(y-h/2), w,h)
 ctx.restore()
}
