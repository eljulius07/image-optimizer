import { useAppStore } from '../../../stores/appStore';

export function ProfilePicker() {
  const profiles = useAppStore((s) => s.profiles);
  const applyProfile = useAppStore((s) => s.applyProfile);
  const activeProfileId = useAppStore((s) => s.activeProfileId);

  if (profiles.length === 0) return null;

  return (
    <div>
      <label className="label">Cargar perfil</label>
      <select
        className="input"
        value={activeProfileId ?? ''}
        onChange={(e) => {
          const p = profiles.find((x) => x.id === e.target.value);
          if (p) applyProfile(p);
        }}
      >
        <option value="">Configuración personalizada</option>
        {profiles.map((p) => (
          <option key={p.id} value={p.id}>
            {p.name}
          </option>
        ))}
      </select>
    </div>
  );
}
