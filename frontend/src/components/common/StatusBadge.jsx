const STATUS_CLASSES = {
  confirmed: 'bg-success-soft text-on-success-soft',
  completed: 'bg-soft-pink text-on-soft-pink',
  active: 'bg-success-soft text-on-success-soft',
  credited: 'bg-success-soft text-on-success-soft',
  processed: 'bg-success-soft text-on-success-soft',
  paid: 'bg-success-soft text-on-success-soft',
  pending: 'bg-warning-soft text-on-warning-soft',
  scheduled: 'bg-warning-soft text-on-warning-soft',
  initiated: 'bg-warning-soft text-on-warning-soft',
  maintenance: 'bg-warning-soft text-on-warning-soft',
  cancelled: 'bg-error-soft text-on-error-soft',
  inactive: 'bg-error-soft text-on-error-soft',
  failed: 'bg-error-soft text-on-error-soft',
};

function StatusBadge({ status, className = '' }) { // 
  const normalized = (status || '').toLowerCase();
  const toneClass = STATUS_CLASSES[normalized] || 'bg-soft-pink text-on-soft-pink';

  return (
    <span
      className={`inline-flex items-center px-2.5 py-1 rounded-full font-label text-label-sm ${toneClass} ${className}`}
    >
      {status}
    </span>
  );
}

export default StatusBadge;
