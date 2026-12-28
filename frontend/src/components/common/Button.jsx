import { Loader2 } from 'lucide-react';

/**
 * Simple reusable button component.
 * Uses straightforward if/else blocks for variant and size styles.
 */
function Button({
  children,
  onClick,
  type = 'button',
  variant = 'primary',
  size = 'md',
  disabled = false,
  isLoading = false,
  leftIcon = null,
  rightIcon = null,
  className = '',
}) {
  let buttonStyle =
    'bg-sakura-btn text-on-sakura-btn hover:bg-pink-hover active:bg-pink-active hover:-translate-y-0.5 hover:shadow-md';

  if (variant === 'secondary') {
    buttonStyle =
      'bg-main-text text-pure-white hover:bg-dark-text hover:-translate-y-0.5 hover:shadow-md';
  } else if (variant === 'outline') {
    buttonStyle =
      'bg-surface border border-border-gray text-main-text hover:bg-light-pink hover:border-primary-pink';
  } else if (variant === 'ghost') {
    buttonStyle = 'bg-transparent text-main-text hover:bg-light-pink';
  } else if (variant === 'danger') {
    buttonStyle =
      'bg-error-red text-on-error-red hover:bg-error-red/90 hover:-translate-y-0.5 hover:shadow-md';
  }

  let sizeStyle = 'min-h-[44px] px-5 py-2.5 text-sm rounded-[10px]';

  if (size === 'sm') {
    sizeStyle = 'min-h-[38px] px-3.5 py-2 text-sm rounded-lg';
  } else if (size === 'lg') {
    sizeStyle = 'min-h-[48px] px-6 py-3 text-base rounded-[10px]';
  }

  const isDisabled = disabled || isLoading;

  return (
    <button
      type={type}
      onClick={onClick}
      disabled={isDisabled}
      className={`inline-flex items-center justify-center gap-2 font-semibold transition-all duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary-pink focus-visible:ring-offset-2 disabled:opacity-50 disabled:cursor-not-allowed disabled:transform-none disabled:shadow-none ${buttonStyle} ${sizeStyle} ${className}`}
    >
      {isLoading && <Loader2 className="w-4 h-4 animate-spin" />}
      {!isLoading && leftIcon}
      <span>{children}</span>
      {!isLoading && rightIcon}
    </button>
  );
}

export default Button;
