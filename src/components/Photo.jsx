const files = import.meta.glob('../assets/img/*.webp', { eager: true, import: 'default' });
const src = (name, width) => files[`../assets/img/${name}-${width}.webp`];

export default function Photo({ name, alt, sizes = '100vw', priority = false, className }) {
  return (
    <img
      className={className}
      src={src(name, 1344)}
      srcSet={`${src(name, 720)} 720w, ${src(name, 1344)} 1344w`}
      sizes={sizes}
      width="1344"
      height="768"
      alt={alt}
      loading={priority ? 'eager' : 'lazy'}
      fetchPriority={priority ? 'high' : undefined}
    />
  );
}
