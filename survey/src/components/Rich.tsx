import { BRAND } from '../i18n'

/** Renders **bold** and keeps the Latin brand name intact inside Arabic text. */
export function Rich({ text }: { text: string }) {
  const parts = text.split(/(\*\*[^*]+\*\*)/g).filter(Boolean)
  return (
    <>
      {parts.map((part, i) => {
        const bold = part.startsWith('**')
        const content = bold ? part.slice(2, -2) : part
        const body = withBrand(content)
        return bold ? <strong key={i}>{body}</strong> : <span key={i}>{body}</span>
      })}
    </>
  )
}

function withBrand(text: string) {
  const pieces = text.split(BRAND)
  if (pieces.length === 1) return text
  return pieces.flatMap((piece, i) =>
    i === 0
      ? [piece]
      : [
          <bdi key={i} dir="ltr">
            {BRAND}
          </bdi>,
          piece,
        ],
  )
}
