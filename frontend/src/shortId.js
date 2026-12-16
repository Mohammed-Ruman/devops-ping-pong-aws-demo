// EC2 instance ids are long; the first characters are enough to tell servers apart.
export default function shortId(id) {
  return id && id.length > 14 ? `${id.slice(0, 12)}…` : id;
}
