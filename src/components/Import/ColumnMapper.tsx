interface ColumnMapperProps {
  headers: string[];
  previewData: string[][];
  mapping: {
    date: string;
    description: string;
    amount: string;
  };
  onMappingChange: (field: "date" | "description" | "amount", value: string) => void;
  onConfirm: () => void;
  onCancel: () => void;
}

export const ColumnMapper = ({
  headers,
  previewData,
  mapping,
  onMappingChange,
  onConfirm,
  onCancel,
}: ColumnMapperProps) => {
  const fields = [
    { key: "date" as const, label: "Fecha" },
    { key: "description" as const, label: "Descripción/Concepto" },
    { key: "amount" as const, label: "Monto/Importe" },
  ];

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {fields.map((field) => (
          <div key={field.key} className="space-y-2">
            <label className="block text-sm font-medium text-gray-700">
              Columna para {field.label}
            </label>
            <select
              value={mapping[field.key]}
              onChange={(e) => onMappingChange(field.key, e.target.value)}
              className="w-full rounded-md border-gray-300 shadow-sm focus:border-blue-500 focus:ring-blue-500"
            >
              <option value="">-- Seleccionar Columna --</option>
              {headers.map((header, index) => (
                <option key={index} value={index.toString()}>
                  {header || `Columna ${index + 1}`}
                </option>
              ))}
            </select>
          </div>
        ))}
      </div>

      <div className="mt-6">
        <h4 className="text-sm font-medium text-gray-700 mb-2">
          Vista Previa de Datos (Primeras 5 filas)
        </h4>
        <div className="overflow-x-auto border rounded-lg">
          <table className="min-w-full divide-y divide-gray-200">
            <thead className="bg-gray-50">
              <tr>
                {headers.map((header, index) => (
                  <th
                    key={index}
                    className="px-3 py-2 text-left text-xs font-medium text-gray-500 uppercase tracking-wider"
                  >
                    {header || `Columna ${index + 1}`}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-gray-200">
              {previewData.slice(0, 5).map((row, rowIndex) => (
                <tr key={rowIndex}>
                  {row.map((cell, cellIndex) => (
                    <td
                      key={cellIndex}
                      className="px-3 py-2 whitespace-nowrap text-xs text-gray-500"
                    >
                      {cell}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      <div className="flex justify-end space-x-3 pt-4 border-t">
        <button
          onClick={onCancel}
          className="px-4 py-2 border border-gray-300 rounded-md text-sm font-medium text-gray-700 hover:bg-gray-50"
        >
          Cancelar
        </button>
        <button
          onClick={onConfirm}
          disabled={!mapping.date || !mapping.description || !mapping.amount}
          className="px-4 py-2 bg-blue-600 border border-transparent rounded-md text-sm font-medium text-white hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed"
        >
          Continuar
        </button>
      </div>
    </div>
  );
};
