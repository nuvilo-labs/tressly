export default function SchedulePage() {
  return (
    <div>
      <h1 className="text-2xl font-semibold text-stone-900 mb-4">Horario</h1>
      <div className="bg-white rounded-xl border border-stone-200 p-8 text-center">
        <p className="text-stone-400 text-lg mb-2">◷</p>
        <p className="text-stone-500">Próximamente</p>
        <p className="text-stone-400 text-sm mt-1">
          Aquí podrás configurar tu horario semanal y excepciones
        </p>
      </div>
    </div>
  );
}