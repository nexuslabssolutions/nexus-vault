import React from 'react';

/**
 * Props for the Button component. Extends standard HTML button attributes.
 */
interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  /** Specifies the button's visual style. Defaults to 'primary'. */
  variant?: 'primary' | 'secondary' | 'danger';
  /** Specifies the button's size. Defaults to 'md'. */
  size?: 'sm' | 'md' | 'lg';
  /** The content displayed inside the button. */
  children: React.ReactNode;
  /** Optional additional CSS classes. */
  className?: string; // Explicitly defined, although included in ...props
}

/**
 * A reusable button component with predefined variants and sizes.
 */
export const Button: React.FC<ButtonProps> = ({
  variant = 'primary',
  size = 'md',
  children,
  className = '', // Default to empty string for safer concatenation
  ...props
}) => {
  // Base styles applicable to all button variants
  const baseClasses =
    'inline-flex items-center justify-center font-semibold rounded-md focus:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 dark:focus-visible:ring-offset-gray-800 transition-all duration-200 disabled:opacity-50 disabled:cursor-not-allowed transform hover:-translate-y-px active:translate-y-0'; // Removed hover:shadow-lg from base as it's variant specific

  // Style variations based on the 'variant' prop
  const variantClasses = {
    primary: 'bg-primary-600 text-white hover:bg-primary-700 focus-visible:ring-primary-500 shadow hover:shadow-md', // Slightly reduced hover shadow
    secondary:
      'bg-gray-200 text-gray-800 hover:bg-gray-300 dark:bg-gray-700 dark:text-gray-200 dark:hover:bg-gray-600 focus-visible:ring-primary-500',
    danger: 'bg-red-600 text-white hover:bg-red-700 focus-visible:ring-red-500 shadow hover:shadow-md', // Slightly reduced hover shadow
  };

  // Size variations based on the 'size' prop
  const sizeClasses = {
    sm: 'px-2.5 py-1.5 text-xs',
    md: 'px-4 py-2 text-sm',
    lg: 'px-6 py-3 text-base',
  };

  // Combine all classes
  const classes = `${baseClasses} ${variantClasses[variant]} ${sizeClasses[size]} ${className}`;

  return (
    <button className={classes} {...props}>
      {children}
    </button>
  );
};