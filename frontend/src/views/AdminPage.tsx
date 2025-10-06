export function AdminPage() {
  return (
    <div className="space-y-6">
      <section>
        <h2 className="font-semibold mb-2">Usuários e Perfis (placeholder)</h2>
        <div className="bg-white border rounded p-4 text-sm text-gray-700">Em breve</div>
      </section>
      <section>
        <h2 className="font-semibold mb-2">Configurações de SLA - Feriados</h2>
        <div className="bg-white border rounded p-4">
          <table className="w-full text-sm">
            <thead>
              <tr className="text-left border-b"><th className="p-2">Data</th><th className="p-2">Descrição</th></tr>
            </thead>
            <tbody>
              <tr className="border-b"><td className="p-2">01/01</td><td className="p-2">Confraternização</td></tr>
              <tr className="border-b"><td className="p-2">25/12</td><td className="p-2">Natal</td></tr>
            </tbody>
          </table>
        </div>
      </section>
    </div>
  )
}


