import { format } from 'date-fns';
import VisitorImage from '../VisitorImage';
import { getUserType, recordNote } from '../../utils/reportHelpers';
import { formatCpf } from '../../utils/validation';
import { ICONS } from '../icons';

const ReportTableRow = ({ entry, mobile = false, onCancel }) => {
  const formattedTime = format(new Date(entry.time), 'HH:mm:ss');
  const formattedDate = format(new Date(entry.time), 'dd/MM/yyyy');
  const userType = getUserType(entry);
  // Documento é o CPF; valores antigos fora do formato aparecem como estão.
  const idNumber = formatCpf(entry.idNumber);
  // Visitante sem placa registrada entrou a pé.
  const plate = entry.licensePlate || (entry.isVisitor ? 'A pé' : '');

  const car = [entry.carModel, entry.color].filter(Boolean).join(' - ');
  const note = recordNote(entry);
  // Só registros do leitor (crachá) podem ser desfeitos.
  const canCancel = onCancel && entry.medium && !entry.cancelledAt;

  const extra = (note || canCancel) && (
    <div className="mt-1 text-xs text-gray-600">
      {note}
      {canCancel && (
        <button
          type="button"
          onClick={() => onCancel(entry)}
          className="ml-2 inline-flex items-center gap-1 min-h-[44px] md:min-h-0 underline text-danger-700 print:hidden"
        >
          <ICONS.desfazer aria-hidden="true" />
          Desfazer
        </button>
      )}
    </div>
  );

  // Badges de cor por tipo
  const typeColors = {
    Permissionário: 'bg-brand-100 text-brand-800',
    Visitante: 'bg-gray-100 text-gray-800',
    Militar: 'bg-brand-100 text-brand-800',
  };

  // Badges de entrada/saída
  const entryTypeColors = {
    Entrada: 'bg-success-100 text-success-900',
    Saída: 'bg-danger-100 text-danger-800',
  };
  const EntryIcon = entry.type === 'Saída' ? ICONS.saida : ICONS.entrada;

  if (mobile) {
    return (
      <div className="bg-white border border-gray-200 rounded-lg shadow-sm p-4 hover:shadow-md transition-shadow">
        <div className="flex gap-4">
          {/* Foto */}
          <div className="flex-shrink-0">
            <VisitorImage
              imagePath={entry.imagePath}
              alt={`Foto de ${entry.name}`}
          expandable
              boxSize="80px"
              className="rounded-lg"
            />
          </div>

          {/* Informações */}
          <div className="flex-1 min-w-0">
            <div className="flex items-start justify-between mb-2">
              <div className="flex-1">
                <h3 className="text-sm font-semibold text-gray-900 truncate">
                  {entry.name}
                </h3>
                <div className="flex gap-2 mt-1">
                  <span className={`inline-flex items-center px-2 py-0.5 rounded text-xs font-medium ${typeColors[userType]}`}>
                    {userType}
                  </span>
                  <span className={`inline-flex items-center gap-1 px-2 py-0.5 rounded text-xs font-medium ${entryTypeColors[entry.type]}`}>
                    <EntryIcon aria-hidden="true" />
                    {entry.type}
                  </span>
                </div>
              </div>
            </div>

            <dl className="space-y-1">
              <div className="flex justify-between text-xs">
                <dt className="text-gray-500">ID:</dt>
                <dd className="text-gray-900 font-medium">{idNumber}</dd>
              </div>
              <div className="flex justify-between text-xs">
                <dt className="text-gray-500">Contato:</dt>
                <dd className="text-gray-900">{entry.phoneNumber || (entry.isPermissionario ? entry.CPF : 'N/A')}</dd>
              </div>
              <div className="flex justify-between text-xs">
                <dt className="text-gray-500">Placa:</dt>
                <dd className="text-gray-900 font-medium">{plate}</dd>
              </div>
              <div className="flex justify-between text-xs">
                <dt className="text-gray-500">Veículo:</dt>
                <dd className="text-gray-900">{car}</dd>
              </div>
              <div className="flex justify-between text-xs">
                <dt className="text-gray-500">Data/Hora:</dt>
                <dd className="text-gray-900 font-medium">{formattedDate} às {formattedTime}</dd>
              </div>
              {entry.isVisitor && entry.target && (
                <div className="flex justify-between text-xs">
                  <dt className="text-gray-500">Destino:</dt>
                  <dd className="text-gray-900">{entry.target}</dd>
                </div>
              )}
              {entry.isVisitor && entry.contactPerson && (
                <div className="flex justify-between text-xs">
                  <dt className="text-gray-500">Contato:</dt>
                  <dd className="text-gray-900">{entry.contactPerson}</dd>
                </div>
              )}
            </dl>
            {extra}
          </div>
        </div>
      </div>
    );
  }

  // Desktop view
  return (
    <tr className={`hover:bg-gray-50 transition-colors ${entry.cancelledAt ? "opacity-50" : ""}`}>
      <td className="px-3 py-4 whitespace-nowrap">
        <VisitorImage
          imagePath={entry.imagePath}
          alt={`Foto de ${entry.name}`}
          expandable
          boxSize="50px"
          className="rounded-lg"
        />
      </td>
      <td className="px-3 py-4">
        <div className="text-sm font-medium text-gray-900">{entry.name}</div>
        <span className={`inline-flex items-center px-2 py-0.5 rounded text-xs font-medium mt-1 ${typeColors[userType]}`}>
          {userType}
        </span>
      </td>
      <td className="px-3 py-4 whitespace-nowrap text-sm text-gray-900">
        {idNumber}
      </td>
      <td className="px-3 py-4 whitespace-nowrap text-sm text-gray-900">
        {entry.phoneNumber || (entry.isPermissionario ? entry.CPF : 'N/A')}
      </td>
      <td className="px-3 py-4 whitespace-nowrap text-sm font-medium text-gray-900">
        {plate}
      </td>
      <td className="px-3 py-4 text-sm text-gray-900">
        {car}
      </td>
      <td className="px-3 py-4 whitespace-nowrap">
        <span className={`inline-flex items-center gap-1 px-2 py-1 rounded text-xs font-medium ${entryTypeColors[entry.type]}`}>
          <EntryIcon aria-hidden="true" />
          {entry.type}
        </span>
        {extra}
      </td>
      <td className="px-3 py-4 whitespace-nowrap text-sm text-gray-900 font-medium">
        {formattedTime}
      </td>
      <td className="px-3 py-4 text-sm text-gray-900">
        {entry.target || 'N/A'}
      </td>
    </tr>
  );
};

export default ReportTableRow;
