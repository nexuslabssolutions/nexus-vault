import React from 'react';

/**
 * Props for the Spinner component.
 */
interface SpinnerProps {
    /** Specifies the spinner's size. Defaults to 'md'. */
    size?: 'sm' | 'md' | 'lg';
    /** Optional additional CSS classes. */
    className?: string;
}

/**
 * A simple CSS loading spinner component that respects theme colors.
 */
export const Spinner: React.FC<SpinnerProps> = ({ size = 'md', className = '' }) => {
    // Tailwind classes for different sizes
    const sizeClasses = {
        sm: 'h-4 w-4 border-2', // 2px border
        md: 'h-8 w-8 border-[3px]', // 3px border
        lg: 'h-12 w-12 border-4', // 4px border
    };

    return (
        // Apply animation, shape, and border styles
        <div
          className={`animate-spin rounded-full border-solid ${sizeClasses[size]} ${className} border-primary-500 border-t-transparent`}
          role="status" // Accessibility role
        >
           <span className="!absolute !-m-px !h-px !w-px !overflow-hidden !whitespace-nowrap !border-0 !p-0 ![clip:rect(0,0,0,0)]">
             Loading...
           </span> {/* Screen reader text */}
        </div>
    );
};