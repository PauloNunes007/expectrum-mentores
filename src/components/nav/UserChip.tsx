import './Nav.css'

/** Avatar com iniciais + nome + papel. */
export function UserChip({ name, role }: { name: string; role: string }) {
  const initials = name
    .split(' ')
    .filter(Boolean)
    .slice(0, 2)
    .map((p) => p[0]?.toUpperCase())
    .join('')
  return (
    <div className="user-chip">
      <span className="user-chip__avatar" aria-hidden="true">
        {initials}
      </span>
      <span className="user-chip__text">
        <span className="user-chip__name">{name}</span>
        <span className="user-chip__role">{role}</span>
      </span>
    </div>
  )
}
